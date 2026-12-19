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
    <nav aria-label="Ir para o ano" className="fundo-noite sticky top-[68px] z-30 border-y border-sepia-cafe/25">
      <ul ref={lista} className="mx-auto flex max-w-[96rem] gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-10 lg:px-[clamp(2.5rem,7vw,7.5rem)]">
        {anos.map((a) => (
          <li key={a}>
            <a
              href={`#ano-${a}`}
              aria-current={a === atual ? "true" : undefined}
              className={`relative inline-flex min-h-[48px] items-center px-3 font-titulo text-xl transition-colors duration-200 hover:text-brasa ${
                a === atual ? "text-brasa" : "text-tinta-desbotada"
              }`}
            >
              {a}
              {a === atual && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-[3px] bg-brasa shadow-[0_0_10px_rgba(233,140,50,0.7)]" />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
