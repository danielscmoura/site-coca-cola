// Monta o site em site/:
//   1. empacota o JavaScript com esbuild (Three.js entra só com o que é usado, num pedaço à parte);
//   2. gera as páginas a partir de fonte/paginas e fonte/conteudo, com ?v=<hash> no CSS e no JS;
//   3. escreve robots.txt, sitemap.xml e llms.txt com o endereço base.
// uso: node ferramentas/build.mjs [--base https://endereco-do-site]
// O endereço base vai nos links canônicos, no Open Graph e no sitemap. O padrão termina em
// .example (domínio reservado para exemplos) para deixar claro que precisa ser trocado antes de
// publicar em qualquer lugar.
// O esbuild vem, nesta ordem: do caminho em ESBUILD_PATH (o lib/main.js do pacote), do
// node_modules do projeto (`npm install`) ou da pasta de ferramentas de outro projeto da máquina
// em que o site foi feito, se ela existir.
import path from "node:path";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const iBase = args.indexOf("--base");
const base = (iBase >= 0 ? args[iBase + 1] : process.env.SITE_BASE ?? "https://cocacola-brasil.example").replace(/\/+$/, "");

async function carregarEsbuild() {
  if (process.env.ESBUILD_PATH) return import(pathToFileURL(process.env.ESBUILD_PATH).href);
  try {
    return await import("esbuild");
  } catch {
    const local = "G:/Archeium/site/.tooling/node_modules/esbuild/lib/main.js";
    if (existsSync(local)) return import(pathToFileURL(local).href);
    console.error("esbuild não encontrado: rode `npm install` ou defina ESBUILD_PATH.");
    process.exit(1);
  }
}
const esbuild = await carregarEsbuild();

// ---------------------------------------------------------------- 1. JavaScript

const comum = {
  absWorkingDir: raiz,
  bundle: true,
  format: "esm",
  target: ["es2020"],
  alias: { three: "./fonte/vendor/three/three.module.js" },
  legalComments: "eof",
  logLevel: "warning",
};

await fs.rm(path.join(raiz, "site", "js"), { recursive: true, force: true });
await esbuild.build({
  ...comum,
  entryPoints: { app: "fonte/js/app.js" },
  splitting: true,
  minify: true,
  outdir: "site/js",
  chunkNames: "partes/[name]-[hash]",
});

// a abertura da home roda antes da primeira pintura: script comum (não módulo) e sem dependências
await esbuild.build({
  ...comum,
  format: "iife",
  entryPoints: { abrir: "fonte/js/abrir.js" },
  minify: true,
  outdir: "site/js",
});

await esbuild.build({
  ...comum,
  entryPoints: { lab: "fonte/laboratorio/lab.js" },
  outdir: "fonte/laboratorio/dist",
});

// ---------------------------------------------------------------- 2. páginas

async function hash(arquivo) {
  const dados = await fs.readFile(path.join(raiz, "site", arquivo));
  return crypto.createHash("sha256").update(dados).digest("hex").slice(0, 10);
}
const versoes = { css: await hash("css/site.css"), js: await hash("js/app.js"), abrir: await hash("js/abrir.js") };

const modulo = (rel) => pathToFileURL(path.join(raiz, rel)).href;
const { paginas, resumoParaLlms } = await import(modulo("fonte/paginas/paginas.mjs"));
const { SITE } = await import(modulo("fonte/conteudo/site.mjs"));

const lista = paginas({ base, versoes });
for (const pg of lista) {
  const destino = path.join(raiz, "site", pg.saida);
  await fs.mkdir(path.dirname(destino), { recursive: true });
  await fs.writeFile(destino, pg.html);
}

// ---------------------------------------------------------------- 3. arquivos para buscadores

// lastmod honesto: a data da última mudança de conteúdo (textos, dados e modelos das páginas).
async function ultimaMudanca(pastas) {
  let maior = 0;
  for (const pasta of pastas) {
    for (const f of await fs.readdir(path.join(raiz, pasta))) {
      const st = await fs.stat(path.join(raiz, pasta, f));
      if (st.isFile()) maior = Math.max(maior, st.mtimeMs);
    }
  }
  return new Date(maior).toISOString().slice(0, 10);
}
const lastmod = await ultimaMudanca(["fonte/conteudo", "fonte/paginas"]);

const urls = lista
  .filter((pg) => pg.indexar)
  .map((pg) => `  <url>\n    <loc>${base}${pg.caminho}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join("\n");
await fs.writeFile(
  path.join(raiz, "site", "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);

await fs.writeFile(
  path.join(raiz, "site", "robots.txt"),
  `# Coca-Cola Brasil (conceito independente, sem vínculo com a The Coca-Cola Company).
# As páginas levam "noindex" enquanto o site for um conceito. O rastreio fica liberado para que
# os buscadores leiam esse noindex (um Disallow esconderia a regra e não tiraria nada do índice).
User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`,
);

const { produtos } = resumoParaLlms();
await fs.writeFile(
  path.join(raiz, "site", "llms.txt"),
  `# ${SITE.nomeConceito}

> Conceito de site, sem vínculo com a The Coca-Cola Company, que apresenta as três Coca-Colas em lata de 350 ml vendidas no Brasil (Original, Zero Açúcar e Zero Cafeína Zero Açúcar) e a história da marca no país. Os números vêm das páginas oficiais da marca, da ANVISA e da imprensa, com a fonte em cada página (acesso em ${SITE.acesso}).

As tabelas nutricionais oficiais usam a porção de 200 ml. Para informações oficiais, use ${SITE.oficial}.

## Páginas

- [Início](${base}/): as três latas apresentadas como um dia, do almoço à noite.
- [Produtos e comparação](${base}/produtos/): as três lado a lado, com calorias, açúcares, sódio, cafeína e adoçantes.
${produtos.map((p) => `- [${p.nome}](${base}${p.caminho}): ${p.descricao}`).join("\n")}
- [História](${base}/historia/): marcos da Coca-Cola no Brasil de 1942 a 2026, com fontes.

## Fontes oficiais

- [Coca-Cola Brasil](${SITE.oficial}): site oficial da marca no Brasil.
- [Produtos Coca-Cola](https://www.coca-cola.com/br/pt/brands/coca-cola/produtos): tabelas nutricionais e ingredientes oficiais.
`,
);

// ---------------------------------------------------------------- relatório

const js = await fs.readdir(path.join(raiz, "site", "js"), { recursive: true });
const tamanhos = [];
for (const f of js) {
  const p = path.join(raiz, "site", "js", f);
  const st = await fs.stat(p);
  if (st.isFile()) tamanhos.push(`${f}: ${(st.size / 1024).toFixed(1)} KB`);
}
console.log(tamanhos.join("\n"));
console.log(`base: ${base}; versões: ${JSON.stringify(versoes)}; páginas: ${lista.length}; lastmod: ${lastmod}`);
