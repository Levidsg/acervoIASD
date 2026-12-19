"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { Cantoneiras } from "@/components/papel/Cantoneiras";
import { urlMidia, urlMiniatura } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
import type { Midia } from "@/lib/tipos";

export function Galeria({ fotos }: { fotos: Midia[] }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const gatilhos = useRef<(HTMLButtonElement | null)[]>([]);

  const fechar = useCallback(() => {
    setAberta((atual) => {
      if (atual !== null) setTimeout(() => gatilhos.current[atual]?.focus(), 0);
      return null;
    });
  }, []);

  return (
    <>
      <ul className={`gap-5 ${fotos.length === 1 ? "max-w-2xl" : fotos.length === 2 ? "columns-1 sm:columns-2" : "columns-1 sm:columns-2 lg:columns-3"}`}>
        {fotos.map((f, i) => {
          const url = urlMiniatura(f, true) ?? urlMidia(f);
          if (!url) return null;
          const proporcao = f.largura && f.altura ? f.largura / f.altura : 4 / 3;
          return (
            <li key={f.id} id={`midia-${f.id}`} className="mb-5 break-inside-avoid scroll-mt-24">
              <figure className="grupo-foto relative bg-papel-velho p-2 shadow-leve" style={{ rotate: `${((i % 3) - 1) * 0.6}deg` }}>
                <Cantoneiras />
                <button
                  type="button"
                  ref={(el) => {
                    gatilhos.current[i] = el;
                  }}
                  onClick={() => setAberta(i)}
                  className="relative block w-full overflow-hidden"
                  style={{ aspectRatio: proporcao }}
                  aria-label={`Ampliar foto: ${f.titulo}`}
                >
                  <Imagem src={url} alt={f.texto_alternativo || ""} fill sizes={fotos.length === 1 ? "(min-width:768px) 672px, 92vw" : "(min-width:1024px) 420px, (min-width:640px) 45vw, 92vw"} className="foto-antiga object-cover" />
                </button>
                <figcaption className="px-1 pt-2 text-[0.95rem] leading-snug">
                  {f.titulo}
                  {f.creditos && <span className="block text-tinta-desbotada">{f.creditos}</span>}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      {aberta !== null && (
        <Lightbox fotos={fotos} indice={aberta} aoMudar={setAberta} aoFechar={fechar} />
      )}
    </>
  );
}

function Lightbox({
  fotos,
  indice,
  aoMudar,
  aoFechar,
}: {
  fotos: Midia[];
  indice: number;
  aoMudar: (i: number) => void;
  aoFechar: () => void;
}) {
  const f = fotos[indice];
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const anterior = useCallback(() => aoMudar((indice - 1 + fotos.length) % fotos.length), [indice, fotos.length, aoMudar]);
  const proxima = useCallback(() => aoMudar((indice + 1) % fotos.length), [indice, fotos.length, aoMudar]);

  useEffect(() => {
    botaoFechar.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
      else if (e.key === "ArrowLeft") anterior();
      else if (e.key === "ArrowRight") proxima();
      else if (e.key === "Tab" && dialogo.current) {
        const focaveis = dialogo.current.querySelectorAll<HTMLElement>("button, a[href]");
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aoFechar, anterior, proxima]);

  const url = urlMiniatura(f, true) ?? urlMidia(f);
  return (
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${indice + 1} de ${fotos.length}: ${f.titulo}`}
      className="fixed inset-0 z-50 flex flex-col bg-madeira/95 text-papel-velho"
      onPointerDown={(e) => (toque.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        if (!toque.current) return;
        const dx = e.clientX - toque.current.x;
        const dy = e.clientY - toque.current.y;
        toque.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? anterior : proxima)();
      }}
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <p className="px-2" aria-live="polite">
          {indice + 1} de {fotos.length}
        </p>
        <button ref={botaoFechar} type="button" onClick={aoFechar} className="botao text-papel-velho hover:bg-papel-velho/10">
          <X aria-hidden="true" size={24} /> Fechar
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={f.texto_alternativo || ""} className="max-h-full max-w-full object-contain shadow-funda" draggable={false} />
        )}
        {fotos.length > 1 && (
          <>
            <button type="button" onClick={anterior} aria-label="Foto anterior" className="botao absolute top-1/2 left-1 -translate-y-1/2 bg-madeira/70 text-papel-velho hover:bg-madeira sm:left-3">
              <ChevronLeft aria-hidden="true" size={30} />
            </button>
            <button type="button" onClick={proxima} aria-label="Próxima foto" className="botao absolute top-1/2 right-1 -translate-y-1/2 bg-madeira/70 text-papel-velho hover:bg-madeira sm:right-3">
              <ChevronRight aria-hidden="true" size={30} />
            </button>
          </>
        )}
      </div>
      <div className="mx-auto w-full max-w-3xl p-4 text-center">
        <p className="font-titulo text-xl">{f.titulo}</p>
        {f.descricao && <p className="mt-1 text-papel-velho/85">{f.descricao}</p>}
        <p className="mt-1 text-[0.95rem] text-papel-velho/75">
          {[formatarDataSimples(f.data_original), f.creditos].filter(Boolean).join(" · ")}
        </p>
      </div>
    </div>
  );
}
