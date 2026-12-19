import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Galeria } from "@/components/evento/Galeria";
import { PlayerVideo } from "@/components/evento/PlayerVideo";
import { Documentos } from "@/components/evento/Documentos";
import { IndiceAnos } from "@/components/site/IndiceAnos";
import { midiasPorAno, type TipoPagina } from "@/lib/dados";

const NOMES: Record<TipoPagina, { um: string; varios: string; vazio: string }> = {
  fotos: { um: "foto", varios: "fotos", vazio: "Ainda não há fotos publicadas." },
  videos: { um: "vídeo", varios: "vídeos", vazio: "Ainda não há vídeos publicados." },
  documentos: { um: "documento", varios: "documentos", vazio: "Ainda não há documentos publicados." },
};

const margem = "px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]";

/**
 * Acervo de um tipo de mídia, separado por ano, como uma gaveta de arquivo:
 * o ano fica preso à esquerda enquanto as peças daquele ano passam à direita.
 */
export async function PaginaPorAno({ tipo, titulo, descricao }: { tipo: TipoPagina; titulo: string; descricao: string }) {
  const grupos = await midiasPorAno(tipo);
  const total = grupos.reduce((n, g) => n + g.midias.length, 0);
  const nome = NOMES[tipo];
  const qtd = (n: number) => `${n} ${n === 1 ? nome.um : nome.varios}`;

  return (
    <div className="pb-24">
      <header className={`mx-auto grid max-w-[96rem] gap-6 pt-12 pb-10 sm:pt-20 lg:grid-cols-[auto_minmax(0,28rem)] lg:items-end lg:justify-between ${margem}`}>
        <h1 className="tinta font-titulo text-[clamp(4.2rem,14vw,11rem)] leading-[0.85] text-[var(--tinta-destaque)]">{titulo}</h1>
        <div className="text-lg text-tinta-desbotada lg:pb-3">
          <p>{descricao}</p>
          {total > 0 && (
            <p className="mt-2 text-tinta-ferro">
              {qtd(total)}, de {grupos[0].ano} a {grupos[grupos.length - 1].ano}.
            </p>
          )}
        </div>
      </header>

      {grupos.length > 1 && <IndiceAnos anos={grupos.map((g) => g.ano)} />}

      {grupos.length === 0 && <p className={`mx-auto max-w-[96rem] py-16 text-lg text-tinta-desbotada ${margem}`}>{nome.vazio}</p>}

      {grupos.map((g) => (
        <section
          key={g.ano}
          id={`ano-${g.ano}`}
          aria-labelledby={`titulo-ano-${g.ano}`}
          className={`mx-auto grid max-w-[96rem] scroll-mt-[124px] gap-x-12 gap-y-6 border-b border-sepia-cafe/20 py-14 last:border-b-0 lg:grid-cols-[minmax(13rem,0.3fr)_1fr] lg:py-20 ${margem}`}
        >
          <div className="lg:sticky lg:top-[150px] lg:self-start">
            <h2 id={`titulo-ano-${g.ano}`} className="tinta font-titulo text-[clamp(4.5rem,10vw,8.5rem)] leading-[0.85] text-[var(--tinta-destaque)]">
              {g.ano}
            </h2>
            <p className="mt-3 text-lg text-tinta-desbotada">{qtd(g.midias.length)}</p>
            <Link href={`/ano/${g.ano}`} className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-lg text-brasa underline-offset-4 hover:underline">
              O que aconteceu em {g.ano} <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          <div className="min-w-0">
            {tipo === "fotos" && <Galeria fotos={g.midias} />}
            {tipo === "videos" && (
              <div className={`grid gap-10 ${g.midias.length > 1 ? "xl:grid-cols-2" : "max-w-4xl"}`}>
                {g.midias.map((v) => (
                  <PlayerVideo key={v.id} video={v} />
                ))}
              </div>
            )}
            {tipo === "documentos" && <Documentos documentos={g.midias} />}
          </div>
        </section>
      ))}
    </div>
  );
}
