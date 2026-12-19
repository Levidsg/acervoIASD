import { Carimbo } from "@/components/papel/Carimbo";
import { Folha } from "@/components/papel/Folha";
import { ManchaCafe } from "@/components/papel/ManchaCafe";

interface Props {
  nome: string;
  cidade: string;
  anoFundacao: number;
  anoAtual: number;
  frase: string;
  decadas: number[];
}

export function Abertura({ nome, cidade, anoFundacao, anoAtual, frase, decadas }: Props) {
  return (
    <section className="px-4 pt-8 pb-4 sm:pt-12" aria-labelledby="titulo-site">
      <div className="mx-auto max-w-3xl">
        <div className="origin-top animate-desenrolar">
          <Folha semente="abertura" classeInterna="px-5 py-10 text-center sm:px-14 sm:py-14">
            <ManchaCafe semente="abertura-2" />
            <p className="relative -rotate-2 font-mao text-lg text-sepia-cafe">a nossa história</p>
            <h1 id="titulo-site" className="tinta relative mt-4 font-titulo text-[2.6rem] leading-[1.05] text-tinta-ferro sm:text-7xl">
              {nome}
            </h1>
            <p className="sr-only">
              De {anoFundacao} a {anoAtual}
            </p>
            <div className="relative mt-6 flex items-center justify-center gap-3 sm:gap-6" aria-hidden="true">
              <Carimbo texto={anoFundacao} rotulo="fundação" rotacao={-4} tamanho={104} />
              <span className="font-titulo text-3xl text-sepia-cafe">—</span>
              <Carimbo texto={anoAtual} rotulo="hoje" rotacao={3} tamanho={104} cor="tinta-ferro" />
            </div>
            <p className="relative mt-6 font-titulo text-[1.4rem] italic text-tinta-ferro sm:text-2xl">{frase}</p>
            <p className="relative mt-2 text-tinta-desbotada">{cidade}</p>
          </Folha>
          {/* rolo do pergaminho */}
          <div
            aria-hidden="true"
            className="decorativo mx-auto -mt-2 h-4 w-[96%] rounded-full shadow-leve"
            style={{ background: "linear-gradient(180deg,#c9ab7c,#8a5a2b 55%,#5e3c1c)" }}
          />
        </div>

        {decadas.length > 0 && (
          <nav aria-label="Ir para a década" className="mt-8">
            <p className="mb-2 text-center text-tinta-desbotada">Ir direto para a década:</p>
            <ul className="flex flex-wrap justify-center gap-2">
              {decadas.map((d) => (
                <li key={d}>
                  <a
                    href={`#decada-${d}`}
                    className="tira flex min-h-[44px] min-w-[72px] items-center justify-center px-4 font-titulo text-xl text-tinta-ferro transition-transform duration-150 hover:-translate-y-0.5 hover:text-lacre"
                  >
                    {d}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  );
}
