// As páginas do site. Cada uma devolve { saida, html }; o build grava em site/<saida>.
import { SITE, FONTES } from "../conteudo/site.mjs";
import { PRODUTOS, COMPARACAO } from "../conteudo/produtos.mjs";
import { MARCOS, NATAL, NUMEROS, numeroInteiro } from "../conteudo/historia.mjs";
import { esc, nome, documento, hora, tarjas, migalhas, cartao, listaFontes, organizacao, trilha } from "./base.mjs";

const [ORIGINAL] = PRODUTOS;

const seta = (direcao) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${
    direcao < 0 ? "M14.5 5 7.5 12l7 7" : "M9.5 5l7 7-7 7"
  }" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------------------------------------------------------------- início

function inicio(ctx) {
  const abertura = `<section class="capitulo capitulo--abertura" data-capitulo data-hora="12:00" data-rotulo="0" data-cor="${ORIGINAL.cor}" data-tema="vermelho" aria-labelledby="titulo-abertura">
  <div class="capitulo__texto">
    <h1 class="titulo-abertura" id="titulo-abertura">Uma <span class="inteira">Coca-Cola</span> para cada hora do dia.</h1>
    <p class="lead">Do almoço à noite, três latas de 350 ml: a Original, a Zero Açúcar e a Zero Cafeína Zero Açúcar.</p>
    <p class="botoes"><a class="pilula" href="/produtos/">Conheça as três</a><a class="pilula pilula--contorno" href="/historia/">A história no Brasil</a></p>
    <p class="capitulo__dica" aria-hidden="true"><span>Role a página e veja o dia passar</span></p>
  </div>
</section>`;

  const capitulos = PRODUTOS.map(
    (p, i) => `<section class="capitulo capitulo--${p.chave}" id="${p.chave}" data-capitulo data-hora="${p.hora}" data-rotulo="${i}" data-cor="${p.cor}"${
      p.corMeio ? ` data-cor-meio="${p.corMeio}"` : ""
    } data-tema="${p.tema}" aria-labelledby="titulo-${p.chave}">
  <div class="capitulo__texto">
    ${hora(p.hora, p.momento)}
    <h2 class="titulo-capitulo" id="titulo-${p.chave}">${nome(p.nome)}</h2>
    <p class="capitulo__chamada">${esc(p.chamada)}</p>
    ${tarjas(p.tarjas)}
    <p class="botoes"><a class="pilula" href="/produtos/${p.slug}/">Ver ${p.artigo} ${esc(p.curto)}</a></p>
  </div>
</section>`,
  ).join("\n");

  const corpo = `<div class="dia" data-dia data-tema="dia">
  <div class="dia__palco" aria-hidden="true">
    <div class="lata lata--dia" data-lata data-rotulos="${PRODUTOS.map((p) => p.chave).join(",")}">
      <img class="lata__cartaz" data-cartaz src="${ORIGINAL.cartaz}" width="720" height="1200" alt="" fetchpriority="high" decoding="async">
    </div>
  </div>
  <div class="dia__capitulos">
${abertura}
${capitulos}
  </div>
</div>
<section class="tres" data-tema="gelo" aria-labelledby="titulo-tres">
  <div class="secao__cabeca">
    <h2 class="titulo-secao" id="titulo-tres">As três, lado a lado</h2>
    <p>A mesma lata de 350 ml em três versões. Veja o que muda em calorias, açúcares e cafeína.</p>
  </div>
  <ul class="cartoes" role="list">
${PRODUTOS.map((p) => cartao(p)).join("\n")}
  </ul>
  <p class="secao__acao"><a class="pilula" href="/produtos/#comparar">Comparar as três</a></p>
</section>
<section class="faixa" data-tema="vermelho" aria-labelledby="titulo-faixa">
  <p class="faixa__ano" aria-hidden="true">1942</p>
  <div class="faixa__texto">
    <h2 class="titulo-secao" id="titulo-faixa">No Brasil desde 1942</h2>
    <p>Foi quando a Coca-Cola chegou às lojas do país. Em 2022, a marca comemorou 80 anos por aqui; em 2026, ganhou uma lata para a noite.</p>
    <dl class="faixa__numeros">
${NUMEROS.slice(1, 4).map((n) => `      <div><dt>${n.texto}</dt><dd>${numeroInteiro(n)}</dd></div>`).join("\n")}
    </dl>
    <p class="faixa__nota">Sistema Coca-Cola Brasil, novembro de 2026.</p>
    <p class="botoes"><a class="pilula" href="/historia/">Ver a história</a></p>
  </div>
</section>`;

  return {
    saida: "index.html",
    html: documento(
      {
        id: "inicio",
        caminho: "/",
        titulo: "Coca-Cola Brasil: uma Coca-Cola para cada hora do dia",
        descricao:
          "Coca-Cola Original no almoço, Zero Açúcar no fim de tarde e Zero Cafeína Zero Açúcar à noite: as três latas de 350 ml, numa lata 3D que gira com o dia.",
        imagem: "/img/og/inicio.jpg",
        imagemAlt: "As três latas de Coca-Cola de 350 ml: Original, Zero Açúcar e Zero Cafeína Zero Açúcar.",
        temaTopo: "dia",
        relogio: "12:00",
        abertura: true,
        corpo,
        jsonld: [
          organizacao(ctx.base),
          {
            "@type": "WebSite",
            "@id": `${ctx.base}/#site`,
            name: SITE.nomeConceito,
            url: `${ctx.base}/`,
            inLanguage: "pt-BR",
            about: { "@id": `${ctx.base}/#coca-cola-brasil` },
          },
        ],
      },
      ctx,
    ),
  };
}

