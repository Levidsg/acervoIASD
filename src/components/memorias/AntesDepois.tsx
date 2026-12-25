"use client";
import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { anoDe } from "@/lib/datas";
import { urlMidia, urlMiniatura } from "@/lib/midias";
import type { Midia } from "@/lib/tipos";

/**
 * Antes e depois: a foto antiga embaixo e a de hoje por cima, recortada até a alça.
 * Arrasta-se a alça (ou usa-se as setas do teclado no controle) para comparar.
 */
export function AntesDepois({ antiga, atual, anoAntiga }: { antiga: Midia; atual: Midia; anoAntiga: number }) {
  const [corte, setCorte] = useState(50);
  const srcAntiga = urlMiniatura(antiga, true) ?? urlMidia(antiga);
  const srcAtual = urlMiniatura(atual, true) ?? urlMidia(atual);
  if (!srcAntiga || !srcAtual) return null;
  const proporcao = antiga.largura && antiga.altura ? antiga.largura / antiga.altura : 4 / 3;
  const anoHoje = atual.data_original ? anoDe(atual.data_original) : null;

  return (
    <figure id={`antes-depois-${antiga.id}`} className="scroll-mt-28" style={{ maxWidth: `calc((100svh - 11rem) * ${proporcao})` }}>
      <div
        className="antes-depois relative select-none overflow-hidden bg-fuligem"
        style={{ aspectRatio: proporcao, "--corte": `${corte}%` } as React.CSSProperties}
      >
        <Imagem src={srcAntiga} alt={antiga.texto_alternativo || ""} fill sizes="(min-width:1024px) 70vw, 100vw" className="foto-epoca object-cover" />
        <div className="camada-hoje absolute inset-0">
          <Imagem src={srcAtual} alt={atual.texto_alternativo || ""} fill sizes="(min-width:1024px) 70vw, 100vw" className="object-cover" />
        </div>
        <span className="algarismos absolute top-3 left-3 bg-[#0e0c0a]/80 px-2.5 py-1 text-[1.05rem] text-[#f6eedc]" aria-hidden="true">
          {anoAntiga}
        </span>
        <span className="absolute top-3 right-3 bg-[#0e0c0a]/80 px-2.5 py-1 font-ui text-[0.85rem] text-[#f6eedc]" aria-hidden="true">
          {anoHoje ? `Hoje, ${anoHoje}` : "Hoje"}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={corte}
          onChange={(e) => setCorte(Number(e.target.value))}
          aria-label={`Comparar ${anoAntiga} com hoje: à esquerda a foto de ${anoAntiga}, à direita a de hoje`}
          aria-valuetext={`${corte}% da foto de ${anoAntiga} à mostra`}
          className="absolute inset-0 z-10 h-full w-full"
        />
        <div className="alca pointer-events-none absolute inset-y-0 z-[5] w-0">
          <span className="absolute inset-y-0 -left-px w-[2px] bg-[#f6eedc]" />
          <span className="puxador absolute top-1/2 left-0 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 border-[#f6eedc] bg-[#0e0c0a]/85 text-[#f6eedc]">
            <ChevronsLeftRight aria-hidden="true" size={20} />
          </span>
        </div>
      </div>
      <figcaption className="mt-3 font-ui text-[0.85rem] leading-snug text-tinta-desbotada">
        <span className="text-tinta-ferro">{antiga.titulo}</span> e <span className="text-tinta-ferro">{atual.titulo.toLowerCase()}</span>
        {atual.creditos ? `. Foto de hoje: ${atual.creditos}` : ""}
      </figcaption>
    </figure>
  );
}
