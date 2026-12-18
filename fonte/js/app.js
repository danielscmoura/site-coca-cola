// Comportamento do site: o dia que passa na home (fundo, relógio e lata 3D), a lata que gira nas
// páginas de produto e a cor do cabeçalho conforme a seção que passa embaixo dele.
// Sem JavaScript ou sem WebGL tudo continua legível: os textos são HTML e as latas viram imagens.
import { REPOUSO, CARTAZ } from "./constantes.js";

const raiz = document.documentElement;
raiz.classList.add("js");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const VOLTA = Math.PI * 2;
const COR_TEMA = { vermelho: "#E61D2B", poente: "#B90E13", noite: "#1D1A14", claro: "#FFFFFF", gelo: "#F3F4F6" };

function temWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Carrega o Three.js só quando há WebGL; se algo falhar, a imagem da lata fica no lugar. */
async function montarLata(alvo, opcoes) {
  if (!alvo || !temWebGL()) return null;
  try {
    const { criarLata } = await import("./lata3d.js");
    // mesma moldura das imagens de reserva: a lata não muda de tamanho quando o 3D entra
    return await criarLata(alvo, { enquadrar: CARTAZ.zoom, caixa: CARTAZ.largura / CARTAZ.altura, ...opcoes });
  } catch (erro) {
    console.warn("A lata 3D não abriu; ficam as imagens.", erro);
    return null;
  }
}

// ---------------------------------------------------------------- cores

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbHex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const misturar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const metaCor = document.querySelector('meta[name="theme-color"]');
let ultimaCor = metaCor?.content;
function pintarNavegador(cor) {
  if (metaCor && cor && cor !== ultimaCor) {
    metaCor.content = cor;
    ultimaCor = cor;
  }
}

// ---------------------------------------------------------------- cabeçalho

function acompanharTopo(corDoDia) {
  const topo = document.querySelector("[data-topo]");
  const secoes = [...document.querySelectorAll("main > [data-tema], body > footer[data-tema]")];
  if (!topo || !secoes.length) return () => {};
  return () => {
    const y = topo.offsetHeight / 2;
    for (const s of secoes) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        const tema = s.dataset.tema;
        if (topo.dataset.tema !== tema) topo.dataset.tema = tema;
        pintarNavegador(tema === "dia" ? corDoDia() : COR_TEMA[tema]);
        return;
      }
    }
  };
}

// ---------------------------------------------------------------- home: o dia

