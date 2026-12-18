// Os três rótulos redesenhados em vetor (canvas 2D) a partir das fotos das latas.
// Tudo é medido em milímetros de uma lata de 350 ml: 66 mm de diâmetro, rótulo de 104 mm de
// altura dando a volta inteira (207 mm). "a" é a distância em mm a partir do centro da frente
// (negativo à esquerda), "y" é a altura em mm a partir do topo do rótulo.
import { LOGO } from "./marca.js";

export const LATA = { raio: 33, alturaRotulo: 104 };
export const VOLTA = 2 * Math.PI * LATA.raio;

export const CORES = {
  vermelho: "#E1141F",
  branco: "#FFFFFF",
  preto: "#0D0C0A",
  noite: "#191612",
  dourado: "#D6BA72",
};

/** Cor do ombro da lata (a parte inclinada perto da tampa) para cada rótulo. */
export const BASE = { original: CORES.vermelho, zero: CORES.vermelho, noite: CORES.noite };

export { REPOUSO } from "./constantes.js";

const FONTE = "Archivo, 'Arial Narrow', Arial, sans-serif";
const SOBE = -Math.PI / 2; // logo e textos verticais, lidos de baixo para cima, como nas latas

let caminhoLogo;
const logoPath = () => (caminhoLogo ??= new Path2D(LOGO.d));

/** Espera a Archivo carregar (até 2,5 s); sem ela, os rótulos saem na fonte de reserva. */
export async function carregarFontes() {
  if (!document.fonts?.load) return;
  const espera = new Promise((r) => setTimeout(r, 2500));
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load("800 40px Archivo", "ZERO AÇÚCAR zero cafeína"),
        document.fonts.load("600 40px Archivo", "SABOR ORIGINAL 350 ml"),
      ]),
      espera,
    ]);
  } catch {
    /* segue com a fonte de reserva */
  }
}

