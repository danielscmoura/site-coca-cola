// Estrutura comum das páginas: <head> com SEO, cabeçalho, rodapé e peças repetidas (cartões,
// migalhas, fontes). As páginas em si ficam em paginas.mjs; o build junta tudo em site/.
import { SITE } from "../conteudo/site.mjs";
import { PRODUTOS } from "../conteudo/produtos.mjs";
import { LOGO } from "../js/marca.js";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Texto de título: "Coca-Cola" nunca quebra no hífen. */
export const nome = (s) => esc(s).replace(/Coca-Cola/g, '<span class="inteira">Coca-Cola</span>');

const FONTE_GOOGLE = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap";

/** Cor do navegador no celular (barra de endereço) conforme a primeira superfície da página. */
const COR_TEMA = { vermelho: "#E61D2B", dia: "#E61D2B", poente: "#B90E13", noite: "#1D1A14", claro: "#FFFFFF", gelo: "#F3F4F6" };

export function logo(classe = "") {
  return `<svg class="${classe}" viewBox="0 0 615.08 192.94" aria-hidden="true" focusable="false"><use href="/img/marca.svg#logo"/></svg>`;
}

export function hora(h, momento) {
  return `<p class="rotulo"><time datetime="${h}">${h}</time> · ${momento}</p>`;
}

export function tarjas(lista) {
  return `<ul class="tarjas" role="list">${lista.map((t) => `<li class="tarja">${esc(t)}</li>`).join("")}</ul>`;
}

export function migalhas(itens) {
  const partes = itens.map((it, i) =>
    i === itens.length - 1
      ? `<li><span aria-current="page">${esc(it.nome)}</span></li>`
      : `<li><a href="${it.caminho}">${esc(it.nome)}</a></li>`,
  );
  return `<nav class="migalhas" aria-label="Você está em"><ol role="list">${partes.join("")}</ol></nav>`;
}

export function listaFontes(fontes, { titulo = "Fontes", id } = {}) {
  const itens = fontes.map((f) => `<li><a href="${esc(f.url)}" rel="noopener">${esc(f.titulo)}</a></li>`).join("");
  return `<div class="fontes"${id ? ` id="${id}"` : ""}>
  <h3 class="fontes__titulo">${titulo}</h3>
  <ul role="list">${itens}</ul>
  <p>Acesso em ${SITE.acesso}.</p>
</div>`;
}

/** Cartão com a foto da lata (as fotos enviadas pelo cliente). */
export function cartao(p, { nivel = 3, carregar = "lazy" } = {}) {
  return `<li class="cartao cartao--${p.chave}">
  <div class="cartao__foto"><img src="${p.foto.src}" width="${p.foto.largura}" height="${p.foto.altura}" alt="${esc(p.foto.alt)}" loading="${carregar}" decoding="async"></div>
  <div class="cartao__texto">
    ${hora(p.hora, p.momento)}
    <h${nivel} class="cartao__nome"><a href="/produtos/${p.slug}/">${nome(p.nome)}</a></h${nivel}>
    <p>${esc(p.resumo)}</p>
  </div>
</li>`;
}

/**
 * Divide o caminho do logo nos contornos que o formam (cada "M" ou "m" começa um), passa tudo para
 * coordenadas absolutas e faz cada contorno fechado começar pela ponta esquerda. Com isso o CSS
 * desenha cada contorno a partir dali pelas duas bordas ao mesmo tempo, e o logo se escreve da
 * esquerda para a direita. A ponta esquerda decide também quando cada contorno começa.
 */
