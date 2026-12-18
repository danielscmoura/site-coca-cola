// Lata 3D (Three.js): corpo com o rótulo em vetor, ombro pintado, tampa e fundo de alumínio,
// gotas de condensação e a troca de rótulo que "enche" de baixo para cima.
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  CylinderGeometry,
  LatheGeometry,
  PlaneGeometry,
  ExtrudeGeometry,
  Shape,
  Path,
  Vector2,
  Color,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  CanvasTexture,
  DataTexture,
  SRGBColorSpace,
  NoColorSpace,
  RepeatWrapping,
  PMREMGenerator,
  DirectionalLight,
  NeutralToneMapping,
  DoubleSide,
  RGBAFormat,
} from "three";
import { RoomEnvironment } from "../vendor/three/RoomEnvironment.js";
import { desenharRotulo, desenharGotas, carregarFontes, BASE } from "./rotulos.js";

const CM = 0.1; // os rótulos medem em mm; a cena usa cm
const RAIO = 33 * CM;
const BASE_ROTULO = 0.8; // altura onde o rótulo começa (cm)
const ALTURA_ROTULO = 104 * CM;
const ALTURA_LATA = 12.25;

/** Confere se dá para usar WebGL antes de baixar a lata. */
export function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function perfil(pontos) {
  return pontos.map(([r, y]) => new Vector2(r, y));
}

function texturaCor(tela, anisotropia) {
  const t = new CanvasTexture(tela);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.anisotropy = anisotropia;
  return t;
}

function texturaDados(tela, anisotropia) {
  const t = new CanvasTexture(tela);
  t.colorSpace = NoColorSpace;
  t.wrapS = RepeatWrapping;
  t.anisotropy = anisotropia;
  return t;
}

function sombraDeContato() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.62)");
  g.addColorStop(0.35, "rgba(0,0,0,0.32)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function lingueta(material) {
  const forma = new Shape();
  forma.moveTo(-0.62, -0.95);
  forma.lineTo(0.62, -0.95);
  forma.quadraticCurveTo(0.95, -0.95, 0.95, -0.55);
  forma.lineTo(0.95, 0.5);
  forma.quadraticCurveTo(0.95, 0.95, 0.5, 0.95);
  forma.lineTo(-0.5, 0.95);
  forma.quadraticCurveTo(-0.95, 0.95, -0.95, 0.5);
  forma.lineTo(-0.95, -0.55);
  forma.quadraticCurveTo(-0.95, -0.95, -0.62, -0.95);
  const furo = new Path();
  furo.absellipse(0, -0.28, 0.52, 0.42, 0, Math.PI * 2, false);
  forma.holes.push(furo);
  const geo = new ExtrudeGeometry(forma, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 });
  const m = new Mesh(geo, material);
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 11.95, 0.72);
  return m;
}

/**
 * Cria a lata dentro de `alvo` (um elemento com tamanho definido pelo CSS).
 * opcoes.rotulos: lista de nomes, na ordem da troca ("original", "zero", "noite").
 * opcoes.arrastar: true para girar com o dedo ou o mouse (páginas de produto).
 * opcoes.girarSozinha: velocidade (rad/s) do giro lento quando ninguém está mexendo.
 * opcoes.movimento: false quando o sistema pede movimento reduzido.
 * opcoes.enquadrar: zoom da câmera (1 = a lata com folga para girar).
 * opcoes.caixa: proporção (largura/altura) de uma moldura de referência. Com ela, a lata fica do
 *   mesmo tamanho que teria numa imagem dessa proporção encaixada com object-fit: contain, e o
 *   cartaz (a imagem de reserva) e o 3D trocam de lugar sem pulo.
 * Devolve { definir({ rotulo, angulo }), destruir() } ou null se o WebGL falhar.
 */
