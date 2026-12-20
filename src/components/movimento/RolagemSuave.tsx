"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { definirRolagem, rolagem } from "@/lib/rolagem";

gsap.registerPlugin(ScrollTrigger);

/**
 * Rolagem suave do site público (Lenis), presa ao relógio do GSAP para que
 * a linha do tempo (ScrollTrigger) ande junto, sem tranco.
 * Desligada para quem pede menos movimento.
 */
export function RolagemSuave() {
  const caminho = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      stopInertiaOnNavigate: true,
    });
    definirRolagem(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tique = (tempo: number) => lenis.raf(tempo * 1000);
    gsap.ticker.add(tique);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tique);
      lenis.destroy();
      definirRolagem(null);
    };
  }, []);

  // Página nova: a altura mudou, e a rolagem nativa do Next já foi para o lugar certo.
  useEffect(() => {
    const l = rolagem();
    if (!l) return;
    const id = requestAnimationFrame(() => l.resize());
    return () => cancelAnimationFrame(id);
  }, [caminho]);

  return null;
}
