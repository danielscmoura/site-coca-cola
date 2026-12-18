// Servidor local sem dependências: serve a pasta site/ com os mesmos cabeçalhos do site/_headers
// (menos HSTS e upgrade-insecure-requests, que quebram o http do localhost).
// /_lab/ aponta para fonte/laboratorio (páginas de teste que não vão para o site).
// uso: node ferramentas/servidor.mjs [porta]
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = path.join(raiz, "site");
const lab = path.join(raiz, "fonte", "laboratorio");
const porta = Number(process.argv[2] ?? process.env.PORT ?? 4210);

const tipos = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

async function cabecalhos() {
  let texto = "";
  try {
    texto = await fs.readFile(path.join(site, "_headers"), "utf8");
  } catch {
    return {};
  }
  const saida = {};
  let global = false;
  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim() || linha.trim().startsWith("#")) continue;
    if (!/^\s/.test(linha)) {
      global = linha.trim() === "/*";
      continue;
    }
    if (!global) continue;
    const i = linha.indexOf(":");
    saida[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  }
  delete saida["Strict-Transport-Security"];
  if (saida["Content-Security-Policy"]) {
    saida["Content-Security-Policy"] = saida["Content-Security-Policy"].replace(/;\s*upgrade-insecure-requests/, "");
  }
  return saida;
}

function resolver(pathname) {
  if (pathname.startsWith("/_lab/")) return { base: lab, rel: pathname.slice("/_lab".length) };
  return { base: site, rel: pathname };
}

// Só para o laboratório: recebe uma imagem gerada no navegador (cartaz da lata, ícone, imagem de
// compartilhamento) e grava em site/img/. Aceita só pedidos da própria página local e nomes simples.
async function salvar(req, res) {
  const origem = req.headers.origin ?? "";
  if (origem !== `http://localhost:${porta}` && origem !== `http://127.0.0.1:${porta}`) {
    res.writeHead(403, { "Content-Type": tipos[".txt"] }).end("origem recusada");
    return;
  }
  const destino = new URL(req.url, "http://localhost").searchParams.get("arquivo") ?? "";
  if (!/^img\/[a-z0-9-]+(\/[a-z0-9-]+)*\.(webp|png|jpg)$/.test(destino)) {
    res.writeHead(400, { "Content-Type": tipos[".txt"] }).end("nome inválido");
    return;
  }
  const partes = [];
  let total = 0;
  for await (const parte of req) {
    total += parte.length;
    if (total > 8 * 1024 * 1024) {
      res.writeHead(413, { "Content-Type": tipos[".txt"] }).end("grande demais");
      return;
    }
    partes.push(parte);
  }
  const alvo = path.resolve(site, destino);
  if (!alvo.startsWith(path.join(site, "img") + path.sep)) {
    res.writeHead(400, { "Content-Type": tipos[".txt"] }).end("fora de site/img");
    return;
  }
  await fs.mkdir(path.dirname(alvo), { recursive: true });
  await fs.writeFile(alvo, Buffer.concat(partes));
  res.writeHead(200, { "Content-Type": tipos[".txt"] }).end(`salvo ${destino} (${total} bytes)`);
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "POST" && url.pathname === "/_lab/salvar") return salvar(req, res);
    const h = await cabecalhos();
    // O laboratório usa estilos na própria página; a política de conteúdo do site ficaria no caminho.
    if (url.pathname.startsWith("/_lab/")) delete h["Content-Security-Policy"];
    let { base, rel } = resolver(decodeURIComponent(url.pathname));
    if (rel.endsWith("/")) rel += "index.html";
    let arquivo = path.resolve(base, "." + rel);
    if (!arquivo.startsWith(base + path.sep) || /[\\/]\./.test(arquivo.slice(base.length))) {
      res.writeHead(404, { ...h, "Content-Type": tipos[".txt"] }).end("Não encontrado");
      return;
    }
    try {
      const st = await fs.stat(arquivo);
      if (st.isDirectory()) arquivo = path.join(arquivo, "index.html");
      const corpo = await fs.readFile(arquivo);
      res.writeHead(200, { ...h, "Content-Type": tipos[path.extname(arquivo)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(corpo);
    } catch {
      try {
        const corpo = await fs.readFile(path.join(site, "404.html"));
        res.writeHead(404, { ...h, "Content-Type": tipos[".html"] }).end(corpo);
      } catch {
        res.writeHead(404, { ...h, "Content-Type": tipos[".txt"] }).end("Não encontrado");
      }
    }
  })
  .listen(porta, "127.0.0.1", () => console.log(`Coca-Cola Brasil (conceito) em http://localhost:${porta}`));
