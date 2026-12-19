import { ArrowDown } from "lucide-react";
import { FundoImagens } from "./FundoImagens";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  nome: string;
  cidade: string;
  anoFundacao: number;
  /** Primeiro ano da linha do tempo (pode ser diferente da fundação). */
  primeiroAno: number;
  frase: string;
  imagens: ImagemFundo[];
}

/**
 * Abertura: a tela inteira é uma fotografia antiga com as bordas queimadas.
 * As fotos se revezam devagar; o nome da igreja fica grande, embaixo, à esquerda.
 */
export function Hero({ nome, cidade, anoFundacao, primeiroAno, frase, imagens }: Props) {
  return (
    <section aria-labelledby="titulo-site" className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <FundoImagens imagens={imagens} intervalo={7000} prioridade legenda />
      {/* sombra que sobe do canto do título, para a letra ler bem sobre qualquer foto */}
      <div
        aria-hidden="true"
        className="so-tema absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_70%_at_10%_100%,rgba(16,10,6,0.88),rgba(16,10,6,0.35)_55%,transparent_80%)]"
      />
      <div aria-hidden="true" className="so-tema moldura-queimada z-0" />

      <div className="relative z-10 mx-auto w-full max-w-[96rem] px-6 pt-32 pb-[max(6rem,14svh)] sm:px-12 md:px-[clamp(3rem,10vw,11rem)]">
        <p className="sombra-texto max-w-md text-lg leading-snug text-[var(--tinta-dourada)] sm:text-xl">
          Arquivo da igreja em {cidade.replace(" — ", ", ")}, desde {anoFundacao}.
        </p>
        <h1
          id="titulo-site"
          className="tinta sombra-texto mt-4 max-w-[14ch] font-titulo text-[clamp(3.1rem,9.4vw,9.8rem)] leading-[0.92] tracking-[-0.01em] text-[var(--tinta-destaque)]"
        >
          {nome}
        </h1>
        <div className="mt-8 flex flex-col gap-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
          <p className="sombra-texto max-w-xl font-titulo text-[clamp(1.35rem,2.4vw,2rem)] leading-snug italic">{frase}</p>
          <a
            href="#linha"
            className="group sombra-texto inline-flex min-h-[48px] items-center gap-3 self-start text-lg text-tinta-ferro transition-colors duration-200 hover:text-brasa sm:self-auto"
          >
            Começar em {primeiroAno}
            <span className="grid h-12 w-12 place-items-center rounded-full border border-current/50 transition-transform duration-300 group-hover:translate-y-1">
              <ArrowDown aria-hidden="true" size={22} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
