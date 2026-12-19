"use client";
import { useEffect, useRef, useState } from "react";

/** Linha vertical "desenhada a pena" conforme a rolagem (stroke-dashoffset). */
export function LinhaPena() {
  const ref = useRef<SVGSVGElement>(null);
  const [progresso, setProgresso] = useState(1);

  useEffect(() => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduzido.matches) return;
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const el = ref.current?.parentElement;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const alvo = window.innerHeight * 0.75 - r.top;
      setProgresso(Math.max(0, Math.min(1, alvo / Math.max(r.height, 1))));
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      focusable="false"
      className="linha-pena pointer-events-none absolute top-0 bottom-0 left-[18px] h-full w-[8px] -translate-x-1/2 md:left-1/2"
      viewBox="0 0 8 1000"
      preserveAspectRatio="none"
    >
      <path d="M4 0 V1000" stroke="var(--sepia-cafe)" strokeOpacity="0.18" strokeWidth="3" vectorEffect="non-scaling-stroke" fill="none" />
      <path
        d="M4 0 C3.4 120 4.6 240 4 360 S3.5 620 4 760 S4.4 900 4 1000"
        stroke="var(--sepia-cafe)"
        strokeWidth="3.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        fill="none"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - progresso}
      />
    </svg>
  );
}