function aleatorio(semente) {
  let t = semente >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function novaTela(largura) {
  const altura = Math.round((largura * LATA.alturaRotulo) / VOLTA);
  const tela = document.createElement("canvas");
  tela.width = largura;
  tela.height = altura;
  return tela;
}

// A "pena" desenha em mm e repete cada traço em −volta, 0 e +volta, para o que cruza a costura
// (atrás da lata) continuar do outro lado. `tinta` traduz o nome da cor: no mapa de metal o
// dourado vira branco (metálico) e o resto vira preto.
function pena(tela, tinta) {
  const ctx = tela.getContext("2d");
  const largura = tela.width;
  const s = largura / VOLTA;
  const X = (a) => (VOLTA / 2 + a) * s;
  const Y = (y) => y * s;
  const volta = (fn) => {
    for (const dx of [-largura, 0, largura]) {
      ctx.save();
      ctx.translate(dx, 0);
      fn();
      ctx.restore();
    }
  };
  const fonte = (tam, peso, estica, espaco) => {
    ctx.font = `${peso} ${tam * s}px ${FONTE}`;
    if ("fontStretch" in ctx) ctx.fontStretch = estica;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${espaco * tam * s}px`;
    return espaco * tam * s;
  };

  return {
    fundo(cor) {
      ctx.fillStyle = tinta(cor);
      ctx.fillRect(0, 0, largura, tela.height);
    },
    logo({ a, y, comprimento, girar = 0, cor }) {
      const k = (comprimento * s) / LOGO.w;
      volta(() => {
        ctx.translate(X(a), Y(y));
        ctx.rotate(girar);
        ctx.scale(k, k);
        ctx.translate(-LOGO.w / 2, -LOGO.h / 2);
        ctx.fillStyle = tinta(cor);
        ctx.fill(logoPath());
      });
    },
    texto(str, { a, y, tam, peso = 700, estica = "normal", espaco = 0, cor, alinhar = "center", girar = 0, linha = "alphabetic" }) {
      volta(() => {
        ctx.translate(X(a), Y(y));
        ctx.rotate(girar);
        const esp = fonte(tam, peso, estica, espaco);
        ctx.textAlign = alinhar;
        ctx.textBaseline = linha;
        ctx.fillStyle = tinta(cor);
        ctx.fillText(str, alinhar === "center" ? esp / 2 : 0, 0);
      });
    },
    // Texto sobre uma faixa de cor, como o "zero cafeína" da lata preta.
    tarja(str, { a, y, tam, peso = 800, estica = "normal", cor, fundo, folga = 0.55, girar = 0 }) {
      volta(() => {
        ctx.translate(X(a), Y(y));
        ctx.rotate(girar);
        fonte(tam, peso, estica, 0);
        const m = ctx.measureText(str);
        const sobe = m.actualBoundingBoxAscent;
        const desce = m.actualBoundingBoxDescent;
        const f = folga * s;
        ctx.fillStyle = tinta(fundo);
        ctx.fillRect(-m.width / 2 - f * 1.4, -(sobe + desce) / 2 - f, m.width + f * 2.8, sobe + desce + f * 2);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = tinta(cor);
        ctx.fillText(str, 0, (sobe - desce) / 2);
      });
    },
    // Faixa ondulada (a "fita" da lata): duas curvas de Bézier, borda esquerda e direita.
    fita({ esquerda, direita, cor, deslocar = 0 }) {
      volta(() => {
        const p = (pt) => [X(pt[0] + deslocar), Y(pt[1])];
        ctx.beginPath();
        ctx.moveTo(...p(esquerda[0]));
        ctx.bezierCurveTo(...p(esquerda[1]), ...p(esquerda[2]), ...p(esquerda[3]));
        ctx.lineTo(...p(direita[3]));
        ctx.bezierCurveTo(...p(direita[2]), ...p(direita[1]), ...p(direita[0]));
        ctx.closePath();
        ctx.fillStyle = tinta(cor);
        ctx.fill();
      });
    },
    caixa({ a, y, l, h, cor, raio = 0, contorno = 0, corContorno }) {
      volta(() => {
        ctx.beginPath();
        ctx.roundRect(X(a), Y(y), l * s, h * s, raio * s);
        if (cor) {
          ctx.fillStyle = tinta(cor);
          ctx.fill();
        }
        if (contorno) {
          ctx.lineWidth = contorno * s;
          ctx.strokeStyle = tinta(corContorno);
          ctx.stroke();
        }
      });
    },
    lupa({ a, y, raio, cor }) {
      volta(() => {
        ctx.strokeStyle = tinta(cor);
        ctx.lineWidth = raio * 0.42 * s;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(X(a), Y(y), raio * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(X(a + raio * 0.7), Y(y + raio * 0.7));
        ctx.lineTo(X(a + raio * 1.55), Y(y + raio * 1.55));
        ctx.stroke();
      });
    },
    // Linhas finas que lembram texto miúdo (ingredientes, tabela) sem fingir um conteúdo real.
    linhas({ a, y, l, n, passo, espessura, cor, semente = 1 }) {
      const r = aleatorio(semente);
      for (let i = 0; i < n; i++) {
        const comprimento = l * (i === n - 1 ? 0.45 + r() * 0.3 : 0.78 + r() * 0.22);
        this.caixa({ a, y: y + i * passo, l: comprimento, h: espessura, cor });
      }
    },
    barras({ a, y, l, h, semente = 3 }) {
      this.caixa({ a: a - 1.2, y: y - 1.2, l: l + 2.4, h: h + 2.4, cor: "branco", raio: 0.6 });
      const r = aleatorio(semente);
      let x = a;
      while (x < a + l - 0.4) {
        const w = 0.18 + r() * 0.5;
        if (r() > 0.42) this.caixa({ a: x, y, l: w, h, cor: "preto" });
        x += w + 0.12 + r() * 0.2;
      }
    },
    tabela({ a, y, l, h, cor, fundo, semente = 5 }) {
      this.caixa({ a, y, l, h, cor: fundo, raio: 0.5, contorno: 0.25, corContorno: cor });
      this.caixa({ a, y, l, h: 3.2, cor });
      this.linhas({ a: a + 1.2, y: y + 5, l: l - 2.4, n: Math.floor((h - 7) / 2.4), passo: 2.4, espessura: 0.5, cor, semente });
    },
  };
}

// ---------------------------------------------------------------- desenhos

const DESENHOS = {
  // Coca-Cola Sabor Original: vermelho, logo vertical branco, fita branca, "SABOR ORIGINAL".
  original(p) {
    p.fundo("vermelho");
    for (const lado of [0, VOLTA / 2]) {
      p.fita({
        esquerda: [[4.5, -2], [11, 35], [22.5, 60], [16.5, 106]],
        direita: [[13, -2], [21, 30], [28, 65], [21, 106]],
        cor: "branco",
        deslocar: lado,
      });
      p.logo({ a: -14.5 + lado, y: 52, comprimento: 100, girar: SOBE, cor: "branco" });
      p.texto("SABOR ORIGINAL", { a: 7.2 + lado, y: 53, tam: 4.4, peso: 600, estica: "expanded", espaco: 0.2, girar: SOBE, linha: "middle", cor: "branco" });
    }
    // Advertência frontal da ANVISA, como na lata.
    p.caixa({ a: 22.5, y: 12.5, l: 20, h: 14.6, cor: "branco", raio: 1.1, contorno: 0.35, corContorno: "preto" });
    p.lupa({ a: 25.6, y: 16.1, raio: 1.55, cor: "preto" });
    p.texto("ALTO EM", { a: 34.6, y: 18.2, tam: 3.1, peso: 800, estica: "semi-condensed", cor: "preto" });
    p.caixa({ a: 23.3, y: 20.4, l: 18.4, h: 5.9, cor: "preto", raio: 0.6 });
    p.texto("AÇÚCAR", { a: 32.5, y: 22.9, tam: 2.35, peso: 800, estica: "semi-condensed", cor: "branco" });
    p.texto("ADICIONADO", { a: 32.5, y: 25.6, tam: 2.35, peso: 800, estica: "semi-condensed", cor: "branco" });
    // 350 ml e as letras miúdas de baixo.
    p.texto("350 ml", { a: -38.5, y: 94.6, tam: 4, peso: 700, estica: "semi-condensed", alinhar: "left", cor: "branco" });
    p.texto("CONTÉM AROMATIZANTE", { a: -38.5, y: 97.6, tam: 1.5, peso: 600, alinhar: "left", cor: "branco" });
    p.texto("REFRIGERANTE DE COLA", { a: -38.5, y: 99.6, tam: 1.5, peso: 600, alinhar: "left", cor: "branco" });
    // Laterais: tabela nutricional e código de barras (desenho, sem dados).
    p.tabela({ a: 47, y: 30, l: 18, h: 46, cor: "preto", fundo: "branco" });
    p.linhas({ a: -74, y: 30, l: 24, n: 9, passo: 2.3, espessura: 0.55, cor: "branco", semente: 9 });
    p.barras({ a: -70, y: 64, l: 16, h: 10 });
  },

  // Coca-Cola Zero Açúcar: vermelho, logo horizontal preto, "ZERO AÇÚCAR" em preto.
  zero(p) {
    p.fundo("vermelho");
    for (const lado of [0, VOLTA / 2]) {
      p.logo({ a: lado, y: 27, comprimento: 98, cor: "preto" });
      p.texto("ZERO AÇÚCAR", { a: lado, y: 55, tam: 8.6, peso: 700, estica: "normal", espaco: 0.05, cor: "preto" });
    }
    p.texto("350 ml", { a: 0, y: 99.5, tam: 3.4, peso: 600, cor: "preto" });
    p.tabela({ a: 58, y: 62, l: 20, h: 32, cor: "preto", fundo: "branco", semente: 11 });
    p.linhas({ a: -84, y: 64, l: 22, n: 5, passo: 2.3, espessura: 0.55, cor: "preto", semente: 4 });
    p.barras({ a: -80, y: 78, l: 16, h: 9, semente: 8 });
  },

  // Coca-Cola Zero Cafeína Zero Açúcar: preto, logo vertical dourado, faixas "zero".
  noite(p) {
    p.fundo("noite");
    for (const lado of [0, VOLTA / 2]) {
      p.fita({
        esquerda: [[7, -2], [20, 14], [25, 46], [21, 106]],
        direita: [[14.5, -2], [28, 12], [35, 44], [31, 106]],
        cor: "dourado",
        deslocar: lado,
      });
      p.logo({ a: -17.5 + lado, y: 52, comprimento: 100, girar: SOBE, cor: "dourado" });
      p.tarja("zero cafeína", { a: 2.9 + lado, y: 52, tam: 5.6, cor: "noite", fundo: "dourado", girar: SOBE });
      p.texto("zero açúcar", { a: 8.5 + lado, y: 52, tam: 5.6, peso: 800, girar: SOBE, linha: "middle", cor: "dourado" });
      p.texto("zero calorias", { a: 13.9 + lado, y: 52, tam: 5.6, peso: 800, girar: SOBE, linha: "middle", cor: "dourado" });
    }
    p.texto("350 ml", { a: 6.5, y: 100.6, tam: 3.8, peso: 700, estica: "semi-condensed", cor: "dourado" });
    // Selo pequeno no canto, como na lata.
    p.caixa({ a: 38.5, y: 11, l: 8, h: 11, raio: 1.2, contorno: 0.3, corContorno: "dourado" });
    p.logo({ a: 42.5, y: 16.5, comprimento: 6.6, cor: "dourado" });
    p.texto("zero cafeína", { a: 38.6, y: 25.5, tam: 1.45, peso: 700, alinhar: "left", cor: "dourado" });
    p.texto("zero açúcar", { a: 38.6, y: 27.4, tam: 1.45, peso: 700, alinhar: "left", cor: "dourado" });
    p.texto("zero calorias", { a: 38.6, y: 29.3, tam: 1.45, peso: 700, alinhar: "left", cor: "dourado" });
    p.tabela({ a: 50, y: 40, l: 17, h: 44, cor: "dourado", fundo: "noite", semente: 13 });
    p.linhas({ a: -66, y: 30, l: 24, n: 9, passo: 2.3, espessura: 0.55, cor: "dourado", semente: 6 });
    p.barras({ a: -62, y: 64, l: 16, h: 10, semente: 12 });
  },
};

export const NOMES = Object.keys(DESENHOS);

/**
 * Desenha um rótulo. Devolve { cor, metal }: a arte em cores e, quando há dourado,
 * um mapa em tons de cinza com o que é metálico (branco) e o que não é (preto).
 */
export function desenharRotulo(nome, largura = 2048) {
  const desenho = DESENHOS[nome];
  if (!desenho) throw new Error(`rótulo desconhecido: ${nome}`);
  const cor = novaTela(largura);
  desenho(pena(cor, (c) => CORES[c] ?? c));
  let metal = null;
  if (nome === "noite") {
    metal = novaTela(Math.max(256, largura / 2));
    desenho(pena(metal, (c) => (c === "dourado" ? "#ffffff" : "#000000")));
  }
  return { cor, metal };
}

/**
 * Mapa de normais com gotas de condensação (a lata gelada das fotos). Cada gota é uma
 * pequena cúpula um pouco alongada para baixo; a semente deixa o desenho sempre igual.
 */
export function desenharGotas(largura = 1024, semente = 7) {
  const tela = novaTela(largura);
  const { width: L, height: A } = tela;
  const ctx = tela.getContext("2d");
  const img = ctx.createImageData(L, A);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 128;
    d[i + 1] = 128;
    d[i + 2] = 255;
    d[i + 3] = 255;
  }
  const r = aleatorio(semente);
  const s = L / VOLTA;
  const total = Math.round(VOLTA * LATA.alturaRotulo * 0.07);
  for (let n = 0; n < total; n++) {
    const grande = r() < 0.12;
    const rx = (grande ? 0.85 + r() * 1.1 : 0.22 + r() * 0.5) * s;
    const ry = rx * (1.05 + r() * 0.4);
    const cx = r() * L;
    const cy = r() * A;
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(A - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let xx = Math.floor(cx - rx - 1); xx <= Math.ceil(cx + rx + 1); xx++) {
        const dx = (xx + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        const q = dx * dx + dy * dy;
        if (q >= 1) continue;
        const x = ((xx % L) + L) % L;
        let nx = dx;
        let ny = -dy;
        let nz = Math.sqrt(1 - q) * 0.75;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        const k = (y * L + x) * 4;
        d[k] = Math.round((nx * 0.5 + 0.5) * 255);
        d[k + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        d[k + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return tela;
}
