// Abertura da home: o logo se escreve devagar sobre o vermelho, com uma luz quente no meio, e
// desliza até o lugar dele no topo enquanto o vermelho some, revelando a página ao meio-dia.
// Dura 2,85 s.
//
// Roda como script comum no <head>, antes da primeira pintura, para a home não piscar antes da
// capa. A coreografia está no CSS (.abrir e @keyframes abrir-*); aqui só se decide se ela toca,
// se mede para onde o logo vai e se limpa tudo no fim. O relógio conta a partir do começo real
// da animação (a primeira pintura pode atrasar, por exemplo esperando a fonte).
//
// Não toca: com movimento reduzido, quando o endereço aponta para uma parte da página (#...) ou
// depois da primeira vez na sessão. ?abertura=1 força, para testar. Qualquer toque, tecla ou
// rolagem pula. Sem JavaScript a capa nunca aparece: ela tem o atributo hidden e só se mostra com
// a classe "abrindo".
(() => {
  const raiz = document.documentElement;
  const forcar = new URLSearchParams(location.search).get("abertura") === "1";
  if (!forcar) {
    if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("abertura-vista")) return;
      sessionStorage.setItem("abertura-vista", "1");
    } catch {
      return;
    }
  }

  const DURACAO = 2850; // o vermelho termina de sumir aos 2.800 ms
  const MIRA = 1900; // mede o logo do topo um pouco antes de o logo da capa ir até ele (2.100 ms)
  const TETO = 7000; // se a animação nem começar (CSS fora do ar, aba em segundo plano), sai
  const EVENTOS = ["pointerdown", "keydown", "wheel", "touchstart"];
  let acabou = false;
  let comecou = false;
  raiz.classList.add("abrindo");

  function fim() {
    if (acabou) return;
    acabou = true;
    for (const ev of EVENTOS) removeEventListener(ev, pular, true);
    document.removeEventListener("animationstart", aoComecar, true);
    raiz.classList.remove("abrindo", "abrir--pular");
    document.querySelector("[data-abrir]")?.remove();
  }

  function pular() {
    if (acabou || raiz.classList.contains("abrir--pular")) return;
    raiz.classList.add("abrir--pular");
    setTimeout(fim, 260);
  }

  function aoComecar(evento) {
    if (comecou || evento.animationName !== "abrir-luz") return;
    comecou = true;
    setTimeout(fim, DURACAO);
    setTimeout(mirar, MIRA);
  }

  /** Diz ao CSS quanto o logo da capa anda e encolhe para cair em cima do logo do topo. */
  function mirar() {
    const marca = document.querySelector("[data-abrir-marca]");
    const alvo = document.querySelector(".topo__marca svg");
    if (acabou || !marca || !alvo) return;
    const de = marca.getBoundingClientRect();
    const para = alvo.getBoundingClientRect();
    if (!de.width || !para.width) return;
    const px = (v) => `${v.toFixed(1)}px`;
    marca.style.setProperty("--ir-x", px(para.left + para.width / 2 - (de.left + de.width / 2)));
    marca.style.setProperty("--ir-y", px(para.top + para.height / 2 - (de.top + de.height / 2)));
    marca.style.setProperty("--ir-escala", (para.width / de.width).toFixed(4));
  }

  for (const ev of EVENTOS) addEventListener(ev, pular, { capture: true, passive: true });
  document.addEventListener("animationstart", aoComecar, true);
  setTimeout(fim, TETO);
})();
