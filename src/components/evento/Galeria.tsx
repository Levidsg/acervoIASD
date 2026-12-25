"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircleQuestion, UserRoundPlus, Users, X } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { PainelFoto, perguntaDaFoto, type ModoPainel } from "@/components/memorias/PainelFoto";
import { urlMidia, urlMiniatura } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
import { travarRolagem } from "@/lib/rolagem";
import type { Midia, PessoaNaFoto } from "@/lib/tipos";

type Pessoas = Record<string, PessoaNaFoto[]>;

/** "Nesta foto: Fulano e Ciclana", com cada nome levando à página da pessoa. */
function NomesNaFoto({ pessoas, claro = false, aoApontar }: { pessoas: PessoaNaFoto[]; claro?: boolean; aoApontar?: (id: string | null) => void }) {
  if (!pessoas.length) return null;
  return (
    <p className={claro ? "text-[0.92rem] text-[#cfc6b5]" : ""}>
      Nesta foto:{" "}
      {pessoas.map((p, i) => (
        <span key={p.id}>
          {i > 0 && (i === pessoas.length - 1 ? " e " : ", ")}
          <Link
            href={`/pessoa/${p.slug}`}
            className={claro ? "text-[#f6eedc] underline decoration-[#f6eedc]/40 underline-offset-4 hover:decoration-[#f6eedc]" : "link-luz text-tinta-ferro"}
            onMouseEnter={() => aoApontar?.(p.id)}
            onMouseLeave={() => aoApontar?.(null)}
            onFocus={() => aoApontar?.(p.id)}
            onBlur={() => aoApontar?.(null)}
          >
            {p.nome}
          </Link>
        </span>
      ))}
    </p>
  );
}

