import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Carimbo } from "@/components/papel/Carimbo";
import { Folha } from "@/components/papel/Folha";
import { ManchaCafe } from "@/components/papel/ManchaCafe";
import { Cantoneiras } from "@/components/papel/Cantoneiras";
import { Imagem } from "@/components/site/Imagem";
import { ConteudoRico } from "./ConteudoRico";
import { Galeria } from "./Galeria";
import { PlayerVideo } from "./PlayerVideo";
import { PlayerAudio } from "./PlayerAudio";
import { Documentos } from "./Documentos";
import { Compartilhar } from "./Compartilhar";
import { anoDe, formatarData } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import { geradorAleatorio, entre } from "@/lib/aleatorio";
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
}: {
  evento: EventoCompleto;
  anterior?: Vizinho | null;
  proximo?: Vizinho | null;
  previa?: boolean;
}) {
  const fotos = evento.midias.filter((m) => m.tipo === "imagem");
  const videos = evento.midias.filter((m) => m.tipo === "video" || m.tipo === "video_externo");
  const documentos = evento.midias.filter((m) => m.tipo === "documento");
  const audios = evento.midias.filter((m) => m.tipo === "audio");
  const ano = anoDe(evento.data_inicio);
  const rot = entre(geradorAleatorio(evento.id), -4, 4);
  const capa = evento.capa && evento.capa.tipo === "imagem" ? evento.capa : null;
  const capaUrl = capa ? urlMiniatura(capa, true) : null;

  return (
    <article className="mx-auto max-w-5xl px-4 pt-6 sm:pt-10">
      <nav aria-label="Trilha" className="mb-4">
        <Link href={`/#decada-${Math.floor(ano / 10) * 10}`} className="inline-flex min-h-[44px] items-center gap-2 text-tinta-desbotada underline-offset-4 hover:text-lacre hover:underline">
          <ArrowLeft aria-hidden="true" size={18} /> Voltar à linha do tempo
        </Link>
      </nav>

      <Folha semente={evento.id} classeInterna="px-5 py-8 sm:px-12 sm:py-12">
        <ManchaCafe semente={evento.id + "pagina"} />
        <header className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Carimbo texto={ano} rotacao={rot} tamanho={110} cor={evento.categorias[0]?.cor ?? "lacre"} />
          <div>
            <p className="text-lg text-tinta-desbotada">{formatarData(evento.data_inicio, evento.precisao_data)}</p>
            <h1 className="tinta font-titulo text-[2.3rem] leading-[1.08] sm:text-5xl">{evento.titulo}</h1>
            {evento.categorias.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Categorias">
                {evento.categorias.map((c) => (
                  <li key={c.id}>
                    <Link href={`/?categoria=${c.slug}#linha`} className="inline-flex min-h-[36px] items-center rounded-sm border border-sepia-cafe/40 px-2.5 text-[0.95rem] text-tinta-desbotada hover:border-lacre hover:text-lacre">
                      {c.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        {evento.resumo && <p className="relative mt-6 max-w-[68ch] font-titulo text-[1.35rem] italic leading-snug">{evento.resumo}</p>}

        {capaUrl && capa && (
          <figure className="grupo-foto relative mx-auto mt-8 max-w-3xl bg-papel-velho p-3 shadow-papel">
            <Cantoneiras />
            <div className="relative overflow-hidden" style={{ aspectRatio: capa.largura && capa.altura ? capa.largura / capa.altura : 4 / 3 }}>
              <Imagem src={capaUrl} alt={capa.texto_alternativo || ""} fill priority sizes="(min-width: 1024px) 760px, 92vw" className="foto-antiga object-cover" />
            </div>
            {(capa.titulo || capa.creditos) && (
              <figcaption className="pt-2 text-center">
                <span className="font-mao text-[0.95rem] text-sepia-cafe">{capa.titulo}</span>
                {capa.creditos && <span className="block text-[0.95rem] text-tinta-desbotada">{capa.creditos}</span>}
              </figcaption>
            )}
          </figure>
        )}

        <div className="relative mt-8">
          <ConteudoRico doc={evento.conteudo} />
        </div>

        {!previa && (
          <div className="relative mt-8">
            <Compartilhar titulo={evento.titulo} texto={evento.resumo ?? undefined} />
          </div>
        )}
      </Folha>

      {fotos.length > 0 && (
        <section aria-labelledby="titulo-fotos" className="mt-14">
          <h2 id="titulo-fotos" className="tinta mb-5 font-titulo text-3xl">Fotografias</h2>
          <Galeria fotos={fotos} />
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="titulo-videos" className="mt-14">
          <h2 id="titulo-videos" className="tinta mb-5 font-titulo text-3xl">Vídeos</h2>
          <div className="grid gap-10 lg:grid-cols-2">
            {videos.map((v) => (
              <PlayerVideo key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {documentos.length > 0 && (
        <section aria-labelledby="titulo-docs" className="mt-14">
          <h2 id="titulo-docs" className="tinta mb-2 font-titulo text-3xl">Documentos</h2>
          <Documentos documentos={documentos} />
        </section>
      )}

      {audios.length > 0 && (
        <section aria-labelledby="titulo-audios" className="mt-14">
          <h2 id="titulo-audios" className="tinta mb-5 font-titulo text-3xl">Gravações</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {audios.map((a) => (
              <PlayerAudio key={a.id} audio={a} />
            ))}
          </div>
        </section>
      )}

      {(anterior || proximo) && (
        <nav aria-label="Outros eventos" className="mt-16 grid gap-4 border-t border-sepia-cafe/30 pt-8 sm:grid-cols-2">
          {anterior ? (
            <Link href={`/evento/${anterior.slug}`} className="group flex min-h-[44px] flex-col rounded p-3 hover:bg-sepia-cafe/10">
              <span className="inline-flex items-center gap-1 text-tinta-desbotada">
                <ArrowLeft aria-hidden="true" size={18} /> Evento anterior · {anoDe(anterior.data_inicio)}
              </span>
              <span className="font-titulo text-xl group-hover:text-lacre">{anterior.titulo}</span>
            </Link>
          ) : (
            <span />
          )}
          {proximo && (
            <Link href={`/evento/${proximo.slug}`} className="group flex min-h-[44px] flex-col rounded p-3 text-right hover:bg-sepia-cafe/10">
              <span className="inline-flex items-center justify-end gap-1 text-tinta-desbotada">
                Próximo evento · {anoDe(proximo.data_inicio)} <ArrowRight aria-hidden="true" size={18} />
              </span>
              <span className="font-titulo text-xl group-hover:text-lacre">{proximo.titulo}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
