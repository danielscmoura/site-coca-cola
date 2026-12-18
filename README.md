# Coca-Cola Brasil — conceito de site

Conceito independente, **sem vínculo com a The Coca-Cola Company**. Apresenta as três Coca-Colas em
lata de 350 ml vendidas no Brasil e a história da marca no país, como um dia que passa: a Original
no almoço (12:30), a Zero Açúcar no fim de tarde (17:30) e a Zero Cafeína Zero Açúcar à noite
(22:00).

Regras que valem para qualquer mudança:

- Todas as páginas levam `noindex` (meta e `X-Robots-Tag` em `site/_headers`). O rodapé traz o
  aviso de conceito. Os dois ficam enquanto o site for um conceito.
- Não publicar como se fosse o site oficial.
- Fatos só de `docs/FATOS.md`, cada um com a sua fonte. Nada da seção "Não confirmado".
- Texto em português do Brasil.

## Sobre este repositório

Projeto de portfólio, feito para mostrar direção visual e código. Coca-Cola, o logo Coca-Cola e o
desenho das latas são marcas registradas da The Coca-Cola Company e não estão liberados para uso por
este repositório. O Three.js segue a licença MIT
(`fonte/vendor/three/LICENSE`).

O site não deve ser publicado como se fosse o oficial: mantenha o `noindex` e o aviso de conceito
em qualquer cópia.

## Pastas

| Pasta | O que tem |
|---|---|
| `site/` | O site pronto (HTML, CSS, JS, imagens, `_headers`, `robots.txt`, `sitemap.xml`, `llms.txt`). É a única pasta que vai para a hospedagem. |
| `fonte/conteudo/` | Textos e números: `site.mjs` (nome, canais, fontes), `produtos.mjs`, `historia.mjs`. |
| `fonte/paginas/` | O gerador das páginas: `base.mjs` (cabeçalho, rodapé, SEO) e `paginas.mjs` (cada página). |
| `fonte/js/` | O script do site (`app.js`), a abertura da home (`abrir.js`), a lata 3D (`lata3d.js`), os rótulos em vetor (`rotulos.js`), o logo (`marca.js`, gerado) e `constantes.js`. |
| `fonte/laboratorio/` | Página de testes das latas, que também gera as imagens (ver abaixo). Não vai para o site. |
| `fonte/fotos/` | As três fotos originais das latas. |
| `fonte/vendor/three/` | Three.js r186 (licença MIT em `LICENSE`). |
| `fonte/download-logo/` | `Coca-Cola_logo.svg` do Wikimedia Commons. |
| `ferramentas/` | `build.mjs`, `servidor.mjs` (servidor local) e `gerar-marca.mjs`. |
| `docs/` | `DIRECAO.md` (cores, letras, layout) e `FATOS.md` (fatos com fonte e data de acesso). |

## Montar e ver

Precisa de Node 18 ou mais novo. A pasta `site/` já vem montada no repositório; o build só é
preciso para mudar alguma coisa, e ele usa o esbuild (`npm install` instala). Para usar um esbuild
de outro lugar, aponte a variável `ESBUILD_PATH` para o `lib/main.js` do pacote.

```powershell
npm install
```

```powershell
node ferramentas/build.mjs
```

```powershell
node ferramentas/servidor.mjs 4210
```

Abra `http://localhost:4210/`. O build gera as páginas, empacota o JS (o Three.js vai num arquivo
à parte, carregado só quando há WebGL) e põe `?v=hash` no CSS e no JS.

O endereço do site vai nos links canônicos, no Open Graph, no `sitemap.xml` e no `llms.txt`. O
padrão é `https://cocacola-brasil.example`. Para outro endereço:

```powershell
node ferramentas/build.mjs --base https://endereco-do-site
```

Mudou o logo em `fonte/download-logo/`? Rode `node ferramentas/gerar-marca.mjs`, que refaz
`fonte/js/marca.js` e `site/img/marca.svg`. Não edite esses dois à mão.

## Abertura da home

