// Gera fonte/js/marca.js e site/img/marca.svg a partir do SVG baixado do Wikimedia Commons,
// sem copiar o desenho à mão.
// uso: node ferramentas/gerar-marca.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = await fs.readFile(path.join(raiz, "fonte", "download-logo", "Coca-Cola_logo.svg"), "utf8");

const viewBox = svg.match(/viewBox="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
const caminhos = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
if (caminhos.length !== 1) throw new Error(`esperava 1 path, achei ${caminhos.length}`);
const d = caminhos[0];
if (/[^MmLlHhVvCcSsQqTtAaZz0-9.,\s-]/.test(d)) throw new Error("caracteres inesperados no path");

const [, , w, h] = viewBox;
await fs.writeFile(
  path.join(raiz, "fonte", "js", "marca.js"),
  `// Logo Coca-Cola (marca de 1946), do arquivo Coca-Cola_logo.svg do Wikimedia Commons.
// Domínio público por direito autoral, mas é marca registrada da The Coca-Cola Company.
// Gerado por ferramentas/gerar-marca.mjs — não editar à mão.
export const LOGO = {
  w: ${w},
  h: ${h},
  d: ${JSON.stringify(d)},
};
`,
);

await fs.writeFile(
  path.join(raiz, "site", "img", "marca.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg"><symbol id="logo" viewBox="0 0 ${w} ${h}"><path d="${d}"/></symbol></svg>\n`,
);

console.log(`marca.js e marca.svg gerados (${d.length} caracteres de path, viewBox ${w}×${h})`);
