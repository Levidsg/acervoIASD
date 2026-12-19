"use client";
import { useEffect, useRef, useState } from "react";

interface Decada {
  decada: number;
  total: number;
  anos: number[];
}

/** Barra lateral (desktop) e barra inferior deslizante (celular) com a posição atual. */
export function NavegacaoAnos({ decadas }: { decadas: Decada[] }) {
  const [ano, setAno] = useState<number | null>(null);
  const [visivel, setVisivel] = useState(false);
  const barra = useRef<HTMLDivElement>(null);
  const decadaAtiva = ano !== null ? Math.floor(ano / 10) * 10 : null;

  useEffect(() => {
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const limite = window.innerHeight * 0.45;
      const itens = document.querySelectorAll<HTMLElement>("[data-ano]");
      let atual: number | null = null;
      for (const el of itens) {
        if (el.getBoundingClientRect().top < limite) atual = Number(el.dataset.ano);
        else break;
      }
      if (atual === null) {
        const secoes = document.querySelectorAll<HTMLElement>("[data-decada]");
        for (const s of secoes) if (s.getBoundingClientRect().top < limite) atual = Number(s.dataset.decada);
      }
      setAno(atual);
      const linha = document.getElementById("linha");
      setVisivel(!!linha && linha.getBoundingClientRect().top < window.innerHeight * 0.6);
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

  useEffect(() => {
    const ativo = barra.current?.querySelector<HTMLElement>("[data-ativo='true']");
    ativo?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [decadaAtiva]);

  if (decadas.length === 0) return null;

  return (
    <>
      {/* Desktop */}
      <nav
        aria-label="Navegação por décadas"
        className={`fixed top-1/2 left-4 z-20 hidden max-h-[80vh] -translate-y-1/2 overflow-y-auto transition-opacity duration-200 xl:block ${
          visivel ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ol className="border-l-2 border-sepia-cafe/40 py-1">
          {decadas.map((d) => {
            const ativa = d.decada === decadaAtiva;
            return (
              <li key={d.decada}>
                <a
                  href={`#decada-${d.decada}`}
                  aria-current={ativa ? "location" : undefined}
                  className={`-ml-[2px] flex min-h-[44px] items-center border-l-2 pl-3 pr-2 font-titulo text-lg transition-colors duration-150 ${
                    ativa ? "border-lacre text-lacre" : "border-transparent text-tinta-desbotada hover:text-tinta-ferro"
                  }`}
                >
                  {d.decada}
                </a>
                {ativa && (
                  <ol className="mb-1 ml-4">
                    {d.anos.map((a) => (
                      <li key={a}>
                        <a
                          href={`#ano-${a}`}
                          aria-current={a === ano ? "location" : undefined}
                          className={`block py-1 pl-2 text-[0.95rem] ${a === ano ? "font-semibold text-tinta-ferro" : "text-tinta-desbotada hover:text-tinta-ferro"}`}
                        >
                          {a}
                        </a>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Celular / tablet */}
      <nav
        aria-label="Navegação por décadas"
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-sepia-cafe/40 bg-papel-velho/95 shadow-papel backdrop-blur transition-transform duration-200 xl:hidden ${
          visivel ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center gap-2 px-3 py-1.5">
          <p className="shrink-0 text-[0.9rem] leading-tight text-tinta-desbotada" aria-live="polite">
            Você está em
            <br />
            <strong className="font-titulo text-xl font-normal text-tinta-ferro">{ano ?? "—"}</strong>
          </p>
          <div ref={barra} className="flex gap-1 overflow-x-auto py-1 [scrollbar-width:none]">
            {decadas.map((d) => {
              const ativa = d.decada === decadaAtiva;
              return (
                <a
                  key={d.decada}
                  href={`#decada-${d.decada}`}
                  data-ativo={ativa}
                  aria-current={ativa ? "location" : undefined}
                  className={`flex min-h-[44px] min-w-[64px] shrink-0 items-center justify-center rounded px-3 font-titulo text-lg ${
                    ativa ? "bg-lacre text-papel-velho" : "text-tinta-ferro hover:bg-sepia-cafe/10"
                  }`}
                >
                  {d.decada}
                </a>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