export async function criarLata(alvo, opcoes = {}) {
  const { rotulos = ["original"], arrastar = false, girarSozinha = 0, movimento = true, enquadrar = 1, caixa = null } = opcoes;

  await carregarFontes();

  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const telaPequena = Math.min(window.screen.width, window.screen.height) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telaPequena ? 1.75 : 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "lata3d__tela";

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  cena.environment = ambiente;
  cena.environmentIntensity = 0.95;

  const chave = new DirectionalLight(0xffffff, 1.4);
  chave.position.set(-5, 7, 9);
  const recorte = new DirectionalLight(0xfff3e6, 2.4);
  recorte.position.set(7, 3, -5);
  cena.add(chave, recorte);

  const camera = new PerspectiveCamera(24, 1, 1, 200);

  // ---- texturas
  const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const largura = telaPequena ? 1024 : 2048;
  const artes = rotulos.map((nome) => desenharRotulo(nome, largura));
  const mapas = artes.map((a) => texturaCor(a.cor, anis));
  const preto = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat);
  preto.needsUpdate = true;
  const metais = artes.map((a) => (a.metal ? texturaDados(a.metal, anis) : preto));
  const gotas = texturaDados(desenharGotas(telaPequena ? 1024 : 1536), anis);

  // ---- materiais
  const uniforms = {
    uMapB: { value: mapas[Math.min(1, mapas.length - 1)] },
    uMetalA: { value: metais[0] },
    uMetalB: { value: metais[Math.min(1, metais.length - 1)] },
    uProgresso: { value: 0 },
    uTempo: { value: 0 },
    uEspuma: { value: new Color("#fff4dc") },
  };
  const rotulo = new MeshPhysicalMaterial({
    map: mapas[0],
    normalMap: gotas,
    normalScale: new Vector2(0.9, 0.9),
    roughness: 0.34,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    clearcoatNormalMap: gotas,
    clearcoatNormalScale: new Vector2(1, 1),
  });
  rotulo.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uMapB;
uniform sampler2D uMetalA;
uniform sampler2D uMetalB;
uniform float uProgresso;
uniform float uTempo;
uniform vec3 uEspuma;`,
      )
      .replace(
        "#include <map_fragment>",
        `float nivel = uProgresso * 1.3 - 0.15
  + 0.022 * sin(vMapUv.x * 25.1327 + uTempo * 1.6)
  + 0.011 * sin(vMapUv.x * 56.5487 - uTempo * 2.2);
float mistura = smoothstep(nivel + 0.006, nivel - 0.006, vMapUv.y);
vec4 corRotulo = mix(texture2D(map, vMapUv), texture2D(uMapB, vMapUv), mistura);
float espuma = (1.0 - smoothstep(0.0, 0.018, abs(vMapUv.y - nivel)))
  * step(0.0005, uProgresso) * step(uProgresso, 0.9995);
