import { ChevronDown } from "lucide-react";
import { FundoImagens } from "./FundoImagens";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  nome: string;
  cidade: string;
  anoFundacao: number;
  anoAtual: number;
  frase: string;
  imagens: ImagemFundo[];
}

/** Abertura em tela cheia: fotos antigas se revezando ao fundo e o nome da igreja em destaque. */
export function Hero({ nome, cidade, anoFundacao, anoAtual, frase, imagens }: Props) {
  return (
    <section aria-labelledby="titulo-site" className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden">
      <FundoImagens imagens={imagens} intervalo={7000} prioridade legenda />
      <div aria-hidden="true" className="so-tema vinheta absolute inset-0 -z-10" />
      <div aria-hidden="true" className="so-tema esvai-baixo absolute inset-x-0 bottom-0 -z-10 h-1/2" />

      <div className="mx-auto max-w-6xl px-5 pt-28 pb-32 text-center">
        <p className="font-mao text-xl text-brasa sm:text-2xl">a nossa história</p>
        <h1 id="titulo-site" className="tinta sombra-texto mt-5 font-titulo text-[clamp(2.9rem,8.6vw,7.6rem)] leading-[0.98] text-balance">
          {nome}
        </h1>
        <p className="sombra-texto mt-8 flex items-center justify-center gap-5 font-titulo text-[clamp(1.9rem,4.4vw,3.4rem)] text-[var(--tinta-dourada)]">
          <span className="sr-only">De </span>
          <span>{anoFundacao}</span>
          <span aria-hidden="true" className="h-px w-14 bg-current opacity-70 sm:w-28" />
          <span className="sr-only"> a </span>
          <span>{anoAtual}</span>
        </p>
        <p className="sombra-texto mx-auto mt-6 max-w-2xl font-titulo text-[clamp(1.3rem,2.5vw,2rem)] italic leading-snug">{frase}</p>
        <p className="sombra-texto mt-2 text-lg text-tinta-desbotada">{cidade}</p>
        <a
          href="#linha"
          className="sombra-texto mt-14 inline-flex min-h-[44px] flex-col items-center gap-1 rounded px-4 py-2 text-lg text-tinta-ferro transition-colors duration-200 hover:text-brasa"
        >
          Percorrer a história
          <ChevronDown aria-hidden="true" size={30} className="animate-bounce" />
        </a>
      </div>
    </section>
  );
}
