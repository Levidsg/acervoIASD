"use client";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { tomDaEpoca } from "@/lib/datas";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  imagens: ImagemFundo[];
  /** Milissegundos entre uma imagem e outra. */
  intervalo?: number;
  prioridade?: boolean;
  /** Mostra o ano e a legenda da imagem atual, com o botão de pausar. */
  legenda?: boolean;
  /** Primeira cena da página inicial: é o alvo da revelação de entrada. */
  abertura?: boolean;
  /** Só o botão de pausar, sem ano nem legenda (quando a cartela ao lado já diz o ano). */
  soPausa?: boolean;
}

/**
 * Imagens em tela cheia que se fundem uma na outra devagar, cada uma com o tom da sua época.
 * Só ficam montadas a imagem atual e as vizinhas, para não baixar tudo de uma vez.
 */
export function FundoImagens({ imagens, intervalo = 6500, prioridade = false, legenda = false, abertura = false, soPausa = false }: Props) {
  const [ativo, setAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [quieto, setQuieto] = useState(false);
  const automatico = imagens.length > 1;

  useEffect(() => {
    setQuieto(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!automatico || pausado || quieto) return;
    const t = window.setTimeout(() => setAtivo((i) => (i + 1) % imagens.length), intervalo);
    return () => window.clearTimeout(t);
  }, [automatico, pausado, quieto, intervalo, imagens.length, ativo]);

  if (!imagens.length) return null;
  const n = imagens.length;
  const perto = (i: number) => {
    const d = Math.abs(i - ativo);
    return Math.min(d, n - d) <= 1;
  };
  const atual = imagens[ativo];

  return (
    <>
      <div className="so-tema absolute inset-0 -z-20 overflow-hidden bg-carvao" data-revela={abertura ? "foto" : undefined} aria-hidden="true">
        {imagens.map((im, i) => (
          <div
            key={`${im.src}-${i}`}
            className={`absolute inset-0 transition-opacity duration-[1800ms] ease-in-out ${i === ativo ? "opacity-100" : "opacity-0"}`}
            style={{ "--sepia": tomDaEpoca(im.ano) } as React.CSSProperties}
          >
            {perto(i) && (
              <div className={`absolute inset-0 ${i === ativo && !quieto ? "animate-zoom-lento" : ""}`}>
                <Imagem src={im.src} alt="" fill sizes="100vw" priority={prioridade && i === 0} className="foto-fundo object-cover" />
              </div>
            )}
          </div>
        ))}
      </div>
      {soPausa && automatico && !quieto && (
        <button
          type="button"
          onClick={() => setPausado((p) => !p)}
          className="so-tema absolute bottom-5 left-5 z-20 grid h-11 w-11 place-items-center border border-tinta-ferro/40 bg-carvao/60 text-tinta-ferro transition-colors hover:border-tinta-ferro hover:bg-carvao/80"
          aria-label={pausado ? "Retomar a troca de imagens" : "Pausar a troca de imagens"}
        >
          {pausado ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
        </button>
      )}
      {legenda && (
        <div data-revela={abertura ? "depois" : undefined} className="so-tema absolute right-6 bottom-8 z-20 hidden w-[17rem] sm:right-12 md:block lg:right-[clamp(3rem,7vw,8rem)]">
          <div className="flex items-end justify-between gap-4">
            {atual.ano ? (
              <p className="algarismos text-[3rem] leading-none font-medium text-tinta-ferro">
                {atual.ano}
              </p>
            ) : (
              <span />
            )}
            {automatico && !quieto && (
              <button
                type="button"
                onClick={() => setPausado((p) => !p)}
                className="grid h-11 w-11 shrink-0 place-items-center border border-tinta-ferro/35 text-tinta-ferro transition-colors hover:border-tinta-ferro hover:bg-tinta-ferro/10"
                aria-label={pausado ? "Retomar a troca de imagens" : "Pausar a troca de imagens"}
              >
                {pausado ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
              </button>
            )}
          </div>
          {/* o tempo de cada foto, correndo numa linha fina */}
          <div className="mt-3 h-px w-full bg-tinta-ferro/20">
            {automatico && !quieto && (
              <div
                key={ativo}
                className="h-px origin-left bg-tinta-ferro"
                style={{ animation: `correr-tempo ${intervalo}ms linear both`, animationPlayState: pausado ? "paused" : "running" }}
              />
            )}
          </div>
          {atual.legenda && <p className="mt-2 line-clamp-2 font-ui text-[0.85rem] leading-snug text-tinta-desbotada">{atual.legenda}</p>}
        </div>
      )}
    </>
  );
}
