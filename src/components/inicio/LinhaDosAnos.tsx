"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, FileText, Film, AudioLines } from "lucide-react";
import { Folha } from "@/components/papel/Folha";
import { Imagem } from "@/components/site/Imagem";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { FundoImagens } from "./FundoImagens";
import type { AnoResumo, ImagemFundo } from "@/lib/tipos";

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/**
 * Linha do tempo só com os anos. Ao rolar, cada ano surge por baixo e esmaece
 * ao subir; a foto do ano em foco ocupa o fundo da tela e troca devagar.
 */
export function LinhaDosAnos({ anos }: { anos: AnoResumo[] }) {
  const secao = useRef<HTMLElement>(null);
  const itens = useRef<(HTMLLIElement | null)[]>([]);
  const [ativo, setAtivo] = useState(0);
  const [visivel, setVisivel] = useState(false);

  // Anos sem foto herdam o fundo do ano anterior, para a tela nunca ficar vazia.
  const { fundos, indiceDoAno } = useMemo(() => {
    const fundos: ImagemFundo[] = [];
    const indiceDoAno: number[] = [];
    for (const a of anos) {
      if (a.fundo) fundos.push({ ...a.fundo, legenda: undefined });
      indiceDoAno.push(Math.max(0, fundos.length - 1));
    }
    return { fundos, indiceDoAno };
  }, [anos]);

  useEffect(() => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const h = window.innerHeight;
      let melhor = 0;
      let menor = Infinity;
      itens.current.forEach((li, i) => {
        if (!li) return;
        const r = li.getBoundingClientRect();
        const centro = r.top + r.height / 2;
        const distancia = Math.abs(centro - h / 2);
        if (distancia < menor) {
          menor = distancia;
          melhor = i;
        }
        if (reduzido) return;
        // p: 0 no meio da tela, ±1 perto das bordas (positivo = ainda embaixo)
        const p = (centro - h / 2) / (h * 0.62);
        const opacidade = Math.max(0, Math.min(1, (0.9 - Math.abs(p)) / 0.5));
        const conteudo = li.firstElementChild as HTMLElement | null;
        if (!conteudo) return;
        conteudo.style.opacity = opacidade.toFixed(3);
        conteudo.style.transform = `translate3d(0, ${(p * 70).toFixed(1)}px, 0) scale(${(0.93 + 0.07 * opacidade).toFixed(3)})`;
      });
      setAtivo(melhor);
      const s = secao.current?.getBoundingClientRect();
      setVisivel(!!s && s.top < h * 0.5 && s.bottom > h * 0.5);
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

  if (!anos.length) {
    return (
      <section id="linha" className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-lg text-tinta-desbotada">Ainda não há acontecimentos publicados.</p>
      </section>
    );
  }

  return (
    <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="relative isolate">
      {fundos.length > 0 && (
        <div aria-hidden="true" className="so-tema sticky top-0 -mb-[100svh] h-[100svh] overflow-hidden">
          <div className="relative isolate h-full">
            <FundoImagens imagens={fundos} ativo={indiceDoAno[ativo] ?? 0} />
            <div className="absolute inset-0 bg-carvao/60" />
            <div className="vinheta absolute inset-0" />
            <div className="esvai-cima absolute inset-x-0 top-0 h-48" />
            <div className="esvai-baixo absolute inset-x-0 bottom-0 h-48" />
          </div>
        </div>
      )}

      {/* fio da linha do tempo */}
      <div
        aria-hidden="true"
        className="so-tema pointer-events-none absolute top-[40svh] bottom-[30svh] left-1/2 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-brasa/45 to-transparent"
      />

      <header className="relative flex min-h-[55svh] flex-col items-center justify-center px-5 pt-16 text-center">
        <p className="font-mao text-lg text-brasa">ano a ano</p>
        <h2 id="titulo-linha" className="tinta sombra-texto mt-3 font-titulo text-[clamp(2.6rem,6vw,4.8rem)] leading-none">
          Linha do tempo
        </h2>
        <p className="sombra-texto mt-4 max-w-xl text-lg text-tinta-desbotada">
          Role para atravessar os anos. Toque em um ano para ver tudo o que aconteceu nele.
        </p>
      </header>

      <ol className="relative">
        {anos.map((a, i) => (
          <li
            key={a.ano}
            id={`ano-${a.ano}`}
            ref={(el) => {
              itens.current[i] = el;
            }}
            className="flex min-h-[88svh] scroll-mt-0 items-center justify-center px-4 py-16"
          >
            <div className="w-full max-w-xl will-change-transform">
              <AnoNaLinha a={a} ativo={i === ativo} />
            </div>
          </li>
        ))}
      </ol>
      <div className="h-[20svh]" aria-hidden="true" />

      {anos.length > 2 && (
        <nav
          aria-label="Ir para o ano"
          className={`so-tema fixed top-1/2 right-5 z-30 hidden max-h-[70vh] -translate-y-1/2 overflow-y-auto py-2 transition-opacity duration-300 xl:block ${
            visivel ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <ul className="flex flex-col items-end gap-0.5">
            {anos.map((a, i) => (
              <li key={a.ano}>
                <a
                  href={`#ano-${a.ano}`}
                  tabIndex={visivel ? 0 : -1}
                  aria-current={i === ativo ? "true" : undefined}
                  className={`flex min-h-[32px] items-center gap-2 rounded px-2 font-titulo text-lg transition-colors duration-200 ${
                    i === ativo ? "text-brasa" : "text-tinta-desbotada hover:text-tinta-ferro"
                  }`}
                >
                  {a.ano}
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${i === ativo ? "bg-brasa" : "bg-tinta-desbotada/50"}`} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
}

const ICONE_TIPO = { video: Film, video_externo: Film, documento: FileText, audio: AudioLines } as const;

function AnoNaLinha({ a, ativo }: { a: AnoResumo; ativo: boolean }) {
  const mostrados = a.eventos.slice(0, 3);
  const resto = a.eventos.length - mostrados.length;
  return (
    <Link href={`/ano/${a.ano}`} className="group block rounded-sm text-center focus-visible:outline-offset-8">
      <span
        className={`tinta sombra-texto relative inline-block font-titulo text-[clamp(4.6rem,15vw,9.5rem)] leading-none transition-colors duration-300 group-hover:text-brasa ${
          ativo ? "text-[var(--tinta-destaque)]" : "text-tinta-ferro"
        }`}
      >
        {a.ano}
      </span>
      <span className="sombra-texto mt-2 block text-lg text-tinta-desbotada">{plural(a.eventos.length, "acontecimento", "acontecimentos")}</span>

      <Folha className="mx-auto mt-6 max-w-md text-left transition-transform duration-300 group-hover:-translate-y-1" classeInterna="px-3 py-3 sm:px-4 sm:py-4">
        <ul className="space-y-1.5">
          {mostrados.map((e) => (
            <li key={e.slug} className="font-titulo text-[1.2rem] leading-snug">
              {e.titulo}
            </li>
          ))}
          {resto > 0 && <li className="text-tinta-desbotada">e mais {plural(resto, "acontecimento", "acontecimentos")}</li>}
        </ul>

        {a.previas.length > 0 && (
          <ul className="mt-3 grid grid-cols-4 gap-2" aria-label="Prévia dos arquivos">
            {a.previas.map((p) => {
              const Icone = p.tipo === "imagem" ? null : ICONE_TIPO[p.tipo];
              return (
                <li key={p.id} className="relative aspect-square overflow-hidden rounded-[2px] bg-fuligem shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
                  <Imagem src={p.src} alt={p.alt || p.titulo} fill sizes="110px" className="foto-antiga object-cover" />
                  {Icone && (
                    <span className="absolute right-1 bottom-1 grid h-6 w-6 place-items-center rounded-full bg-carvao/80 text-[#f1e4c8]">
                      <Icone aria-hidden="true" size={14} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <ContagemMidias contagem={a.contagem} />
          <span className="inline-flex items-center gap-1 font-medium text-lacre group-hover:underline group-hover:underline-offset-4">
            Ver {a.ano} <ArrowRight aria-hidden="true" size={18} />
          </span>
        </div>
      </Folha>
    </Link>
  );
}
