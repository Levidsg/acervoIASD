"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Índice de anos que gruda embaixo do topo. Marca o ano que está na tela e
 * mantém esse ano à vista quando a lista é maior que a largura.
 */
export function IndiceAnos({ anos }: { anos: number[] }) {
  const [atual, setAtual] = useState<number | null>(anos[0] ?? null);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const secoes = anos.map((a) => document.getElementById(`ano-${a}`)).filter((s): s is HTMLElement => !!s);
    const obs = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visivel) setAtual(Number(visivel.target.id.slice(4)));
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    secoes.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [anos]);

  useEffect(() => {
    const el = lista.current?.querySelector<HTMLElement>('[aria-current="true"]');
    const ul = lista.current;
    if (el && ul) ul.scrollTo({ left: el.offsetLeft - ul.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [atual]);

  return (
    <nav aria-label="Ir para o ano" className="sticky top-[72px] z-30 border-y border-[var(--linha)] bg-[rgba(26,22,18,0.82)] backdrop-blur-md">
      <ul ref={lista} className="flex gap-1 overflow-x-auto px-3 [scrollbar-width:none] sm:px-9 lg:px-[calc(clamp(3rem,7vw,8rem)-0.75rem)]">
        {anos.map((a) => (
          <li key={a}>
            <a
              href={`#ano-${a}`}
              aria-current={a === atual ? "true" : undefined}
              className={`relative inline-flex min-h-[48px] items-center px-3 font-ui text-[0.92rem] font-medium tabular-nums transition-colors duration-200 hover:text-tinta-ferro ${
                a === atual ? "text-tinta-ferro" : "text-tinta-desbotada"
              }`}
            >
              {a}
              <span aria-hidden="true" className={`absolute inset-x-3 bottom-0 h-[2px] origin-left bg-lacre transition-transform duration-300 ${a === atual ? "scale-x-100" : "scale-x-0"}`} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
