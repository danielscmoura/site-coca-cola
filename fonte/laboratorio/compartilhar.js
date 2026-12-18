// Imagens de compartilhamento (Open Graph, 1200×630) e o ícone da tela inicial (180×180).
// Desenhadas em canvas com as mesmas latas das imagens de reserva (site/img/lata/*.webp), a fonte
// Archivo e o logo de marca.js. Rodam no laboratório: /_lab/?og=1 grava tudo em site/img/.
import { LOGO } from "../js/marca.js";

const L = 1200;
const A = 630;
const COR = {
  vermelho: "#E61D2B",
  poente: "#B90E13",
  noite: "#1D1A14",
  dourado: "#CDB26D",
  gelo: "#F3F4F6",
  tinta: "#1D1A14",
  branco: "#FFFFFF",
};
const LOGO_PATH = new Path2D(LOGO.d);
// a mesma onda do favicon.svg, numa grade de 64
const ONDA = new Path2D("M-2 47C14 30 30 50 66 21v9C33 56 15 38-2 56Z");

function carregar(src) {
  return new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => falha(new Error(`não carregou ${src}`));
    img.src = src;
  });
}

function tela(largura = L, altura = A) {
  const c = document.createElement("canvas");
  c.width = largura;
  c.height = altura;
  return [c, c.getContext("2d")];
}

function escrever(ctx, texto, x, y, { tam, peso = 400, estica = "normal", espaco = 0, cor, alinhar = "left" }) {
  ctx.font = `${peso} ${tam}px Archivo`;
  ctx.fontStretch = estica;
  ctx.letterSpacing = `${espaco * tam}px`;
  ctx.fillStyle = cor;
  ctx.textAlign = alinhar;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(texto, x, y);
  return ctx.measureText(texto).width;
}

function marca(ctx, x, y, largura, cor) {
  const s = largura / LOGO.w;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = cor;
  ctx.fill(LOGO_PATH);
  ctx.restore();
}

/** Caixa do corpo da lata no cartaz (pixels quase opacos), em frações da imagem; ignora a sombra. */
function medir(img) {
  const [c, ctx] = tela(img.width, img.height);
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, img.width, img.height);
  let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (data[(y * img.width + x) * 4 + 3] > 230) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return { x0: x0 / img.width, y0: y0 / img.height, x1: x1 / img.width, y1: y1 / img.height };
}

/** Desenha a lata com o corpo começando em `topo`, com `altura` px e centrado em `cx`. */
function lata(ctx, { img, caixa }, cx, topo, altura) {
  const a = altura / (caixa.y1 - caixa.y0);
  const l = a * (img.width / img.height);
  const centro = ((caixa.x0 + caixa.x1) / 2) * l;
  ctx.drawImage(img, cx - centro, topo - caixa.y0 * a, l, a);
}

function inicio(latas) {
  const [c, ctx] = tela();
  const faixas = [
    ["original", COR.vermelho, "12:30", "ALMOÇO", COR.branco],
    ["zero", COR.poente, "17:30", "FIM DE TARDE", COR.branco],
    ["noite", COR.noite, "22:00", "NOITE", COR.dourado],
  ];
  faixas.forEach(([nome, fundo, hora, momento, tinta], i) => {
    const x = i * 400;
    ctx.fillStyle = fundo;
    ctx.fillRect(x, 0, 400, A);
    escrever(ctx, hora, x + 200, 96, { tam: 60, peso: 300, estica: "extra-condensed", espaco: 0.02, cor: tinta, alinhar: "center" });
    escrever(ctx, momento, x + 200, 130, { tam: 15, peso: 600, estica: "expanded", espaco: 0.16, cor: tinta, alinhar: "center" });
    lata(ctx, latas[nome], x + 200, 170, 410);
  });
  return c;
}

function produtos(latas) {
  const [c, ctx] = tela();
  ctx.fillStyle = COR.gelo;
  ctx.fillRect(0, 0, L, A);
  marca(ctx, 72, 72, 210, COR.vermelho);
  ["As três", "Coca-Colas", "em lata"].forEach((t, i) =>
    escrever(ctx, t, 68, 330 + i * 86, { tam: 96, peso: 800, estica: "condensed", espaco: -0.01, cor: COR.tinta }),
  );
  lata(ctx, latas.original, 690, 110, 430);
  lata(ctx, latas.noite, 1070, 110, 430);
  lata(ctx, latas.zero, 880, 140, 450);
  return c;
}