function iniciarDia() {
  const dia = document.querySelector("[data-dia]");
  if (!dia) return null;
  const capitulos = [...dia.querySelectorAll("[data-capitulo]")];
  const alvo = dia.querySelector("[data-lata]");
  const cartaz = dia.querySelector("[data-cartaz]");
  const relogio = document.querySelector("[data-relogio]");
  const nomes = alvo.dataset.rotulos.split(",");
  const minutos = capitulos.map((c) => {
    const [h, m] = c.dataset.hora.split(":").map(Number);
    return h * 60 + m;
  });
  const rotulos = capitulos.map((c) => Number(c.dataset.rotulo));
  const cores = capitulos.map((c) => hexRgb(c.dataset.cor));
  const meios = capitulos.map((c) => (c.dataset.corMeio ? hexRgb(c.dataset.corMeio) : null));
  const repousos = rotulos.map((r) => REPOUSO[nomes[r]] ?? 0);
  const largo = matchMedia("(min-width: 60rem), (min-width: 40rem) and (orientation: landscape)");
  const ultimoCap = capitulos.length - 1;
  dia.classList.add("dia--viva");

  let centros = [];
  const medir = () => {
    centros = capitulos.map((c) => {
      const r = c.getBoundingClientRect();
      return r.top + scrollY + r.height / 2;
    });
  };

  // Índice contínuo do capítulo na "linha de leitura" (meio da tela no desktop; meio da faixa de
  // texto no celular, onde a lata ocupa a metade de cima).
  const indice = () => {
    const y = scrollY + innerHeight * (largo.matches ? 0.5 : 0.75);
    if (y <= centros[0]) return 0;
    for (let i = 0; i < ultimoCap; i++) {
      if (y < centros[i + 1]) return i + (y - centros[i]) / (centros[i + 1] - centros[i]);
    }
    return ultimoCap;
  };

  const corEm = (e) => {
    const i = Math.min(Math.floor(e), ultimoCap - 1);
    const t = e - i;
    const meio = meios[i];
    if (!meio) return misturar(cores[i], cores[i + 1], t);
    return t < 0.5 ? misturar(cores[i], meio, t * 2) : misturar(meio, cores[i + 1], (t - 0.5) * 2);
  };

  let lata = null;
  let atual = -1;
  let corAtual = rgbHex(cores[0]);

  function atualizar() {
    const c = indice();
    const i = Math.min(Math.floor(c), ultimoCap - 1);
    const f = c - i;
    // A lata e o fundo andam em "degraus": parados perto de cada capítulo, girando entre eles.
    const e = reduzir ? Math.round(c) : i + suave(0.2, 0.8, f);
    const ie = Math.min(Math.floor(e), ultimoCap - 1);
    const fe = e - ie;
    const rotulo = rotulos[ie] + (rotulos[ie + 1] - rotulos[ie]) * fe;
    const repouso = repousos[ie] + (repousos[ie + 1] - repousos[ie]) * fe;

    raiz.style.setProperty("--fundo", rgbHex(corEm(e)));
    if (relogio) {
      const m = Math.round(minutos[i] + (minutos[i + 1] - minutos[i]) * f);
      relogio.textContent = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    }
    const k = Math.round(e);
    if (k !== atual) {
      atual = k;
      corAtual = rgbHex(cores[k]);
      raiz.dataset.agora = capitulos[k].dataset.tema;
      if (!lata && cartaz) cartaz.src = `/img/lata/${nomes[rotulos[k]]}.webp`;
    }
    lata?.definir({ rotulo, angulo: reduzir ? REPOUSO[nomes[Math.round(rotulo)]] : repouso + VOLTA * e });
  }

  medir();
  new ResizeObserver(() => {
    medir();
    atualizar();
  }).observe(dia);

  montarLata(alvo, { rotulos: nomes, movimento: !reduzir, angulo: repousos[0] }).then((l) => {
    lata = l;
    if (!lata) return;
    medir();
    const c = indice();
    lata.definir({ rotulo: 0, angulo: repousos[0], imediato: true });
    if (c > 0.01) atualizar();
  });

  return { atualizar, medir, cor: () => corAtual };
}

// ---------------------------------------------------------------- páginas de produto

function iniciarProduto() {
  const alvo = document.querySelector(".produto [data-lata]");
  if (!alvo) return;
  const nome = alvo.dataset.rotulos;
  montarLata(alvo, {
    rotulos: [nome],
    arrastar: true,
    girarSozinha: reduzir ? 0 : 0.28,
    movimento: !reduzir,
    angulo: REPOUSO[nome],
  }).then((lata) => {
    const giro = document.querySelector("[data-giro]");
    if (!lata || !giro) return;
    giro.hidden = false;
    for (const botao of giro.querySelectorAll("[data-girar]")) {
      botao.addEventListener("click", () => lata.empurrar(Number(botao.dataset.girar) * (Math.PI / 4)));
    }
  });
}

// ---------------------------------------------------------------- início

const dia = iniciarDia();
iniciarProduto();
const topo = acompanharTopo(() => dia?.cor());
const aoRolar = () => {
  dia?.atualizar();
  topo();
};
addEventListener("scroll", aoRolar, { passive: true });
addEventListener("resize", () => {
  dia?.medir();
  aoRolar();
});
document.fonts?.ready.then(() => {
  dia?.medir();
  aoRolar();
});
aoRolar();
