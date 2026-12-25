import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { ConteudoRico } from "./ConteudoRico";
import { Galeria } from "./Galeria";
import { PlayerVideo } from "./PlayerVideo";
import { PlayerAudio } from "./PlayerAudio";
import { Documentos } from "./Documentos";
import { Compartilhar } from "./Compartilhar";
import { AntesDepois } from "@/components/memorias/AntesDepois";
import { Depoimento } from "@/components/memorias/Depoimento";
import { listarPessoas, pessoasNasFotos } from "@/lib/memorias";
import { anoDe, formatarData, peliculaDaDecada, tomDaEpoca } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import type { EventoCompleto } from "@/lib/tipos";

interface Vizinho {
  titulo: string;
  slug: string;
  data_inicio: string;
}

export async function EventoView({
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
  const depoimentos = evento.midias.filter((m) => m.tipo === "audio" && m.depoimento);
  const audios = evento.midias.filter((m) => m.tipo === "audio" && !m.depoimento);
  const comparacoes = fotos.filter((m) => m.foto_atual);
  const [naFoto, pessoas] = await Promise.all([pessoasNasFotos(), depoimentos.length ? listarPessoas() : Promise.resolve([])]);
  const pessoaDe = (id: string | null | undefined) => (id ? (pessoas.find((p) => p.id === id) ?? null) : null);
  const ano = anoDe(evento.data_inicio);
  const capa = evento.capa && evento.capa.tipo === "imagem" ? evento.capa : null;
  const capaUrl = capa ? urlMiniatura(capa, true) : null;
  const Titulo = embutido ? "h2" : "h1";
  const Secao = embutido ? "h3" : "h2";
  const sufixo = embutido ? `-${evento.id}` : "";

  const margem = "px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]";

  const cor = peliculaDaDecada(ano);
  const data = formatarData(evento.data_inicio, evento.precisao_data);
  const categorias = evento.categorias.length > 0 && (
    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Categorias">
      {evento.categorias.map((c) => (
        <li key={c.id} className="secundario inline-flex min-h-[28px] items-center border border-current/40 px-3 font-ui text-[0.8rem]">
          {c.nome}
        </li>
      ))}
    </ul>
  );
  const foto = capaUrl && capa && (
    <Imagem
      src={capaUrl}
      alt={capa.texto_alternativo || ""}
      fill
      priority={!embutido}
      sizes={embutido ? "(min-width: 1024px) 45vw, 92vw" : "(min-width: 1024px) 55vw, 100vw"}
      className="foto-epoca object-cover"
    />
  );

  return (
    <article style={{ "--sepia": tomDaEpoca(ano) } as React.CSSProperties}>
      {embutido ? (
        <div className={`${margem} pt-20`}>
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <header className="max-w-[42rem]">
              
              <Titulo className="font-titulo text-[clamp(2.2rem,3.8vw,3.4rem)] leading-[1.04] font-medium tracking-[-0.015em] text-balance">
                {evento.titulo}
              </Titulo>
              <p className="mt-3 font-titulo text-[1.2rem] text-tinta-desbotada italic">{data}</p>
              {categorias}
              {evento.resumo && <p className="mt-6 font-titulo text-[1.35rem] leading-snug text-tinta-ferro/90 italic">{evento.resumo}</p>}
            </header>
            {foto && (
              <figure className="grupo-foto lg:row-span-2">
                <div className="relative overflow-hidden bg-fuligem" style={{ aspectRatio: capa!.largura && capa!.altura ? capa!.largura / capa!.altura : 4 / 3 }}>
                  {foto}
                </div>
                {capa!.creditos && <figcaption className="mt-2.5 font-ui text-[0.82rem] leading-snug text-tinta-desbotada">{capa!.creditos}</figcaption>}
              </figure>
            )}
            <div className="max-w-[42rem]">
              <ConteudoRico doc={evento.conteudo} />
              {!previa && (
                <div className="mt-8">
                  <Compartilhar titulo={evento.titulo} texto={evento.resumo ?? undefined} caminho={`/evento/${evento.slug}`} />
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* abertura do acontecimento: a cena (a capa) e a cartela com data e título */}
          <header className={`grid pt-[72px] ${foto ? "lg:min-h-[86svh] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}>
            {foto && <div className="so-tema relative isolate min-h-[42svh] overflow-hidden bg-fuligem lg:min-h-0">{foto}</div>}
            <div className="cartela p-3 sm:p-4 lg:p-5" style={{ "--pelicula": cor } as React.CSSProperties}>
              <div className="cartela-filete flex h-full flex-col justify-between gap-8 px-6 py-7 sm:px-10 sm:py-10 lg:px-[clamp(2rem,3.4vw,3.5rem)]">
                <nav aria-label="Trilha" className="flex flex-wrap gap-x-6">
                  <Link href={`/ano/${ano}`} className="secundario link-luz inline-flex min-h-[44px] items-center gap-1.5 font-ui text-[0.92rem] font-medium">
                    <ArrowLeft aria-hidden="true" size={16} /> Tudo de {ano}
                  </Link>
                  <Link href={`/#ano-${ano}`} className="secundario link-luz inline-flex min-h-[44px] items-center font-ui text-[0.92rem] font-medium">
                    Linha do tempo
                  </Link>
                </nav>
                <div>
                  
                  <Titulo className="font-titulo text-[clamp(2.4rem,4.4vw,4rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance">
                    {evento.titulo}
                  </Titulo>
                  <p className="secundario mt-3 font-titulo text-[1.25rem] italic">{data}</p>
                  {categorias}
                  {evento.resumo && <p className="mt-6 max-w-[38ch] font-titulo text-[clamp(1.2rem,1.6vw,1.45rem)] leading-snug italic">{evento.resumo}</p>}
                </div>
              </div>
            </div>
          </header>
          <div className={`${margem} pt-16`}>
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
              <div>
                <ConteudoRico doc={evento.conteudo} />
                {!previa && (
                  <div className="mt-8">
                    <Compartilhar titulo={evento.titulo} texto={evento.resumo ?? undefined} />
                  </div>
                )}
              </div>
              {capa?.creditos && <p className="font-ui text-[0.85rem] leading-snug text-tinta-desbotada lg:pt-2">Foto de abertura: {capa.creditos}</p>}
            </div>
          </div>
        </>
      )}

      <div className={margem}>
      {fotos.length > 0 && (
        <section aria-labelledby={`titulo-fotos${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-fotos${sufixo}`} className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Fotografias</Secao>
          <Galeria fotos={fotos} pessoas={naFoto} aceitaEnvio={!previa} />
        </section>
      )}

      {comparacoes.length > 0 && (
        <section aria-labelledby={`titulo-antes${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-antes${sufixo}`} className="mb-2 font-titulo text-[1.9rem] leading-none font-medium">Antes e depois</Secao>
          <p className="mb-7 max-w-[46ch] text-tinta-desbotada">Arraste a linha para comparar a foto antiga com o mesmo lugar hoje.</p>
          <div className="grid max-w-5xl gap-12">
            {comparacoes.map((m) => (
              <AntesDepois key={m.id} antiga={m} atual={m.foto_atual!} anoAntiga={m.data_original ? anoDe(m.data_original) : ano} />
            ))}
          </div>
        </section>
      )}

      {depoimentos.length > 0 && (
        <section aria-labelledby={`titulo-depoimentos${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-depoimentos${sufixo}`} className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Depoimentos</Secao>
          <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
            {depoimentos.map((d) => (
              <Depoimento key={d.id} audio={d} pessoa={pessoaDe(d.narrador_pessoa_id)} />
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby={`titulo-videos${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-videos${sufixo}`} className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Vídeos</Secao>
          <div className="grid gap-10 lg:grid-cols-2">
            {videos.map((v) => (
              <PlayerVideo key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {documentos.length > 0 && (
        <section aria-labelledby={`titulo-docs${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-docs${sufixo}`} className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Documentos</Secao>
          <Documentos documentos={documentos} />
        </section>
      )}

      {audios.length > 0 && (
        <section aria-labelledby={`titulo-audios${sufixo}`} className="mt-16 border-t border-[var(--linha)] pt-8">
          <Secao id={`titulo-audios${sufixo}`} className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Gravações</Secao>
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
              <span className="link-luz mt-1 self-start font-titulo text-[1.5rem] leading-snug">{anterior.titulo}</span>
            </Link>
          ) : (
            <span />
          )}
          {proximo && (
            <Link href={`/evento/${proximo.slug}`} className="group flex min-h-[44px] flex-col py-2 sm:text-right">
              <span className="inline-flex items-center gap-1.5 font-ui text-[0.85rem] text-tinta-desbotada sm:justify-end">
                Próximo, {anoDe(proximo.data_inicio)} <ArrowRight aria-hidden="true" size={15} />
              </span>
              <span className="link-luz mt-1 self-end font-titulo text-[1.5rem] leading-snug max-sm:self-start">{proximo.titulo}</span>
            </Link>
          )}
        </nav>
      )}
      </div>
    </article>
  );
}