export function Galeria({ fotos, pessoas = {}, aceitaEnvio = true }: { fotos: Midia[]; pessoas?: Pessoas; aceitaEnvio?: boolean }) {
  const [aberta, setAberta] = useState<{ indice: number; modo: ModoPainel | null } | null>(null);
  const gatilhos = useRef<(HTMLButtonElement | null)[]>([]);

  const fechar = useCallback(() => {
    setAberta((atual) => {
      if (atual !== null) setTimeout(() => gatilhos.current[atual.indice]?.focus(), 0);
      return null;
    });
  }, []);

  return (
    <>
      <ul className={`gap-4 ${fotos.length === 1 ? "max-w-2xl" : fotos.length === 2 ? "columns-1 sm:columns-2" : "columns-1 sm:columns-2 lg:columns-3"}`}>
        {fotos.map((f, i) => {
          const url = urlMiniatura(f, true) ?? urlMidia(f);
          if (!url) return null;
          const proporcao = f.largura && f.altura ? f.largura / f.altura : 4 / 3;
          const quem = pessoas[f.id] ?? [];
          const pergunta = perguntaDaFoto(f);
          return (
            <li key={f.id} id={`midia-${f.id}`} className="mb-6 break-inside-avoid scroll-mt-28">
              <figure className="grupo-foto group/foto">
                <button
                  type="button"
                  ref={(el) => {
                    gatilhos.current[i] = el;
                  }}
                  onClick={() => setAberta({ indice: i, modo: null })}
                  className="relative block w-full cursor-zoom-in overflow-hidden bg-fuligem"
                  style={{ aspectRatio: proporcao }}
                  aria-label={`Ampliar foto: ${f.titulo}`}
                >
                  <Imagem src={url} alt={f.texto_alternativo || ""} fill sizes={fotos.length === 1 ? "(min-width:768px) 672px, 92vw" : "(min-width:1024px) 420px, (min-width:640px) 45vw, 92vw"} className="foto-epoca object-cover transition-[filter,transform] duration-700 ease-out group-hover/foto:scale-[1.015]" />
                </button>
                <figcaption className="space-y-1.5 pt-2.5 font-ui text-[0.85rem] leading-snug text-tinta-ferro/85">
                  <span className="block">
                    {f.titulo}
                    {f.creditos && <span className="block text-tinta-desbotada">{f.creditos}</span>}
                  </span>
                  <NomesNaFoto pessoas={quem} />
                  {f.foto_atual && (
                    <a href={`#antes-depois-${f.id}`} className="link-luz inline-flex min-h-[32px] items-center text-tinta-ferro">
                      Ver como está hoje
                    </a>
                  )}
                  {/* A pergunta escrita pela secretaria ganha destaque; a padrão (foto sem descrição) fica discreta, para não se repetir alta em toda foto. */}
                  {pergunta && aceitaEnvio && f.pergunta ? (
                    <button
                      type="button"
                      onClick={() => setAberta({ indice: i, modo: "responder" })}
                      className="group/pergunta flex min-h-[44px] w-full items-start gap-2 border-t border-[var(--linha)] pt-2 text-left text-tinta-ferro"
                    >
                      <MessageCircleQuestion aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
                      <span>
                        <span className="font-titulo text-[1.02rem] italic">{pergunta}</span>{" "}
                        <span className="link-luz whitespace-nowrap font-medium">Responder</span>
                      </span>
                    </button>
                  ) : pergunta && aceitaEnvio ? (
                    <button
                      type="button"
                      onClick={() => setAberta({ indice: i, modo: "responder" })}
                      className="link-luz inline-flex min-h-[44px] items-center gap-1.5 text-left text-tinta-desbotada hover:text-tinta-ferro"
                    >
                      <MessageCircleQuestion aria-hidden="true" size={15} /> Sabe algo sobre esta foto?
                    </button>
                  ) : null}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      {aberta !== null && (
        <Lightbox
          fotos={fotos}
          pessoas={pessoas}
          aceitaEnvio={aceitaEnvio}
          indice={aberta.indice}
          modoInicial={aberta.modo}
          aoMudar={(i) => setAberta({ indice: i, modo: null })}
          aoFechar={fechar}
        />
      )}
    </>
  );
}

function Lightbox({
  fotos,
  pessoas,
  aceitaEnvio,
  indice,
  modoInicial,
  aoMudar,
  aoFechar,
}: {
  fotos: Midia[];
  pessoas: Pessoas;
  aceitaEnvio: boolean;
  indice: number;
  modoInicial: ModoPainel | null;
  aoMudar: (i: number) => void;
  aoFechar: () => void;
}) {
  const f = fotos[indice];
  const quem = pessoas[f.id] ?? [];
  const comPonto = quem.filter((p) => p.x !== null && p.y !== null);
  const pergunta = perguntaDaFoto(f);
  const [modo, setModo] = useState<ModoPainel | null>(modoInicial);
  const [ponto, setPonto] = useState<{ x: number; y: number } | null>(null);
  const [mostrarPontos, setMostrarPontos] = useState(false);
  const [apontado, setApontado] = useState<string | null>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const anterior = useCallback(() => aoMudar((indice - 1 + fotos.length) % fotos.length), [indice, fotos.length, aoMudar]);
  const proxima = useCallback(() => aoMudar((indice + 1) % fotos.length), [indice, fotos.length, aoMudar]);

  useEffect(() => {
    travarRolagem(true);
    return () => travarRolagem(false);
  }, []);

  // ao trocar de foto, o painel fecha e o ponto some
  useEffect(() => {
    setModo((m) => (m === modoInicial ? m : null));
    setPonto(null);
    setApontado(null);
  }, [indice, modoInicial]);

  useEffect(() => {
    if (modo) setTimeout(() => painel.current?.querySelector<HTMLElement>("input:not([type=hidden]):not([tabindex='-1']), textarea")?.focus(), 30);
    else botaoFechar.current?.focus();
  }, [modo]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const digitando = e.target instanceof HTMLElement && e.target.closest("input, textarea, select");
      if (e.key === "Escape") {
        if (modo) {
          setModo(null);
          setPonto(null);
        } else aoFechar();
      } else if (!digitando && !modo && e.key === "ArrowLeft") anterior();
      else if (!digitando && !modo && e.key === "ArrowRight") proxima();
      else if (e.key === "Tab" && dialogo.current) {
        const focaveis = [...dialogo.current.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select")].filter(
          (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1 && el.offsetParent !== null,
        );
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
  }, [aoFechar, anterior, proxima, modo]);

  function apontar(e: React.MouseEvent<HTMLDivElement>) {
    if (modo !== "marcar") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPonto({
      x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10,
      y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10,
    });
  }

  const url = urlMiniatura(f, true) ?? urlMidia(f);
  const verPontos = mostrarPontos || apontado !== null;
  return (
    <div
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${indice + 1} de ${fotos.length}: ${f.titulo}`}
      data-lenis-prevent
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0c0a08] font-ui text-[#ece6da] lg:overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <p className="px-2 text-[0.9rem] text-[#a59c8c]" aria-live="polite">
          {indice + 1} de {fotos.length}
        </p>
        <button ref={botaoFechar} type="button" onClick={aoFechar} className="botao text-[#ece6da] hover:bg-white/10">
          <X aria-hidden="true" size={20} /> Fechar
        </button>
      </div>

      <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <div
          className={`relative flex flex-1 items-center justify-center px-2 sm:px-16 lg:min-h-0 ${modo ? "py-2" : "min-h-[50svh]"}`}
          onPointerDown={(e) => (toque.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            if (!toque.current || modo) return;
            const dx = e.clientX - toque.current.x;
            const dy = e.clientY - toque.current.y;
            toque.current = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? anterior : proxima)();
          }}
        >
          {url && (
            <div className={`relative ${modo === "marcar" ? "cursor-crosshair" : ""}`} onClick={apontar}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={f.texto_alternativo || ""}
                className={`block max-w-full object-contain ${modo ? "max-h-[calc(100svh-12rem)] lg:max-h-[calc(100svh-12rem)]" : "max-h-[calc(100svh-18rem)] lg:max-h-[calc(100svh-16.5rem)]"}`}
                draggable={false}
              />
              {verPontos &&
                comPonto.map((p) => (
                  <span
                    key={p.id}
                    className="ponto-pessoa"
                    data-ativo={apontado === p.id ? "" : undefined}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    aria-hidden="true"
                  >
                    {(mostrarPontos || apontado === p.id) && <span>{p.nome}</span>}
                  </span>
                ))}
              {modo === "marcar" && ponto && <span className="ponto-novo" style={{ left: `${ponto.x}%`, top: `${ponto.y}%` }} aria-hidden="true" />}
            </div>
          )}
          {fotos.length > 1 && !modo && (
            <>
              <button type="button" onClick={anterior} aria-label="Foto anterior" className="botao absolute top-1/2 left-1 -translate-y-1/2 bg-black/40 text-[#ece6da] hover:bg-black/70 sm:left-3">
                <ChevronLeft aria-hidden="true" size={30} />
              </button>
              <button type="button" onClick={proxima} aria-label="Próxima foto" className="botao absolute top-1/2 right-1 -translate-y-1/2 bg-black/40 text-[#ece6da] hover:bg-black/70 sm:right-3">
                <ChevronRight aria-hidden="true" size={30} />
              </button>
            </>
          )}
        </div>

        {modo && (
          <div ref={painel} className="border-t border-white/10 px-5 py-6 sm:px-8 lg:w-[400px] lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
            <PainelFoto
              key={`${f.id}-${modo}`}
              modo={modo}
              midiaId={f.id}
              pergunta={pergunta}
              ponto={ponto}
              aoLimparPonto={() => setPonto(null)}
              aoFechar={() => {
                setModo(null);
                setPonto(null);
              }}
            />
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-4xl space-y-1.5 px-4 pt-3 pb-4 text-center">
        <p className="font-titulo text-xl">{f.titulo}</p>
        {f.descricao && <p className="text-[#ece6da]/85">{f.descricao}</p>}
        <p className="text-[0.85rem] text-[#a59c8c]">{[formatarDataSimples(f.data_original), f.creditos].filter(Boolean).join(", ")}</p>
        <NomesNaFoto pessoas={quem} claro aoApontar={setApontado} />
        {aceitaEnvio && !modo && (
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {comPonto.length > 0 && (
              <button type="button" onClick={() => setMostrarPontos((v) => !v)} aria-pressed={mostrarPontos} className="botao botao-contorno-claro">
                <Users aria-hidden="true" size={18} /> {mostrarPontos ? "Esconder quem é quem" : "Mostrar quem é quem"}
              </button>
            )}
            <button type="button" onClick={() => setModo("marcar")} className="botao botao-contorno-claro">
              <UserRoundPlus aria-hidden="true" size={18} /> Eu estava lá / Sei quem está aqui
            </button>
            <button type="button" onClick={() => setModo("responder")} className="botao botao-contorno-claro">
              <MessageCircleQuestion aria-hidden="true" size={18} /> Sei algo sobre esta foto
            </button>
          </div>
        )}
        {!aceitaEnvio && comPonto.length > 0 && (
          <button type="button" onClick={() => setMostrarPontos((v) => !v)} aria-pressed={mostrarPontos} className="botao botao-contorno-claro">
            <Users aria-hidden="true" size={18} /> {mostrarPontos ? "Esconder quem é quem" : "Mostrar quem é quem"}
          </button>
        )}
      </div>
    </div>
  );
}
