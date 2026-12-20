"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Props {
  children: ReactNode;
  como?: ElementType;
  className?: string;
  /** Classes do bloco de dentro (é ele que recebe os filhos; use para grades). */
  classeInterna?: string;
  id?: string;
  style?: React.CSSProperties;
  /** Também se apaga ao sair por cima (padrão: sim). */
  saida?: boolean;
  [chave: `aria-${string}`]: string | undefined;
}

/**
 * Bloco que aparece aos poucos ao entrar por baixo e se apaga ao sair por cima,
 * com a opacidade presa à rolagem (vai e volta junto com o dedo).
 */
export function Esmaecer({ children, como: Como = "div", className = "", classeInterna = "", saida = true, ...resto }: Props) {
  const fora = useRef<HTMLElement>(null);
  const dentro = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          dentro.current,
          { opacity: 0 },
          { opacity: 1, ease: "none", scrollTrigger: { trigger: fora.current, start: "top 95%", end: "top 55%", scrub: true } },
        );
        if (saida) {
          gsap.to(fora.current, {
            opacity: 0.12,
            ease: "none",
            scrollTrigger: { trigger: fora.current, start: "bottom 30%", end: "bottom top", scrub: true },
          });
        }
      });
    },
    { scope: fora },
  );

  return (
    <Como ref={fora} className={className} {...resto}>
      <div ref={dentro} className={classeInterna}>
        {children}
      </div>
    </Como>
  );
}