function tracosDoLogo(d) {
  const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, a: 7, z: 0 };
  const fichas = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
  const r = (n) => +n.toFixed(2);
  const contornos = [];
  let atual = null;
  let x = 0;
  let y = 0;
  let controle = null; // o 2º ponto de controle da última curva, para os comandos "s"
  let i = 0;

  const fechar = () => {
    if (!atual) return;
    const [sx, sy] = atual.inicio;
    if (Math.hypot(x - sx, y - sy) < 1) {
      if (Math.hypot(x - sx, y - sy) > 0.01) atual.partes.push({ de: [x, y], d: `L${r(sx)} ${r(sy)}` });
      atual.fechado = true;
    }
  };

  while (i < fichas.length) {
    const cmd = fichas[i++];
    const tipo = cmd.toLowerCase();
    const rel = cmd === tipo;
    const n = ARGS[tipo];
    if (n === undefined) throw new Error(`comando de caminho não previsto: ${cmd}`);
    if (tipo === "z") {
      const [sx, sy] = atual.inicio;
      if (Math.hypot(x - sx, y - sy) > 0.01) atual.partes.push({ de: [x, y], d: `L${r(sx)} ${r(sy)}` });
      x = sx;
      y = sy;
      atual.fechado = true;
      controle = null;
      continue;
    }
    let primeiro = true;
    while (i < fichas.length && !/[a-zA-Z]/.test(fichas[i])) {
      const v = fichas.slice(i, i + n).map(Number);
      i += n;
      const px = (k) => (rel ? x + v[k] : v[k]);
      const py = (k) => (rel ? y + v[k] : v[k]);
      if (tipo === "m" && primeiro) {
        fechar();
        x = px(0);
        y = py(1);
        atual = { inicio: [x, y], partes: [], pontos: [[x, y]], fechado: false };
        contornos.push(atual);
        controle = null;
      } else if (tipo === "m" || tipo === "l" || tipo === "h" || tipo === "v") {
        const nx = tipo === "v" ? x : px(0);
        const ny = tipo === "h" ? y : tipo === "v" ? py(0) : py(1);
        atual.partes.push({ de: [x, y], d: `L${r(nx)} ${r(ny)}` });
        x = nx;
        y = ny;
        controle = null;
      } else if (tipo === "c" || tipo === "s") {
        const c1 = tipo === "c" ? [px(0), py(1)] : controle ? [2 * x - controle[0], 2 * y - controle[1]] : [x, y];
        const o = tipo === "c" ? 2 : 0;
        const c2 = [px(o), py(o + 1)];
        const fim = [px(o + 2), py(o + 3)];
        atual.partes.push({ de: [x, y], d: `C${[...c1, ...c2, ...fim].map(r).join(" ")}` });
        atual.pontos.push(c1, c2);
        controle = c2;
        [x, y] = fim;
      } else {
        const fim = [px(5), py(6)];
        atual.partes.push({ de: [x, y], d: `A${v.slice(0, 5).join(" ")} ${r(fim[0])} ${r(fim[1])}` });
        controle = null;
        [x, y] = fim;
      }
      atual.pontos.push([x, y]);
      primeiro = false;
    }
  }
  fechar();

  const vistos = new Set();
  const tracos = [];
  for (const c of contornos) {
    let partes = c.partes;
    if (c.fechado) {
      let k = 0;
      partes.forEach((p, j) => {
        if (p.de[0] < partes[k].de[0]) k = j;
      });
      partes = [...partes.slice(k), ...partes.slice(0, k)];
    }
    const comeco = c.fechado ? partes[0].de : c.inicio;
    const d = `M${r(comeco[0])} ${r(comeco[1])}${partes.map((p) => p.d).join("")}`;
    const chave = `${Math.round(comeco[0])} ${Math.round(comeco[1])} ${partes.length}`;
    if (vistos.has(chave)) continue; // o arquivo original repete um contorno
    vistos.add(chave);
    tracos.push({ d, esquerda: Math.min(...c.pontos.map((p) => p[0])), fechado: c.fechado });
  }
  return tracos;
}

/**
 * Capa da abertura da home: o logo se escreve devagar sobre o vermelho, com uma luz quente no
 * meio, e depois desliza até o lugar dele no topo enquanto o vermelho some. Decorativa e escondida
 * por padrão (hidden, que vale até sem CSS): só aparece com a classe "abrindo", que o script
 * abrir.js põe antes da primeira pintura.
 *
 * O contorno é o próprio caminho do logo dividido em traços, cada um com pathLength="1" para o
 * CSS desenhá-lo de 0 a 1; a classe abrir__traco--N (0 a 9) diz quando ele começa, pela posição
 * na horizontal. O miolo branco é o caminho inteiro (os furos das letras continuam furos), que a
 * máscara abrir-tinta revela da esquerda para a direita com uma borda macia.
 */
function capaAbertura() {
  const tracos = tracosDoLogo(LOGO.d)
    .map((t) => {
      const quando = Math.max(0, Math.min(9, Math.round((t.esquerda / LOGO.w) * 9)));
      return `<path class="abrir__traco abrir__traco--${quando}" d="${t.d}" pathLength="1"/>`;
    })
    .join("\n        ");
  return `<div class="abrir" data-abrir hidden aria-hidden="true">
  <div class="abrir__fundo"><div class="abrir__luz"></div></div>
  <div class="abrir__marca" data-abrir-marca>
    <svg class="abrir__logo" viewBox="0 0 ${LOGO.w} ${LOGO.h}" focusable="false">
      <defs>
        <linearGradient id="abrir-tinta-borda"><stop offset=".62" stop-color="#fff"/><stop offset=".7" stop-color="#000"/></linearGradient>
        <mask id="abrir-tinta" maskUnits="userSpaceOnUse" x="-20" y="-20" width="660" height="235">
          <rect class="abrir__tinta" x="-1500" y="-20" width="2100" height="235" fill="url(#abrir-tinta-borda)"/>
        </mask>
      </defs>
      <path class="abrir__cheio" d="${LOGO.d}" mask="url(#abrir-tinta)"/>
      <g class="abrir__tracos">
        ${tracos}
      </g>
    </svg>
  </div>
</div>`;
}

