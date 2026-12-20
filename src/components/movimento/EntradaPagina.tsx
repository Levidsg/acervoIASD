"use client";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

let primeiraCarga = true;

/** A página nova surge da transparência. Na primeira carga não espera nada: já vem pintada pelo servidor. */
export function EntradaPagina({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (primeiraCarga) {
      primeiraCarga = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.out", clearProps: "opacity" });
    return () => {
      anim.kill();
    };
  }, []);

  return (
    <div id="palco" ref={ref}>
      {children}
    </div>
  );
}