// ---------------------------------------------------------------- produtos

function vitrine(ctx) {
  const cabecalhoTabela = PRODUTOS.map(
    (p) => `<th scope="col"><span class="tabela__marca tabela__marca--${p.chave}" aria-hidden="true"></span>${esc(p.curto === "Zero Cafeína" ? "Zero Cafeína Zero Açúcar" : p.curto)}</th>`,
  ).join("");
  const linhas = COMPARACAO.map(
    (l) => `<tr${l.numeros ? ' class="tabela__numeros"' : ""}><th scope="row">${esc(l.nome)}${l.nota ? ` <span>${l.nota}</span>` : ""}</th>${l.valores
      .map((v) => `<td>${esc(v)}</td>`)
      .join("")}</tr>`,
  ).join("\n");

  const corpo = `<section class="vitrine" data-tema="gelo" aria-labelledby="titulo-vitrine">
  <div class="secao__cabeca secao__cabeca--pagina">
    ${migalhas([{ nome: "Início", caminho: "/" }, { nome: "Produtos", caminho: "/produtos/" }])}
    <h1 class="titulo-pagina" id="titulo-vitrine">As três <span class="inteira">Coca-Colas</span> em lata</h1>
    <p class="lead">Original, Zero Açúcar e Zero Cafeína Zero Açúcar: a mesma lata de 350 ml, três horas do dia.</p>
  </div>
  <ul class="cartoes cartoes--grandes" role="list">
${PRODUTOS.map((p) => cartao(p, { nivel: 2, carregar: "eager" })).join("\n")}
  </ul>
</section>
<section class="comparar" id="comparar" data-tema="claro" aria-labelledby="titulo-comparar">
  <div class="secao__cabeca">
    <h2 class="titulo-secao" id="titulo-comparar">Comparar as três</h2>
    <p>Valores da tabela nutricional oficial, na porção de 200 ml. As horas são o roteiro deste site, não uma regra: a marca apresenta a Zero Cafeína para as ocasiões noturnas, mas diz que ela vai bem a qualquer hora.</p>
  </div>
  <div class="tabela-rolagem" role="region" aria-labelledby="titulo-comparar" tabindex="0">
    <table class="tabela">
      <caption class="visualmente-oculto">As três Coca-Colas em lata, lado a lado</caption>
      <thead><tr><td></td>${cabecalhoTabela}</tr></thead>
      <tbody>
${linhas}
      </tbody>
    </table>
  </div>
  ${listaFontes([FONTES.produtos, FONTES.fato, FONTES.eboato, FONTES.zeroCafeina])}
</section>`;

  return {
    saida: "produtos/index.html",
    html: documento(
      {
        id: "produtos",
        caminho: "/produtos/",
        secao: "produtos",
        titulo: "As três Coca-Colas em lata: compare | Coca-Cola Brasil",
        descricao:
          "Compare a Coca-Cola Original, a Zero Açúcar e a Zero Cafeína Zero Açúcar: calorias, açúcares, sódio, cafeína e adoçantes, com os números da tabela oficial.",
        imagem: "/img/og/produtos.jpg",
        imagemAlt: "As três latas de Coca-Cola de 350 ml lado a lado.",
        temaTopo: "gelo",
        corpo,
        jsonld: [
          {
            "@type": "CollectionPage",
            name: "As três Coca-Colas em lata",
            url: `${ctx.base}/produtos/`,
            inLanguage: "pt-BR",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: PRODUTOS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.nome, url: `${ctx.base}/produtos/${p.slug}/` })),
            },
          },
          trilha(ctx.base, [{ nome: "Início", caminho: "/" }, { nome: "Produtos", caminho: "/produtos/" }]),
        ],
      },
      ctx,
    ),
  };
}

