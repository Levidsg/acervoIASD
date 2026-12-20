import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { ConteudoRico } from "./ConteudoRico";
import { Galeria } from "./Galeria";
import { PlayerVideo } from "./PlayerVideo";
import { PlayerAudio } from "./PlayerAudio";
import { Documentos } from "./Documentos";
import { Compartilhar } from "./Compartilhar";
import { anoDe, formatarData, tomDaEpoca } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import type { EventoCompleto } from "@/lib/tipos";

interface Vizinho {
  titulo: string;
  slug: string;
  data_inicio: string;
}

export function EventoView({
  evento,
  anterior,
  proximo,
  previa = false,
  embutido = false,
}: {
  evento: EventoCompleto;
  anterior?: Vizinho | null;
  proximo?: Vizinho | null;
  previa?: boolean;
  /** Dentro da página do ano: o título vira h2 e some a navegação própria. */
  embutido?: boolean;
}) {
  const fotos = evento.midias.filter((m) => m.tipo === "imagem");
  const videos = evento.midias.filter((m) => m.tipo === "video" || m.tipo === "video_externo");
  const documentos = evento.midias.filter((m) => m.tipo === "documento");
  const audios = evento.midias.filter((m) => m.tipo === "audio");
  const ano = anoDe(evento.data_inicio);
  const capa = evento.capa && evento.capa.tipo === "imagem" ? evento.capa : null;
  const capaUrl = capa ? urlMiniatura(capa, true) : null;
  const Titulo = embutido ? "h2" : "h1";
  const Secao = embutido ? "h3" : "h2";
  const sufixo = embutido ? `-${evento.id}` : "";

  const linkTrilha = "inline-flex min-h-[44px] items-center gap-1.5 font-ui text-[0.9rem] text-tinta-desbotada hover:text-tinta-ferro";

  return (
    <article
      className={`px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)] ${embutido ? "pt-16" : "pt-8 sm:pt-14"}`}
      style={{ "--sepia": tomDaEpoca(ano) } as React.CSSProperties}
    >
      {!embutido && (
        <nav aria-label="Trilha" className="mb-6 flex flex-wrap gap-x-6">
          <Link href={`/ano/${ano}`} className={linkTrilha}>
            <ArrowLeft aria-hidden="true" size={16} /> Tudo de {ano}
          </Link>
          <Link href={`/#ano-${ano}`} className={linkTrilha}>
            Linha do tempo
          </Link>
        </nav>
      )}

      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <header className="max-w-[40rem]">
          <p className="font-ui text-[0.9rem] text-[var(--tinta-dourada)]">{formatarData(evento.data_inicio, evento.precisao_data)}</p>
          <Titulo className="mt-2 font-titulo text-[clamp(2.1rem,3.6vw,3.2rem)] leading-[1.08] font-light tracking-[-0.01em]">{evento.titulo}</Titulo>
          {evento.categorias.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Categorias">
              {evento.categorias.map((c) => (
                <li key={c.id} className="inline-flex min-h-[28px] items-center rounded-full border border-[var(--linha)] px-3 font-ui text-[0.8rem] text-tinta-desbotada">
                  {c.nome}
                </li>
              ))}
            </ul>
          )}
          {evento.resumo && <p className="mt-6 font-titulo text-[1.3rem] leading-snug text-tinta-ferro/85 italic">{evento.resumo}</p>}
        </header>

        {capaUrl && capa && (
          <figure className="grupo-foto lg:row-span-2">
            <div className="relative overflow-hidden rounded-[2px] bg-fuligem" style={{ aspectRatio: capa.largura && capa.altura ? capa.largura / capa.altura : 4 / 3 }}>
              <Imagem src={capaUrl} alt={capa.texto_alternativo || ""} fill priority={!embutido} sizes="(min-width: 1024px) 45vw, 92vw" className="foto-epoca object-cover" />
            </div>
            {(capa.titulo || capa.creditos) && (
              <figcaption className="mt-2.5 font-ui text-[0.82rem] leading-snug text-tinta-desbotada">
                {capa.titulo}
                {capa.creditos && <span className="block">{capa.creditos}</span>}
              </figcaption>
            )}
          </figure>
        )}

        <div className="max-w-[40rem]">
          <ConteudoRico doc={evento.conteudo} />
          {!previa && (
            <div className="mt-8">
              <Compartilhar titulo={evento.titulo} texto={evento.resumo ?? undefined} caminho={embutido ? `/evento/${evento.slug}` : undefined} />
            </div>
          )}
        </div>
      </div>

      {fotos.length > 0 && (
        <section aria-labelledby={`titulo-fotos${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-fotos${sufixo}`} className="mb-6 font-ui text-[0.95rem] font-medium text-tinta-ferro">Fotografias</Secao>
          <Galeria fotos={fotos} />
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby={`titulo-videos${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-videos${sufixo}`} className="mb-6 font-ui text-[0.95rem] font-medium text-tinta-ferro">Vídeos</Secao>
          <div className="grid gap-10 lg:grid-cols-2">
            {videos.map((v) => (
              <PlayerVideo key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {documentos.length > 0 && (
        <section aria-labelledby={`titulo-docs${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-docs${sufixo}`} className="mb-6 font-ui text-[0.95rem] font-medium text-tinta-ferro">Documentos</Secao>
          <Documentos documentos={documentos} />
        </section>
      )}

      {audios.length > 0 && (
        <section aria-labelledby={`titulo-audios${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-audios${sufixo}`} className="mb-6 font-ui text-[0.95rem] font-medium text-tinta-ferro">Gravações</Secao>
          <div className="grid gap-5 md:grid-cols-2">
            {audios.map((a) => (
              <PlayerAudio key={a.id} audio={a} />
            ))}
          </div>
        </section>
      )}

      {!embutido && (anterior || proximo) && (
        <nav aria-label="Outros acontecimentos" className="mt-20 grid gap-6 border-t border-[var(--linha)] pt-8 sm:grid-cols-2">
          {anterior ? (
            <Link href={`/evento/${anterior.slug}`} className="group flex min-h-[44px] flex-col py-2">
              <span className="inline-flex items-center gap-1.5 font-ui text-[0.85rem] text-tinta-desbotada">
                <ArrowLeft aria-hidden="true" size={15} /> Anterior, {anoDe(anterior.data_inicio)}
              </span>
              <span className="mt-1 font-titulo text-[1.35rem] leading-snug transition-colors group-hover:text-lacre">{anterior.titulo}</span>
            </Link>
          ) : (
            <span />
          )}
          {proximo && (
            <Link href={`/evento/${proximo.slug}`} className="group flex min-h-[44px] flex-col py-2 sm:text-right">
              <span className="inline-flex items-center gap-1.5 font-ui text-[0.85rem] text-tinta-desbotada sm:justify-end">
                Próximo, {anoDe(proximo.data_inicio)} <ArrowRight aria-hidden="true" size={15} />
              </span>
              <span className="mt-1 font-titulo text-[1.35rem] leading-snug transition-colors group-hover:text-lacre">{proximo.titulo}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