const PRODUTO = {
  original: { fundo: COR.vermelho, tinta: COR.branco, rotulo: "12:30 · ALMOÇO", linhas: ["Coca-Cola", "Original"] },
  zero: { fundo: COR.poente, tinta: COR.branco, rotulo: "17:30 · FIM DE TARDE", linhas: ["Coca-Cola", "Zero Açúcar"] },
  noite: { fundo: COR.noite, tinta: COR.dourado, rotulo: "22:00 · NOITE", linhas: ["Coca-Cola Zero", "Cafeína", "Zero Açúcar"] },
};

function produto(nome, latas) {
  const p = PRODUTO[nome];
  const [c, ctx] = tela();
  ctx.fillStyle = p.fundo;
  ctx.fillRect(0, 0, L, A);
  marca(ctx, 72, 64, 200, p.tinta);
  const tam = 96;
  const passo = tam * 0.9;
  const base = 566;
  p.linhas.forEach((t, i) =>
    escrever(ctx, t, 68, base - (p.linhas.length - 1 - i) * passo, { tam, peso: 800, estica: "condensed", espaco: -0.01, cor: p.tinta }),
  );
  escrever(ctx, p.rotulo, 72, base - p.linhas.length * passo - 4, { tam: 19, peso: 600, estica: "expanded", espaco: 0.16, cor: p.tinta });
  lata(ctx, latas[nome], 930, 58, 520);
  return c;
}

function historia() {
  const [c, ctx] = tela();
  ctx.fillStyle = COR.vermelho;
  ctx.fillRect(0, 0, L, A);
  marca(ctx, 72, 64, 200, COR.branco);
  const largura = escrever(ctx, "1942", 56, 588, { tam: 420, peso: 800, estica: "extra-condensed", espaco: -0.03, cor: COR.branco });
  const x = Math.max(56 + largura + 64, 690);
  escrever(ctx, "1942 A 2026", x, 400, { tam: 19, peso: 600, estica: "expanded", espaco: 0.16, cor: COR.branco });
  ["A Coca-Cola", "no Brasil"].forEach((t, i) =>
    escrever(ctx, t, x - 3, 490 + i * 80, { tam: 88, peso: 800, estica: "condensed", espaco: -0.01, cor: COR.branco }),
  );
  return c;
}

function icone() {
  const [c, ctx] = tela(180, 180);
  ctx.fillStyle = COR.vermelho;
  ctx.fillRect(0, 0, 180, 180);
  ctx.scale(180 / 64, 180 / 64);
  ctx.fillStyle = COR.branco;
  ctx.fill(ONDA);
  return c;
}

/** Desenha tudo e grava com `salvar(arquivo, dataUrl)`; devolve o relatório e as telas para conferir. */
export async function compartilhar(salvar) {
  await Promise.all([
    document.fonts.load("800 96px Archivo", "Coca-Cola Original 1942"),
    document.fonts.load("600 19px Archivo", "ALMOÇO"),
    document.fonts.load("300 60px Archivo", "12:30"),
  ]);
  const latas = {};
  for (const nome of ["original", "zero", "noite"]) {
    const img = await carregar(`/img/lata/${nome}.webp?${Date.now()}`);
    latas[nome] = { img, caixa: medir(img) };
  }
  const saidas = [
    ["img/og/inicio.jpg", inicio(latas)],
    ["img/og/produtos.jpg", produtos(latas)],
    ["img/og/original.jpg", produto("original", latas)],
    ["img/og/zero.jpg", produto("zero", latas)],
    ["img/og/noite.jpg", produto("noite", latas)],
    ["img/og/historia.jpg", historia()],
  ];
  const relatorio = [];
  for (const [arquivo, c] of saidas) relatorio.push(await salvar(arquivo, c.toDataURL("image/jpeg", 0.88)));
  relatorio.push(await salvar("img/icone-180.png", icone().toDataURL("image/png")));
  return { relatorio, telas: saidas.map(([, c]) => c) };
}