corRotulo.rgb = mix(corRotulo.rgb, uEspuma, espuma * 0.85);
diffuseColor *= corRotulo;
float metalTinta = mix(texture2D(uMetalA, vMapUv).r, texture2D(uMetalB, vMapUv).r, mistura);`,
      )
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = mix(metalness, 0.92, metalTinta);")
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.28, metalTinta);`,
      );
  };
  rotulo.customProgramCacheKey = () => "lata-rotulo";

  const aluminio = new MeshPhysicalMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.27, side: DoubleSide });
  const tampa = new MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.36, side: DoubleSide });
  const ombro = new MeshPhysicalMaterial({ color: new Color(BASE[rotulos[0]]), metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, side: DoubleSide });
  const coresOmbro = rotulos.map((n) => new Color(BASE[n]));

  // ---- geometria (cm, fundo em y = 0)
  const lata = new Group();
  const corpo = new Mesh(new CylinderGeometry(RAIO, RAIO, ALTURA_ROTULO, 160, 1, true, Math.PI, Math.PI * 2), rotulo);
  corpo.position.y = BASE_ROTULO + ALTURA_ROTULO / 2;
  const fundo = new Mesh(
    new LatheGeometry(
      perfil([[0, 0.42], [1.0, 0.38], [1.9, 0.22], [2.4, 0.06], [2.55, 0.0], [2.7, 0.02], [2.9, 0.14], [3.1, 0.36], [3.24, 0.58], [3.3, 0.8]]),
      96,
    ),
    aluminio,
  );
  const ombroMalha = new Mesh(
    new LatheGeometry(perfil([[3.3, 11.2], [3.27, 11.42], [3.16, 11.7], [2.98, 11.93], [2.88, 12.03]]), 96),
    ombro,
  );
  const topo = new Mesh(
    new LatheGeometry(perfil([[2.88, 12.03], [2.93, 12.1], [2.95, 12.18], [2.9, 12.25], [2.76, 12.25], [2.71, 12.17], [2.68, 12.0], [2.6, 11.92], [1.2, 11.9], [0, 11.9]]), 96),
    tampa,
  );
  lata.add(corpo, fundo, ombroMalha, topo, lingueta(aluminio));
  lata.position.y = -ALTURA_LATA / 2;

  const giro = new Group();
  giro.add(lata);
  cena.add(giro);

  const sombra = new Mesh(new PlaneGeometry(10, 10), new MeshBasicMaterial({ map: sombraDeContato(), transparent: true, depthWrite: false, opacity: 0.55 }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -ALTURA_LATA / 2 - 0.01;
  cena.add(sombra);

  alvo.append(canvas);

  // ---- tamanho e enquadramento
  function enquadrarCamera(largura, altura, zoom = enquadrar) {
    camera.aspect = largura / altura;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const aspecto = caixa ?? camera.aspect;
    const porAltura = (ALTURA_LATA * 1.28) / (2 * tan);
    const porLargura = (RAIO * 2 * 2.1) / (2 * tan * aspecto);
    // tela mais estreita que a moldura: a moldura encolhe pela largura, então a câmera se afasta
    const folga = caixa ? Math.max(1, caixa / camera.aspect) : 1;
    const d = (Math.max(porAltura, porLargura) / zoom) * folga;
    camera.position.set(0, d * 0.07, d);
    camera.lookAt(0, -0.15, 0);
    camera.updateProjectionMatrix();
  }
  function ajustar() {
    const { width, height } = alvo.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    enquadrarCamera(width, height);
    pedir();
  }
  const observador = new ResizeObserver(ajustar);
  observador.observe(alvo);

  // ---- estado: o valor atual persegue o alvo, para o scroll ficar macio.
  // "energia" liga o leve balanço da lata quando algo acontece e o apaga aos poucos depois,
  // para o laço de desenho parar quando ninguém está mexendo (economiza bateria).
  const ANGULO_INICIAL = typeof opcoes.angulo === "number" ? opcoes.angulo : -0.42;
  const estado = { rotulo: 0, angulo: ANGULO_INICIAL, alvoRotulo: 0, alvoAngulo: ANGULO_INICIAL, arrasto: 0, velocidade: 0, energia: 0 };
  let indiceA = -1;
  let indiceB = -1;

  function aplicarRotulo(valor) {
    const max = mapas.length - 1;
    const v = Math.min(Math.max(valor, 0), max);
    const a = Math.min(Math.floor(v), Math.max(0, max - 1));
    const b = Math.min(a + 1, max);
    const t = max === 0 ? 0 : v - a;
    if (a !== indiceA || b !== indiceB) {
      rotulo.map = mapas[a];
      uniforms.uMapB.value = mapas[b];
      uniforms.uMetalA.value = metais[a];
      uniforms.uMetalB.value = metais[b];
      indiceA = a;
      indiceB = b;
    }
    uniforms.uProgresso.value = t;
    const topo = Math.min(Math.max((t - 0.82) / 0.18, 0), 1);
    ombro.color.lerpColors(coresOmbro[a], coresOmbro[b], topo * topo * (3 - 2 * topo));
  }

  // ---- arrastar (produtos)
  let arrastando = false;
  let ultimoX = 0;
  let ultimoT = 0;
  if (arrastar) {
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", (e) => {
      arrastando = true;
      ultimoX = e.clientX;
      ultimoT = performance.now();
      estado.velocidade = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      pedir();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!arrastando) return;
      const agora = performance.now();
      const dx = e.clientX - ultimoX;
      const giroPx = (dx / Math.max(200, alvo.clientWidth)) * Math.PI * 1.6;
      estado.arrasto += giroPx;
      estado.velocidade = giroPx / Math.max(1, agora - ultimoT) * 1000;
      ultimoX = e.clientX;
      ultimoT = agora;
      pedir();
    });
    const soltar = () => {
      arrastando = false;
      canvas.style.cursor = "grab";
      pedir();
    };
    canvas.addEventListener("pointerup", soltar);
    canvas.addEventListener("pointercancel", soltar);
  }

  // ---- laço de desenho: só roda quando a lata aparece na tela e algo está mudando
  let visivel = true;
  let pedido = 0;
  let anterior = performance.now();
  const visibilidade = new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel) pedir();
  });
  visibilidade.observe(alvo);

  function pedir() {
    if (!pedido && visivel) pedido = requestAnimationFrame(quadro);
  }

  function quadro(agora) {
    pedido = 0;
    const dt = Math.min(0.05, Math.max(0, (agora - anterior) / 1000));
    anterior = agora;
    const k = movimento ? 1 - Math.exp(-dt * 9) : 1;
    estado.rotulo += (estado.alvoRotulo - estado.rotulo) * k;
    estado.angulo += (estado.alvoAngulo - estado.angulo) * k;
    if (Math.abs(estado.alvoRotulo - estado.rotulo) < 1e-4) estado.rotulo = estado.alvoRotulo;
    if (Math.abs(estado.alvoAngulo - estado.angulo) < 1e-4) estado.angulo = estado.alvoAngulo;

    if (!arrastando && movimento) {
      estado.arrasto += estado.velocidade * dt;
      estado.velocidade *= Math.exp(-dt * 2.5);
      if (Math.abs(estado.velocidade) < 0.02) estado.velocidade = 0;
      estado.arrasto += girarSozinha * dt;
    }

    const ocupado =
      arrastando ||
      girarSozinha !== 0 ||
      estado.velocidade !== 0 ||
      estado.rotulo !== estado.alvoRotulo ||
      estado.angulo !== estado.alvoAngulo;
    estado.energia = ocupado ? Math.min(1, estado.energia + dt / 0.6) : Math.max(0, estado.energia - dt / 2.5);
    const e = estado.energia * estado.energia * (3 - 2 * estado.energia);

    uniforms.uTempo.value = agora / 1000;
    aplicarRotulo(estado.rotulo);
    giro.rotation.y = estado.angulo + estado.arrasto;
    if (movimento) {
      const t = agora / 1000;
      lata.position.y = -ALTURA_LATA / 2 + Math.sin(t * 1.1) * 0.06 * e;
      giro.rotation.z = Math.sin(t * 0.7) * 0.018 * e;
      giro.rotation.x = 0.04 + Math.sin(t * 0.9) * 0.01 * e;
    } else {
      giro.rotation.x = 0.04;
    }
    renderer.render(cena, camera);

    // O laço só continua enquanto algo se mexe ou o balanço ainda está se apagando; o
    // IntersectionObserver também o para quando a lata sai da tela.
    if (movimento && (ocupado || estado.energia > 0)) pedir();
  }

  /** Desenha a lata parada num tamanho fixo e devolve a imagem (cartaz para quando não há 3D). */
  function foto({ largura = 800, altura = 1200, angulo = estado.alvoAngulo, rotulo = estado.alvoRotulo, tipo = "image/webp", qualidade = 0.86, zoom = enquadrar } = {}) {
    const pr = renderer.getPixelRatio();
    const tamanho = renderer.getSize(new Vector2());
    renderer.setPixelRatio(1);
    renderer.setSize(largura, altura, false);
    enquadrarCamera(largura, altura, zoom);
    aplicarRotulo(rotulo);
    giro.rotation.set(0.04, angulo, 0);
    lata.position.y = -ALTURA_LATA / 2;
    renderer.render(cena, camera);
    const url = canvas.toDataURL(tipo, qualidade);
    renderer.setPixelRatio(pr);
    renderer.setSize(tamanho.x, tamanho.y, false);
    enquadrarCamera(tamanho.x, tamanho.y);
    pedir();
    return url;
  }

  ajustar();
  aplicarRotulo(0);
  giro.rotation.set(0.04, estado.angulo, 0);
  renderer.render(cena, camera);
  alvo.classList.add("lata3d--pronta");

  return {
    canvas,
    foto,
    /** rotulo: 0..n-1 (fração = quanto do próximo rótulo já subiu); angulo em radianos. */
    definir({ rotulo: r, angulo, imediato = false }) {
      if (typeof r === "number") estado.alvoRotulo = r;
      if (typeof angulo === "number") estado.alvoAngulo = angulo;
      if (!movimento || imediato) {
        estado.rotulo = estado.alvoRotulo;
        estado.angulo = estado.alvoAngulo;
      }
      pedir();
    },
    desenhar() {
      pedir();
    },
    /** Gira a lata por `delta` radianos com inércia (botões de girar nas páginas de produto). */
    empurrar(delta) {
      if (movimento) estado.velocidade += 2.5 * delta;
      else estado.arrasto += delta;
      pedir();
    },
    destruir() {
      cancelAnimationFrame(pedido);
      observador.disconnect();
      visibilidade.disconnect();
      renderer.dispose();
      pmrem.dispose();
      canvas.remove();
    },
  };
}
