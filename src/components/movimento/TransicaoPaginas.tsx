"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { rolagem, rolarAte } from "@/lib/rolagem";

const SAIDA = 0.32;

/**
 * Saída gradual: ao clicar num link interno, o conteúdo atual se apaga devagar
 * e só então a página nova entra (a entrada fica no template do site).
 * O cabeçalho não pisca: só o <main> muda de opacidade.
 */
export function TransicaoPaginas() {
  const router = useRouter();
  const caminho = usePathname();

  const saindo = useRef(false);
  const reserva = useRef(0);

  // página nova chegou: libera a próxima saída (a entrada fica no template)
  useEffect(() => {
    saindo.current = false;
    window.clearTimeout(reserva.current);
  }, [caminho]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function clique(e: MouseEvent) {
      if (saindo.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.semTransicao !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname.startsWith("/admin") || /\.\w{2,4}$/.test(url.pathname)) return;
      // mesma página, só muda a âncora: rola suave até ela, respeitando o scroll-margin do alvo
      if (url.pathname === location.pathname && url.search === location.search) {
        const alvo = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
        if (!alvo || !rolagem()) return;
        e.preventDefault();
        e.stopPropagation();
        const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
        rolarAte(alvo, { deslocamento: -margem });
        history.replaceState(history.state, "", url.hash);
        return;
      }
      const palco = document.getElementById("palco");
      if (!palco) return;

      e.preventDefault();
      e.stopPropagation();
      saindo.current = true;
      const destino = url.pathname + url.search + url.hash;
      gsap.to(palco, {
        opacity: 0,
        duration: SAIDA,
        ease: "power1.in",
        onComplete: () => {
          router.push(destino);
          // se a página demorar muito, não deixa a tela vazia
          reserva.current = window.setTimeout(() => {
            gsap.to(palco, { opacity: 1, duration: 0.3 });
            saindo.current = false;
          }, 2500);
        },
      });
    }

    window.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("click", clique, true);
      window.clearTimeout(reserva.current);
    };
  }, [router]);

  return null;
}
