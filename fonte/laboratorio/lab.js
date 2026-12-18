import { desenharRotulo, desenharGotas, carregarFontes, NOMES, REPOUSO } from "../js/rotulos.js";
import { criarLata } from "../js/lata3d.js";
import { CARTAZ } from "../js/constantes.js";
import { compartilhar } from "./compartilhar.js";

// Com o painel do navegador oculto o requestAnimationFrame para; no laboratório, troca por timer.
if (document.hidden || new URLSearchParams(location.search).has("timer")) {
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
}

const params = new URLSearchParams(location.search);

async function salvar(arquivo, dataUrl) {
  const dados = await (await fetch(dataUrl)).blob();
  const r = await fetch(`/_lab/salvar?arquivo=${encodeURIComponent(arquivo)}`, { method: "POST", body: dados });
  return `${arquivo}: ${r.status} ${await r.text()}`;
}

// Cartazes: a lata parada em cada rótulo, com fundo transparente, para quando o 3D não roda.
async function cartazes() {
  const largura = Number(params.get("largura") ?? CARTAZ.largura);
  const altura = Number(params.get("altura") ?? CARTAZ.altura);
  const zoom = Number(params.get("zoom") ?? CARTAZ.zoom);
  const relatorio = [];
  for (const nome of NOMES) {
    const caixa = document.createElement("div");
    caixa.style.cssText = `position:fixed;left:0;top:0;width:${largura / 2}px;height:${altura / 2}px;opacity:0.01;pointer-events:none`;
    document.body.append(caixa);
    const lata = await criarLata(caixa, { rotulos: [nome], movimento: false, angulo: REPOUSO[nome] });
    const url = lata.foto({ largura, altura, zoom, angulo: REPOUSO[nome] });
    relatorio.push(await salvar(`img/lata/${nome}.webp`, url));
    if (params.has("png")) relatorio.push(await salvar(`img/lata/${nome}.png`, lata.foto({ largura, altura, zoom, angulo: REPOUSO[nome], tipo: "image/png" })));
    lata.destruir();
    caixa.remove();
  }
  document.body.dataset.relatorio = relatorio.join(" | ");
  document.body.dataset.pronto = "1";
}

async function uma(nome) {
  document.querySelector("main").innerHTML = `<div id="grande" style="position:relative;height:96vh;background:${
    nome === "noite" ? "#1D1A14" : nome === "zero" ? "#9E0B12" : "#E61D2B"
  }"></div>`;
  const lata = await criarLata(document.querySelector("#grande"), { rotulos: [nome], enquadrar: Number(params.get("zoom") ?? 1) });
  lata.definir({ angulo: Number(params.get("angulo") ?? REPOUSO[nome]), imediato: true });
  window.__lata = lata;
  document.body.dataset.pronto = "1";
}

async function iniciar() {
  if (params.has("cartazes")) return cartazes();
  if (params.has("og")) {
    const { relatorio, telas } = await compartilhar(salvar);
    document.querySelector("main").replaceChildren(...telas);
    document.body.dataset.relatorio = relatorio.join(" | ");
    document.body.dataset.pronto = "1";
    return;
  }
  const so = params.get("uma");
  if (so) return uma(so);
  await carregarFontes();
  const alvo = document.querySelector("#rotulos");
  for (const nome of NOMES) {
    const { cor, metal } = desenharRotulo(nome, 2048);
    const fig = document.createElement("figure");
    fig.append(cor);
    if (metal) {
      metal.style.width = "40%";
      fig.append(metal);
    }
    const cap = document.createElement("figcaption");
    cap.textContent = nome;
    fig.append(cap);
    alvo.append(fig);
  }
  const g = desenharGotas(1024);
  g.style.width = "60%";
  alvo.append(g);

  const latas = await Promise.all([
    criarLata(document.querySelector("#lata-a"), { rotulos: ["original", "zero", "noite"] }),
    criarLata(document.querySelector("#lata-b"), { rotulos: ["zero"], arrastar: true }),
    criarLata(document.querySelector("#lata-c"), { rotulos: ["noite"], arrastar: true }),
  ]);
  window.__latas = latas;
  const r = document.querySelector("#r");
  const ang = document.querySelector("#g");
  const atualizar = () => {
    document.querySelector("#rv").value = r.value;
    document.querySelector("#gv").value = ang.value;
    latas[0]?.definir({ rotulo: Number(r.value), angulo: Number(ang.value) });
    latas[1]?.definir({ angulo: Number(ang.value) });
    latas[2]?.definir({ angulo: Number(ang.value) });
  };
  r.addEventListener("input", atualizar);
  ang.addEventListener("input", atualizar);
  document.body.dataset.pronto = "1";
}

iniciar();
