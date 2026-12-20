"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Imagem } from "@/components/site/Imagem";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Faixa de foto em toda a largura entre um acontecimento e outro. As pontas se
 * dissolvem no fundo e a foto anda um pouco mais devagar que a página.
 */
export function FaixaImagem({ src, sepia }: { src: string; sepia: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          foto.current,
          { yPercent: -7 },
          { yPercent: 7, ease: "none", scrollTrigger: { trigger: caixa.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: caixa },
  );

  return (
    <div ref={caixa} aria-hidden="true" className="so-tema relative isolate mt-24 h-[62svh] overflow-hidden" style={{ "--sepia": sepia } as React.CSSProperties}>
      <div ref={foto} className="absolute -inset-y-[9%] inset-x-0 -z-10">
        <Imagem src={src} alt="" fill sizes="100vw" className="foto-fundo object-cover !brightness-75" />
      </div>
      <div className="absolute inset-x-0 top-0 h-1/3 bg-[linear-gradient(var(--fundo),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(transparent,var(--fundo))]" />
    </div>
  );
}
