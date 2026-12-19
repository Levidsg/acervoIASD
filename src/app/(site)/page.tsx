import { Hero } from "@/components/inicio/Hero";
import { LinhaDosAnos } from "@/components/inicio/LinhaDosAnos";
import { anosDaLinha } from "@/lib/dados";
import { igreja } from "@/lib/config";
import type { ImagemFundo } from "@/lib/tipos";

export const revalidate = 300;

/** Até 8 fotos de anos diferentes, espalhadas pela história, para o fundo da abertura. */
function escolherImagensHero(anos: Awaited<ReturnType<typeof anosDaLinha>>): ImagemFundo[] {
  const comFundo = anos.filter((a) => a.fundo);
  const passo = Math.max(1, Math.ceil(comFundo.length / 8));
  return comFundo
    .filter((_, i) => i % passo === 0)
    .slice(0, 8)
    .map((a) => ({ ...a.fundo!, legenda: `${a.ano}${a.fundo!.legenda ? ` · ${a.fundo!.legenda}` : ""}` }));
}

export default async function Inicio() {
  const anos = await anosDaLinha();
  return (
    <>
      <Hero
        nome={igreja.nome}
        cidade={igreja.cidade}
        anoFundacao={igreja.anoFundacao}
        primeiroAno={anos[0]?.ano ?? igreja.anoFundacao}
        frase={igreja.frase}
        imagens={escolherImagensHero(anos)}
      />
      <LinhaDosAnos anos={anos} />
    </>
  );
}