function produto(p, ctx) {
  const outras = PRODUTOS.filter((o) => o !== p);
  const caminho = `/produtos/${p.slug}/`;
  const trilhaItens = [{ nome: "Início", caminho: "/" }, { nome: "Produtos", caminho: "/produtos/" }, { nome: p.nome, caminho }];
  const numeros = p.tabela
    .map((n) => `<div class="numero"><dt>${esc(n.nome)}</dt><dd><span class="numero__valor">${n.valor}</span> <span class="numero__unidade">${n.unidade}</span></dd></div>`)
    .join("\n      ");
  const destaques = p.destaques
    .map(
      (d) => `<li class="destaque"><p class="destaque__valor">${esc(d.valor)}</p><p class="destaque__texto">${esc(d.texto)}. <a href="${esc(d.fonte.url)}" rel="noopener">Fonte</a></p></li>`,
    )
    .join("\n    ");

  const corpo = `<section class="produto produto--${p.chave}" data-tema="${p.tema}" aria-labelledby="titulo-produto">
  <div class="produto__texto">
    ${migalhas(trilhaItens)}
    ${hora(p.hora, p.momento)}
    <h1 class="titulo-produto" id="titulo-produto">${nome(p.nome)}</h1>
    <p class="lead">${esc(p.abertura)}</p>
    ${tarjas(p.tarjas)}
    <p class="botoes"><a class="pilula" href="#tabela">Ver a tabela nutricional</a><a class="pilula pilula--contorno" href="/produtos/#comparar">Comparar as três</a></p>
  </div>
  <div class="produto__lata">
    <div class="lata lata--produto" data-lata data-rotulos="${p.chave}" data-arrastar>
      <img class="lata__cartaz" src="${p.cartaz}" width="720" height="1200" alt="Lata de ${esc(p.nome)} de 350 ml, em 3D." fetchpriority="high" decoding="async">
    </div>
    <div class="giro" data-giro hidden>
      <button class="giro__botao" type="button" data-girar="-1" aria-label="Girar a lata para a esquerda">${seta(-1)}</button>
      <span class="giro__dica">Arraste para girar</span>
      <button class="giro__botao" type="button" data-girar="1" aria-label="Girar a lata para a direita">${seta(1)}</button>
    </div>
  </div>
</section>
<section class="destaques" data-tema="${p.tema}" aria-label="Destaques">
  <ul class="destaques__lista" role="list">
    ${destaques}
  </ul>
</section>
<section class="ficha" id="tabela" data-tema="claro" aria-labelledby="titulo-ficha">
  <div class="ficha__grade">
    <div class="ficha__cabeca">
      <h2 class="titulo-secao" id="titulo-ficha">Tabela nutricional</h2>
      <p>Valores da tabela oficial, na porção de 200 ml (um copo).</p>
    </div>
    <dl class="ficha__numeros">
      ${numeros}
    </dl>
    <p class="ficha__lata">${esc(p.naLata)}</p>
    <div class="ficha__bloco">
      <h3 class="subtitulo">Ingredientes</h3>
      <p>${esc(p.ingredientes ?? "A página oficial de produtos ainda não traz a lista de ingredientes desta versão. Confira no rótulo da lata.")}</p>
    </div>
    ${p.aviso ? `<div class="ficha__bloco ficha__aviso"><h3 class="subtitulo">A lupa da frente</h3><p>${esc(p.aviso)}</p></div>` : ""}
    ${listaFontes(p.fontes)}
  </div>
</section>
<section class="outras" data-tema="gelo" aria-labelledby="titulo-outras">
  <div class="secao__cabeca">
    <h2 class="titulo-secao" id="titulo-outras">Outras horas do dia</h2>
  </div>
  <ul class="cartoes cartoes--dois" role="list">
${outras.map((o) => cartao(o)).join("\n")}
  </ul>
</section>`;

  return {
    saida: `produtos/${p.slug}/index.html`,
    html: documento(
      {
        id: `produto-${p.chave}`,
        caminho,
        secao: "produtos",
        titulo: p.titulo,
        descricao: p.descricao,
        imagem: `/img/og/${p.chave}.jpg`,
        imagemAlt: p.foto.alt,
        temaTopo: p.tema,
        relogio: p.hora,
        corpo,
        jsonld: [
          {
            "@type": "Product",
            name: p.nome,
            description: p.abertura,
            image: [ctx.base + p.foto.src, ctx.base + p.cartaz],
            brand: { "@type": "Brand", name: "Coca-Cola" },
            category: "Refrigerante",
            size: "350 ml",
            url: ctx.base + caminho,
          },
          trilha(ctx.base, trilhaItens),
        ],
      },
      ctx,
    ),
  };
}

