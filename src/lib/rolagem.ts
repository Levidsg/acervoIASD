import type Lenis from "lenis";

/** Instância da rolagem suave (Lenis), quando ligada. Sem ela, usa a rolagem nativa. */
let atual: Lenis | null = null;

export function definirRolagem(l: Lenis | null) {
  atual = l;
}

export function rolagem() {
  return atual;
}

/** Rola até um ponto (px) ou elemento; suave quando possível. */
export function rolarAte(alvo: number | HTMLElement, opcoes: { imediato?: boolean; deslocamento?: number } = {}) {
  const { imediato = false, deslocamento = 0 } = opcoes;
  // posição em px calculada aqui (o Lenis somaria scroll-margin e scroll-padding por conta própria)
  const y = (typeof alvo === "number" ? alvo : alvo.getBoundingClientRect().top + window.scrollY) + deslocamento;
  if (atual) {
    atual.scrollTo(Math.max(0, y), { immediate: imediato, force: true, duration: imediato ? undefined : 1.2 });
    return;
  }
  window.scrollTo({ top: y, behavior: imediato ? "auto" : "smooth" });
}

/** Trava a página por trás de um diálogo aberto. */
export function travarRolagem(travar: boolean) {
  if (atual) {
    if (travar) atual.stop();
    else atual.start();
  }
  // html e body: o Safari do iPhone só para a rolagem por toque com os dois travados
  document.documentElement.style.overflow = travar ? "hidden" : "";
  document.body.style.overflow = travar ? "hidden" : "";
}
