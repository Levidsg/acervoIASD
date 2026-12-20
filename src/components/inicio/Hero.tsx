import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { FundoImagens } from "./FundoImagens";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  nome: string;
  /** Primeiro ano da linha do tempo. */
  primeiroAno: number;
  frase: string;
  imagens: ImagemFundo[];
}

/**
 * Abertura: fotos de vários anos se revezam devagar, cada uma com o tom da sua época.
 * O texto fica embaixo, à esquerda; à direita, o ano da foto que está na tela.
 */
export function Hero({ nome, primeiroAno, frase, imagens }: Props) {
  return (
    <section aria-labelledby="titulo-site" className="abertura relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <FundoImagens imagens={imagens} intervalo={6500} prioridade legenda />
      {/* leitura do texto à esquerda e passagem suave para a linha do tempo embaixo */}
      <div
        aria-hidden="true"
        className="so-tema pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(26,22,18,0.82)_0%,rgba(26,22,18,0.45)_45%,rgba(26,22,18,0)_75%)]"
      />
      <div
        aria-hidden="true"
        className="so-tema pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-[linear-gradient(to_bottom,rgba(26,22,18,0),#1a1612)]"
      />

      <div className="relative z-10 w-full px-6 pt-36 pb-28 sm:px-12 sm:pb-24 lg:px-[clamp(3rem,7vw,8rem)]">
        <div data-entrada className="max-w-[40rem]">
          <h1 id="titulo-site" className="font-titulo text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.04] font-light tracking-[-0.012em] text-[var(--tinta-destaque)]">
            {nome}
          </h1>
          <p className="mt-5 max-w-[32rem] text-[clamp(1.08rem,1.35vw,1.25rem)] leading-relaxed text-tinta-ferro/85">
            {frase}. Fotos, vídeos e documentos de {primeiroAno} até hoje, guardados ano a ano.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#linha" className="botao botao-lacre group">
              Começar em {primeiroAno}
              <ArrowDown aria-hidden="true" size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <Link
              href="/fotos"
              className="inline-flex min-h-[44px] items-center font-ui text-[0.95rem] font-medium text-tinta-ferro underline decoration-tinta-ferro/35 underline-offset-[6px] transition-colors hover:decoration-[var(--tinta-dourada)]"
            >
              Ver todas as fotos
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