// ---------------------------------------------------------------- história

function historia(ctx) {
  const ligacoes = (fontes) => fontes.map((f) => `<a href="${esc(f.url)}" rel="noopener">${esc(f.titulo)}</a>`).join(", ");
  const marcos = MARCOS.map(
    (m) => `<li class="marco">
    <p class="marco__ano" aria-hidden="true">${m.ano}</p>
    <div class="marco__texto">
      <h2 class="subtitulo"><span class="visualmente-oculto">${m.ano}: </span>${esc(m.titulo)}</h2>
      <p>${esc(m.texto)}</p>
      <p class="marco__fonte">${m.fontes.length > 1 ? "Fontes" : "Fonte"}: ${ligacoes(m.fontes)}.</p>
    </div>
  </li>`,
  ).join("\n  ");

  const corpo = `<section class="historia-topo" data-tema="vermelho" aria-labelledby="titulo-historia">
  <div class="secao__cabeca secao__cabeca--pagina">
    ${migalhas([{ nome: "Início", caminho: "/" }, { nome: "História", caminho: "/historia/" }])}
    <p class="rotulo">1942 a 2026</p>
    <h1 class="titulo-pagina" id="titulo-historia">A <span class="inteira">Coca-Cola</span> no Brasil</h1>
    <p class="lead">Mais de oito décadas no país, da chegada às lojas em 1942 à lata preta e dourada de 2026. Cada marco traz a sua fonte.</p>
  </div>
</section>
<section class="linha" data-tema="claro" aria-label="Marcos">
  <ol class="marcos" role="list">
  ${marcos}
  </ol>
  <aside class="natal" data-tema="vermelho" aria-labelledby="titulo-natal">
    <p class="rotulo">Todo fim de ano</p>
    <h2 class="subtitulo" id="titulo-natal">${NATAL.titulo}</h2>
    <p>${esc(NATAL.texto)}</p>
    <p class="marco__fonte">Fontes: ${ligacoes(NATAL.fontes)}.</p>
  </aside>
</section>
<section class="numeros" data-tema="noite" aria-labelledby="titulo-numeros">
  <div class="secao__cabeca">
    <h2 class="titulo-secao" id="titulo-numeros">O Sistema <span class="inteira">Coca-Cola</span> Brasil hoje</h2>
    <p>Fabricantes, fábricas e empregos, segundo o comunicado oficial de novembro de 2026.</p>
  </div>
  <dl class="numeros__grade">
${NUMEROS.map((n) => `    <div class="numero"><dt>${n.texto}</dt><dd><span class="numero__valor">${n.valor}</span>${n.unidade ? ` <span class="numero__unidade">${n.unidade}</span>` : ""}</dd></div>`).join("\n")}
  </dl>
  <p class="numeros__fonte">Fonte: <a href="${FONTES.sistema2026.url}" rel="noopener">${FONTES.sistema2026.titulo}</a>. Acesso em ${SITE.acesso}.</p>
</section>`;

  return {
    saida: "historia/index.html",
    html: documento(
      {
        id: "historia",
        caminho: "/historia/",
        secao: "historia",
        titulo: "A história da Coca-Cola no Brasil | Coca-Cola Brasil",
        descricao:
          "Da chegada às lojas em 1942 à Zero Cafeína de 2026: os marcos da Coca-Cola no Brasil, do Instituto Coca-Cola às garrafas retornáveis, com as fontes.",
        imagem: "/img/og/historia.jpg",
        imagemAlt: "O ano de 1942 em letras grandes sobre o vermelho da Coca-Cola.",
        temaTopo: "vermelho",
        corpo,
        jsonld: [
          { "@type": "AboutPage", name: "A Coca-Cola no Brasil", url: `${ctx.base}/historia/`, inLanguage: "pt-BR", about: organizacao(ctx.base) },
          trilha(ctx.base, [{ nome: "Início", caminho: "/" }, { nome: "História", caminho: "/historia/" }]),
        ],
      },
      ctx,
    ),
  };
}

