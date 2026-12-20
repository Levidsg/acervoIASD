import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Galeria } from "@/components/evento/Galeria";
import { PlayerVideo } from "@/components/evento/PlayerVideo";
import { Documentos } from "@/components/evento/Documentos";
import { IndiceAnos } from "@/components/site/IndiceAnos";
import { Esmaecer } from "@/components/movimento/Esmaecer";
import { tomDaEpoca } from "@/lib/datas";
import { midiasPorAno, type TipoPagina } from "@/lib/dados";

const NOMES: Record<TipoPagina, { um: string; varios: string; vazio: string }> = {
  fotos: { um: "foto", varios: "fotos", vazio: "Ainda não há fotos publicadas." },
  videos: { um: "vídeo", varios: "vídeos", vazio: "Ainda não há vídeos publicados." },
  documentos: { um: "documento", varios: "documentos", vazio: "Ainda não há documentos publicados." },
};

const margem = "px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]";

/**
 * Acervo de um tipo de mídia, separado por ano: o ano fica preso à esquerda
 * enquanto as peças daquele ano passam à direita, cada uma com o tom da época.
 */
export async function PaginaPorAno({ tipo, titulo, descricao }: { tipo: TipoPagina; titulo: string; descricao: string }) {
  const grupos = await midiasPorAno(tipo);
  const total = grupos.reduce((n, g) => n + g.midias.length, 0);
  const nome = NOMES[tipo];
  const qtd = (n: number) => `${n} ${n === 1 ? nome.um : nome.varios}`;

  return (
    <div className="pb-24">
      <header className={`grid gap-6 pt-14 pb-12 sm:pt-20 lg:grid-cols-[auto_minmax(0,26rem)] lg:items-end lg:justify-between ${margem}`}>
        <h1 className="font-titulo text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-light tracking-[-0.015em] text-[var(--tinta-destaque)]">{titulo}</h1>
        <div className="text-[1.08rem] text-tinta-desbotada lg:pb-2">
          <p>{descricao}</p>
          {total > 0 && (
            <p className="mt-2 font-ui text-[0.9rem] text-tinta-ferro">
              {qtd(total)}, de {grupos[0].ano} a {grupos[grupos.length - 1].ano}.
            </p>
          )}
        </div>
      </header>

      {grupos.length > 1 && <IndiceAnos anos={grupos.map((g) => g.ano)} />}

      {grupos.length === 0 && <p className={`py-16 text-lg text-tinta-desbotada ${margem}`}>{nome.vazio}</p>}

      {grupos.map((g) => (
        <Esmaecer
          key={g.ano}
          como="section"
          id={`ano-${g.ano}`}
          aria-labelledby={`titulo-ano-${g.ano}`}
          className={`scroll-mt-[128px] border-b border-[var(--linha)] py-14 last:border-b-0 lg:py-20 ${margem}`}
          classeInterna="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(12rem,0.28fr)_1fr]"
          style={{ "--sepia": tomDaEpoca(g.ano) } as React.CSSProperties}
        >
          <div className="lg:sticky lg:top-[150px] lg:self-start">
            <h2 id={`titulo-ano-${g.ano}`} className="font-titulo text-[clamp(3.2rem,6vw,5.5rem)] leading-[0.9] font-light text-[var(--tinta-destaque)] [font-variant-numeric:lining-nums]">
              {g.ano}
            </h2>
            <p className="mt-3 font-ui text-[0.9rem] text-tinta-desbotada">{qtd(g.midias.length)}</p>
            <Link href={`/ano/${g.ano}`} className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 font-ui text-[0.9rem] font-medium text-lacre underline-offset-4 hover:underline">
              O que aconteceu em {g.ano} <ArrowRight aria-hidden="true" size={15} />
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
        </Esmaecer>
      ))}
    </div>
  );
}
