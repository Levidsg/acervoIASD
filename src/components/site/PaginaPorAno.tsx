import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Galeria } from "@/components/evento/Galeria";
import { PlayerVideo } from "@/components/evento/PlayerVideo";
import { Documentos } from "@/components/evento/Documentos";
import { midiasPorAno, type TipoPagina } from "@/lib/dados";

const NOMES: Record<TipoPagina, { um: string; varios: string; vazio: string }> = {
  fotos: { um: "foto", varios: "fotos", vazio: "Ainda não há fotos publicadas." },
  videos: { um: "vídeo", varios: "vídeos", vazio: "Ainda não há vídeos publicados." },
  documentos: { um: "documento", varios: "documentos", vazio: "Ainda não há documentos publicados." },
};

/** Acervo de um tipo de mídia, separado por ano (sem linha do tempo). */
export async function PaginaPorAno({ tipo, titulo, descricao }: { tipo: TipoPagina; titulo: string; descricao: string }) {
  const grupos = await midiasPorAno(tipo);
  const total = grupos.reduce((n, g) => n + g.midias.length, 0);
  const nome = NOMES[tipo];

  return (
    <div className="pb-24">
      <header className="relative">
        <div aria-hidden="true" className="so-tema absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_60%_80%_at_20%_0%,rgba(217,130,43,0.16),transparent_70%)]" />
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-6 sm:pt-16">
          <p className="font-mao text-lg text-brasa">o acervo</p>
          <h1 className="tinta mt-2 font-titulo text-[clamp(3.2rem,9vw,6.5rem)] leading-none">{titulo}</h1>
          <p className="mt-4 max-w-2xl text-lg text-tinta-desbotada">
            {descricao}{" "}
            {total > 0 && (
              <>
                {total} {total === 1 ? nome.um : nome.varios} em {grupos.length} {grupos.length === 1 ? "ano" : "anos"}.
              </>
            )}
          </p>
          {grupos.length > 1 && (
            <nav aria-label="Ir para o ano" className="mt-8">
              <ul className="flex flex-wrap gap-2">
                {grupos.map((g) => (
                  <li key={g.ano}>
                    <a href={`#ano-${g.ano}`} className="botao botao-contorno !min-h-[44px] !px-4 font-titulo text-xl">
                      {g.ano}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      {grupos.length === 0 && <p className="mx-auto max-w-6xl px-4 py-16 text-lg text-tinta-desbotada">{nome.vazio}</p>}

      {grupos.map((g) => (
        <section key={g.ano} id={`ano-${g.ano}`} aria-labelledby={`titulo-ano-${g.ano}`} className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-sepia-cafe/35 pb-3">
            <h2 id={`titulo-ano-${g.ano}`} className="tinta font-titulo text-6xl leading-none sm:text-7xl">
              {g.ano}
              <span className="sr-only">
                {" "}
                — {g.midias.length} {g.midias.length === 1 ? nome.um : nome.varios}
              </span>
            </h2>
            <Link href={`/ano/${g.ano}`} className="inline-flex min-h-[44px] items-center gap-1.5 text-lg text-tinta-desbotada underline-offset-4 hover:text-brasa hover:underline">
              O que aconteceu em {g.ano} <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          {tipo === "fotos" && <Galeria fotos={g.midias} />}
          {tipo === "videos" && (
            <div className="grid gap-10 lg:grid-cols-2">
              {g.midias.map((v) => (
                <PlayerVideo key={v.id} video={v} />
              ))}
            </div>
          )}
          {tipo === "documentos" && <Documentos documentos={g.midias} />}
        </section>
      ))}
    </div>
  );
}
