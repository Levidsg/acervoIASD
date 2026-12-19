import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Carimbo } from "@/components/papel/Carimbo";
import { Folha } from "@/components/papel/Folha";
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
  const rot = entre(geradorAleatorio(evento.id), -4, 4);
  const capa = evento.capa && evento.capa.tipo === "imagem" ? evento.capa : null;
  const capaUrl = capa ? urlMiniatura(capa, true) : null;
  const Titulo = embutido ? "h2" : "h1";
  const Secao = embutido ? "h3" : "h2";
  const sufixo = embutido ? `-${evento.id}` : "";

  return (
    <article className={`mx-auto max-w-5xl px-4 ${embutido ? "pt-10" : "pt-6 sm:pt-10"}`}>
      {!embutido && (
        <nav aria-label="Trilha" className="mb-4 flex flex-wrap gap-x-6">
          <Link href={`/ano/${ano}`} className="inline-flex min-h-[44px] items-center gap-2 text-tinta-desbotada underline-offset-4 hover:text-brasa hover:underline">
            <ArrowLeft aria-hidden="true" size={18} /> Tudo de {ano}
          </Link>
          <Link href={`/#ano-${ano}`} className="inline-flex min-h-[44px] items-center gap-2 text-tinta-desbotada underline-offset-4 hover:text-brasa hover:underline">
            Linha do tempo
          </Link>
        </nav>
      )}

      <Folha classeInterna="px-4 py-6 sm:px-10 sm:py-10">
        
        <header className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Carimbo texto={ano} rotacao={rot} tamanho={110} cor={evento.categorias[0]?.cor ?? "lacre"} />
          <div>
            <p className="text-lg text-tinta-desbotada">{formatarData(evento.data_inicio, evento.precisao_data)}</p>
            <Titulo className="tinta font-titulo text-[2.3rem] leading-[1.08] sm:text-5xl">{evento.titulo}</Titulo>
            {evento.categorias.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Categorias">
                {evento.categorias.map((c) => (
                  <li key={c.id} className="inline-flex min-h-[32px] items-center rounded-sm border border-sepia-cafe/40 px-2.5 text-[0.95rem] text-tinta-desbotada">
                    {c.nome}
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
            <Compartilhar titulo={evento.titulo} texto={evento.resumo ?? undefined} caminho={embutido ? `/evento/${evento.slug}` : undefined} />
          </div>
        )}
      </Folha>

      {fotos.length > 0 && (
        <section aria-labelledby={`titulo-fotos${sufixo}`} className="mt-14">
          <Secao id={`titulo-fotos${sufixo}`} className="tinta mb-5 font-titulo text-3xl">Fotografias</Secao>
          <Galeria fotos={fotos} />
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby={`titulo-videos${sufixo}`} className="mt-14">
          <Secao id={`titulo-videos${sufixo}`} className="tinta mb-5 font-titulo text-3xl">Vídeos</Secao>
          <div className="grid gap-10 lg:grid-cols-2">
            {videos.map((v) => (
              <PlayerVideo key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {documentos.length > 0 && (
        <section aria-labelledby={`titulo-docs${sufixo}`} className="mt-14">
          <Secao id={`titulo-docs${sufixo}`} className="tinta mb-2 font-titulo text-3xl">Documentos</Secao>
          <Documentos documentos={documentos} />
        </section>
      )}

      {audios.length > 0 && (
        <section aria-labelledby={`titulo-audios${sufixo}`} className="mt-14">
          <Secao id={`titulo-audios${sufixo}`} className="tinta mb-5 font-titulo text-3xl">Gravações</Secao>
          <div className="grid gap-5 md:grid-cols-2">
            {audios.map((a) => (
              <PlayerAudio key={a.id} audio={a} />
            ))}
          </div>
        </section>
      )}

      {!embutido && (anterior || proximo) && (
        <nav aria-label="Outros eventos" className="mt-16 grid gap-4 border-t border-sepia-cafe/30 pt-8 sm:grid-cols-2">
          {anterior ? (
            <Link href={`/evento/${anterior.slug}`} className="group flex min-h-[44px] flex-col rounded p-3 hover:bg-sepia-cafe/10">
              <span className="inline-flex items-center gap-1 text-tinta-desbotada">
                <ArrowLeft aria-hidden="true" size={18} /> Evento anterior · {anoDe(anterior.data_inicio)}
              </span>
              <span className="font-titulo text-xl group-hover:text-brasa">{anterior.titulo}</span>
            </Link>
          ) : (
            <span />
          )}
          {proximo && (
            <Link href={`/evento/${proximo.slug}`} className="group flex min-h-[44px] flex-col rounded p-3 text-right hover:bg-sepia-cafe/10">
              <span className="inline-flex items-center justify-end gap-1 text-tinta-desbotada">
                Próximo evento · {anoDe(proximo.data_inicio)} <ArrowRight aria-hidden="true" size={18} />
              </span>
              <span className="font-titulo text-xl group-hover:text-brasa">{proximo.titulo}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