Na primeira visita da sessão, a home abre com o logo se escrevendo devagar sobre o vermelho,
com uma luz quente no meio: o contorno das letras se desenha da esquerda para a direita, a tinta
enche as letras e, pronto, o logo desliza até o lugar dele no topo enquanto o vermelho some e
revela a página às 12:00. Dura 2,85 s. Qualquer toque, tecla ou rolagem pula.

- `fonte/js/abrir.js` decide se a abertura toca e mede para onde o logo vai (o logo do topo). É um
  script comum no `<head>`, para a home não piscar antes da capa. A coreografia fica no CSS
  (`.abrir` e `@keyframes abrir-*` em `site/css/site.css`). O logo do topo fica escondido até o
  logo da capa pousar em cima dele, para nunca aparecerem os dois.
- A capa sai de `capaAbertura()`, no `base.mjs`, a partir do mesmo caminho do logo (`marca.js`).
  `tracosDoLogo()` divide esse caminho nos contornos que o formam e faz cada um começar pela ponta
  esquerda, para ele crescer pelas duas bordas ao mesmo tempo; a classe `abrir__traco--0` a `--9`
  diz quando cada um começa. O miolo branco é o caminho inteiro, revelado por uma máscara.
- Não toca com movimento reduzido, quando o endereço aponta para uma parte da página
  (`/#zero`) nem na segunda vez na mesma sessão. Sem JavaScript, a capa nunca aparece.
- Para ver de novo: `http://localhost:4210/?abertura=1`.

## Laboratório das latas

Com o servidor local rodando:

| Endereço | Faz |
|---|---|
| `/_lab/` | Os três rótulos planos e três latas 3D, com controles de rótulo e ângulo. |
| `/_lab/?uma=noite` | Uma lata grande (`original`, `zero` ou `noite`); aceita `&angulo=` e `&zoom=`. |
| `/_lab/?cartazes=1` | Refaz as imagens de reserva `site/img/lata/*.webp` (720×1200, fundo transparente). |
| `/_lab/?og=1` | Refaz as imagens de compartilhamento `site/img/og/*.jpg` (1200×630) e `site/img/icone-180.png`. |

Depois de mudar um rótulo em `rotulos.js`, rode `?cartazes=1` e em seguida `?og=1`, que usa as
imagens novas. As imagens de reserva aparecem antes de o 3D carregar e no lugar dele quando o
aparelho não tem WebGL; a lata 3D usa a mesma moldura (`CARTAZ` em `constantes.js`), então a troca
não dá pulo.

## SEO

- Título e descrição únicos por página, canonical, Open Graph com imagem própria, `lang="pt-BR"`,
  um `h1` por página.
- JSON-LD: Organization e WebSite na home; Product nas páginas de produto; CollectionPage e
  ItemList em Produtos; AboutPage na história; BreadcrumbList nas internas.
- `robots.txt` libera o rastreio (para os buscadores lerem o `noindex`), `sitemap.xml` com as seis
  páginas e `llms.txt` com o resumo e as fontes oficiais.
- A auditoria da skill de SEO (`audit.mjs site --base ...`) passa em tudo, menos em dois itens que
  são o `noindex` proposital: "sitemap com URLs noindex" e "X-Robots-Tag noindex em todo o site".

## Limites conhecidos

- A foto da Zero Açúcar tem só 200×200 px. No cartão ela aparece reduzida para ficar do tamanho das
  outras latas, mas uma foto maior melhoraria a nitidez.
- A fonte Archivo vem do Google Fonts. Hospedar os arquivos no próprio site tiraria a dependência
  externa e o pequeno salto de layout quando a fonte chega.
- Sem JavaScript, os textos e as cores de cada hora aparecem, mas a lata fica como a imagem da
  Original em todos os capítulos da home.
- No celular não há botão de menu: os dois links (Produtos e História) cabem no cabeçalho.
- O modo de movimento reduzido (sem abertura, lata parada) foi conferido lendo o código; o
  navegador de testes não simula essa preferência.