// ---------------------------------------------------------------- 404

function naoEncontrada(ctx) {
  const corpo = `<section class="vazio" data-tema="noite" aria-labelledby="titulo-vazio">
  <div class="vazio__lata" aria-hidden="true"><img src="/img/lata/noite.webp" width="720" height="1200" alt="" decoding="async"></div>
  <div class="vazio__texto">
    <p class="rotulo">Erro 404</p>
    <h1 class="titulo-pagina" id="titulo-vazio">Essa lata está vazia.</h1>
    <p class="lead">A página que você procurou não existe ou mudou de endereço.</p>
    <p class="botoes"><a class="pilula" href="/">Voltar ao início</a><a class="pilula pilula--contorno" href="/produtos/">Ver os produtos</a></p>
  </div>
</section>`;
  return {
    saida: "404.html",
    html: documento(
      {
        id: "erro",
        caminho: "/404.html",
        titulo: "Página não encontrada | Coca-Cola Brasil",
        descricao: "Essa página não existe. Volte ao início ou veja as três Coca-Colas em lata.",
        temaTopo: "noite",
        semCanonico: true,
        corpo,
      },
      ctx,
    ),
  };
}

/** Todas as páginas, na ordem do mapa do site. `indexar` diz o que entra no sitemap. */
export function paginas(ctx) {
  return [
    { ...inicio(ctx), caminho: "/", indexar: true },
    { ...vitrine(ctx), caminho: "/produtos/", indexar: true },
    ...PRODUTOS.map((p) => ({ ...produto(p, ctx), caminho: `/produtos/${p.slug}/`, indexar: true })),
    { ...historia(ctx), caminho: "/historia/", indexar: true },
    { ...naoEncontrada(ctx), caminho: "/404.html", indexar: false },
  ];
}

/** Títulos e descrições para o llms.txt. */
export function resumoParaLlms() {
  return {
    produtos: PRODUTOS.map((p) => ({ nome: p.nome, caminho: `/produtos/${p.slug}/`, descricao: p.descricao })),
  };
}
