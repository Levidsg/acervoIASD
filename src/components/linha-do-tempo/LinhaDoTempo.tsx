"use client";
import { useEffect, useRef, useState } from "react";
import { CartaoEvento } from "./CartaoEvento";
import { TiraDecada } from "./TiraDecada";
import { LinhaPena } from "./LinhaPena";
import { NavegacaoAnos } from "./NavegacaoAnos";
import { anoDe } from "@/lib/datas";
import type { EventoCartao } from "@/lib/tipos";

interface Decada {
  decada: number;
  total: number;
  anos: number[];
}

interface Props {
  decadas: Decada[];
  iniciais: Record<number, EventoCartao[]>;
  consulta: string;
}

export function LinhaDoTempo({ decadas, iniciais, consulta }: Props) {
  let acumulado = 0;
  return (
    <>
      <div className="relative mx-auto max-w-5xl px-4">
        <LinhaPena />
        {decadas.map((d) => {
          const inicio = acumulado;
          acumulado += d.total;
          return (
            <SecaoDecada
              key={d.decada}
              decada={d}
              inicial={iniciais[d.decada]}
              indiceInicial={inicio}
              consulta={consulta}
            />
          );
        })}
      </div>
      <NavegacaoAnos decadas={decadas} />
    </>
  );
}

function SecaoDecada({
  decada,
  inicial,
  indiceInicial,
  consulta,
}: {
  decada: Decada;
  inicial?: EventoCartao[];
  indiceInicial: number;
  consulta: string;
}) {
  const [eventos, setEventos] = useState<EventoCartao[] | null>(inicial ?? null);
  const [erro, setErro] = useState(false);
  const sentinela = useRef<HTMLDivElement>(null);

  async function carregar() {
    setErro(false);
    try {
      const r = await fetch(`/api/linha-do-tempo?decada=${decada.decada}${consulta ? `&${consulta}` : ""}`);
      if (!r.ok) throw new Error();
      setEventos(await r.json());
    } catch {
      setErro(true);
    }
  }

  useEffect(() => {
    if (eventos || !sentinela.current) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          obs.disconnect();
          carregar();
        }
      },
      { rootMargin: "1200px 0px" },
    );
    obs.observe(sentinela.current);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventos]);

  const anosVistos = new Set<number>();
  return (
    <section id={`decada-${decada.decada}`} data-decada={decada.decada} aria-label={`Década de ${decada.decada}`} className="scroll-mt-24">
      <TiraDecada decada={decada.decada} total={decada.total} />
      {eventos ? (
        <ol className="relative">
          {eventos.map((ev, i) => {
            const ano = anoDe(ev.data_inicio);
            const primeiro = !anosVistos.has(ano);
            anosVistos.add(ano);
            return (
              <CartaoEvento
                key={ev.id}
                evento={ev}
                direita={(indiceInicial + i) % 2 === 1}
                primeiroDoAno={primeiro}
                prioridade={indiceInicial + i === 0}
              />
            );
          })}
        </ol>
      ) : (
        <div ref={sentinela} style={{ minHeight: decada.total * 420 }} className="pl-14 md:pl-0" aria-busy="true">
          {erro ? (
            <p className="mx-auto max-w-md rounded bg-papel-velho p-4 text-center shadow-leve">
              Não foi possível carregar esta década.{" "}
              <button type="button" className="botao botao-contorno mt-2" onClick={carregar}>
                Tentar de novo
              </button>
            </p>
          ) : (
            <p className="text-center text-tinta-desbotada">Abrindo a pasta da década de {decada.decada}…</p>
          )}
        </div>
      )}
    </section>
  );
}