function cabecalho(pg) {
  const atual = (secao, caminho) =>
    pg.caminho === caminho ? ' aria-current="page"' : pg.secao === secao ? ' data-secao="atual"' : "";
  const relogio = pg.relogio ? `<p class="topo__relogio" aria-hidden="true" data-relogio>${pg.relogio}</p>` : "";
  return `<header class="topo" data-topo data-tema="${pg.temaTopo}">
  <div class="topo__barra">
    <a class="topo__marca" href="/" aria-label="Coca-Cola Brasil, página inicial">${logo()}</a>
    ${relogio}
    <nav class="topo__nav" aria-label="Principal">
      <ul class="topo__links" role="list">
        <li><a href="/produtos/"${atual("produtos", "/produtos/")}>Produtos</a></li>
        <li><a href="/historia/"${atual("historia", "/historia/")}>História</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

function rodape() {
  const produtos = PRODUTOS.map((p) => `<li><a href="/produtos/${p.slug}/">${esc(p.nome)}</a></li>`).join("");
  const redes = SITE.redes.map((r) => `<li><a href="${r.url}" rel="noopener">${r.nome}</a></li>`).join("");
  return `<footer class="rodape" data-tema="noite">
  <div class="rodape__grade">
    <div class="rodape__marca">
      <a href="/" aria-label="Coca-Cola Brasil, página inicial">${logo()}</a>
      <p>${SITE.slogan}</p>
    </div>
    <nav class="rodape__bloco" aria-labelledby="rodape-produtos">
      <h2 class="rodape__titulo" id="rodape-produtos">Produtos</h2>
      <ul role="list">${produtos}</ul>
    </nav>
    <nav class="rodape__bloco" aria-labelledby="rodape-site">
      <h2 class="rodape__titulo" id="rodape-site">Este site</h2>
      <ul role="list"><li><a href="/">Início</a></li><li><a href="/produtos/">Produtos</a></li><li><a href="/produtos/#comparar">Comparar as três</a></li><li><a href="/historia/">História</a></li></ul>
    </nav>
    <div class="rodape__bloco">
      <h2 class="rodape__titulo">Canais oficiais</h2>
      <ul role="list"><li><a href="${SITE.oficial}" rel="noopener">${SITE.oficialTexto}</a></li>${redes}</ul>
    </div>
  </div>
  <p class="rodape__aviso">Conceito de site feito de forma independente, sem vínculo com a The Coca-Cola Company. Coca-Cola e o logo Coca-Cola são marcas registradas da The Coca-Cola Company. Informações oficiais sobre os produtos estão em <a href="${SITE.oficial}" rel="noopener">${SITE.oficialTexto}</a>.</p>
</footer>`;
}

/**
 * Monta o documento inteiro.
 * pg: { id, caminho, titulo, descricao, imagem, imagemAlt, temaTopo, relogio, secao, corpo, jsonld, semCanonico, abertura }
 * abertura: true só na home (põe o abrir.js no <head> e a capa no começo do <body>).
 * ctx: { base, versoes }
 */
export function documento(pg, ctx) {
  const url = ctx.base + pg.caminho;
  const ld = (pg.jsonld ?? [])
    .map((d) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...d }).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  const social = pg.semCanonico
    ? ""
    : `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(SITE.nomeConceito)}">
<meta property="og:title" content="${esc(pg.tituloSocial ?? pg.titulo)}">
<meta property="og:description" content="${esc(pg.descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ctx.base}${pg.imagem}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(pg.imagemAlt)}">
<meta name="twitter:card" content="summary_large_image">`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${pg.abertura ? `<script src="/js/abrir.js?v=${ctx.versoes.abrir}"></script>\n` : ""}<title>${esc(pg.titulo)}</title>
<meta name="description" content="${esc(pg.descricao)}">
<meta name="robots" content="noindex">
${social}
<meta name="theme-color" content="${COR_TEMA[pg.temaTopo] ?? "#E61D2B"}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/icone-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(FONTE_GOOGLE)}">
<link rel="stylesheet" href="/css/site.css?v=${ctx.versoes.css}">
<script type="module" src="/js/app.js?v=${ctx.versoes.js}"></script>
${ld}
</head>
<body data-pagina="${pg.id}">
${pg.abertura ? capaAbertura() + "\n" : ""}<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${cabecalho(pg)}
<main id="conteudo" tabindex="-1">
${pg.corpo}
</main>
${rodape()}
</body>
</html>
`;
}

// ---------------------------------------------------------------- dados estruturados

export function organizacao(base) {
  return {
    "@type": "Organization",
    "@id": `${base}/#coca-cola-brasil`,
    name: "Coca-Cola Brasil",
    url: SITE.oficial,
    sameAs: SITE.redes.map((r) => r.url),
    address: { "@type": "PostalAddress", addressLocality: "Rio de Janeiro", addressRegion: "RJ", addressCountry: "BR" },
  };
}

export function trilha(base, itens) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: itens.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.nome, item: base + it.caminho })),
  };
}
