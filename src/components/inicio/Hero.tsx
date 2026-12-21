import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { FundoImagens } from "./FundoImagens";
import { Revelacao } from "./Revelacao";
import type { ImagemFundo } from "@/lib/tipos";

interface Props {
  nome: string;
  /** Primeiro ano da linha do tempo. */
  primeiroAno: number;
  frase: string;
  imagens: ImagemFundo[];
}

/**
 * Abertura do acervo: na primeira visita, o monograma IASD recortado numa folha de papel
 * antigo revela a primeira foto e cresce até mostrar a página (ver Revelacao). Depois, as fotos de vários
 * anos se dissolvem uma na outra, cada uma com o tom da sua época. O título fica embaixo
 * à esquerda; à direita, o ano da cena que está na tela.
 */
export function Hero({ nome, primeiroAno, frase, imagens }: Props) {
  return (
    <Revelacao aria-labelledby="titulo-site" className="abertura relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <FundoImagens imagens={imagens} intervalo={7000} prioridade legenda abertura />
      {/* leitura do texto embaixo à esquerda e passagem para a sala escura */}
      <div
        aria-hidden="true"
        className="so-tema pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(14,12,10,0.8)_0%,rgba(14,12,10,0.35)_50%,rgba(14,12,10,0)_78%)]"
      />
      <div
        aria-hidden="true"
        className="so-tema pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-[linear-gradient(to_bottom,rgba(14,12,10,0),#0e0c0a)]"
      />

      <div className="relative z-10 w-full px-6 pt-36 pb-24 sm:px-12 sm:pb-20 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="titulo-entra max-w-[52rem]">
          <h1
            id="titulo-site"
            data-revela="titulo"
            className="font-titulo text-[clamp(2.5rem,5.2vw,4.9rem)] leading-[0.98] font-medium tracking-[-0.025em] text-balance text-[var(--tinta-destaque)]"
          >
            {nome}
          </h1>
          <p data-revela="depois" className="mt-6 max-w-[34rem] text-[clamp(1.08rem,1.3vw,1.25rem)] leading-relaxed text-tinta-ferro/90">
            <span className="font-titulo text-[1.15em] italic">{frase}.</span> Fotos, vídeos e documentos de {primeiroAno} até
            hoje, ano a ano.
          </p>
          <div data-revela="depois" className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href="#linha" className="botao botao-lacre group">
              Começar em {primeiroAno}
              <ArrowDown aria-hidden="true" size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <Link href="/fotos" className="link-luz inline-flex min-h-[44px] items-center font-ui text-[0.98rem] font-medium text-tinta-ferro">
              Ver todas as fotos
            </Link>
          </div>
        </div>
      </div>
    </Revelacao>
  );
}
