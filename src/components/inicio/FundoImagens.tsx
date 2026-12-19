"use client";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  imagens: ImagemFundo[];
  /** Índice controlado de fora (linha do tempo). Sem ele, as imagens se revezam sozinhas. */
  ativo?: number;
  /** Milissegundos entre uma imagem e outra no modo automático. */
  intervalo?: number;
  prioridade?: boolean;
  /** Mostra a legenda da imagem atual e o botão de pausar. */
  legenda?: boolean;
}

/**
 * Imagens em tela cheia, envelhecidas, que se fundem uma na outra devagar.
 * Só ficam montadas a imagem atual e as vizinhas, para não baixar tudo de uma vez.
 */
export function FundoImagens({ imagens, ativo: ativoExterno, intervalo = 7000, prioridade = false, legenda = false }: Props) {
  const [interno, setInterno] = useState(0);
  const [pausado, setPausado] = useState(false);
  const automatico = ativoExterno === undefined && imagens.length > 1;

  useEffect(() => {
    if (!automatico || pausado) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setInterno((i) => (i + 1) % imagens.length), intervalo);
    return () => window.clearInterval(t);
  }, [automatico, pausado, intervalo, imagens.length]);

  if (!imagens.length) return null;
  const ativo = Math.min(ativoExterno ?? interno, imagens.length - 1);
  const n = imagens.length;
  const perto = (i: number) => {
    const d = Math.abs(i - ativo);
    return Math.min(d, n - d) <= 1;
  };
  const atual = imagens[ativo];

  return (
    <>
      <div className="so-tema absolute inset-0 -z-10 overflow-hidden bg-carvao" aria-hidden="true">
        {imagens.map((im, i) => (
          <div
            key={`${im.src}-${i}`}
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${i === ativo ? "opacity-100" : "opacity-0"}`}
          >
            {perto(i) && (
              <div className={`absolute inset-0 ${i === ativo ? "animate-zoom-lento" : ""}`}>
                <Imagem src={im.src} alt="" fill sizes="100vw" priority={prioridade && i === 0} className="foto-fundo object-cover" />
              </div>
            )}
          </div>
        ))}
      </div>
      {legenda && (atual.legenda || automatico) && (
        <div className="so-tema absolute right-4 bottom-4 z-20 flex max-w-[70vw] items-center gap-3 sm:right-6 sm:bottom-6">
          {atual.legenda && (
            <p className="sombra-texto truncate text-right text-[0.95rem] text-tinta-desbotada" aria-live="polite">
              {atual.legenda}
            </p>
          )}
          {automatico && (
            <button
              type="button"
              onClick={() => setPausado((p) => !p)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sepia-cafe/60 bg-carvao/60 text-tinta-ferro backdrop-blur-sm hover:bg-carvao/90"
              aria-label={pausado ? "Retomar a troca de imagens" : "Pausar a troca de imagens"}
            >
              {pausado ? <Play aria-hidden="true" size={18} /> : <Pause aria-hidden="true" size={18} />}
            </button>
          )}
        </div>
      )}
    </>
  );
}
