import { embedExterno, formatarDuracao, urlArquivo, urlMidia, urlMiniatura } from "@/lib/midias";
import { BUCKET_PUBLICO } from "@/lib/config";
import type { Midia } from "@/lib/tipos";

/** Vídeo com moldura de projetor/TV antiga. */
export function PlayerVideo({ video }: { video: Midia }) {
  const externo = video.tipo === "video_externo";
  const embed = externo ? embedExterno(video.url_externa) : null;
  const src = externo ? null : urlMidia(video);
  const poster = urlMiniatura(video) ?? undefined;
  const legenda = urlArquivo(BUCKET_PUBLICO, video.legenda_caminho);
  return (
    <figure id={`midia-${video.id}`} className="scroll-mt-28">
      <div className="moldura-projetor">
        <div className="tela aspect-video">
          {externo ? (
            embed ? (
              <iframe
                src={embed}
                title={video.titulo}
                className="h-full w-full"
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <p className="p-6 text-[#ece6da]">
                Link de vídeo não reconhecido.{" "}
                <a className="underline" href={video.url_externa ?? "#"} target="_blank" rel="noopener noreferrer">
                  Abrir em outra aba
                </a>
              </p>
            )
          ) : (
            <video controls preload="metadata" poster={poster} className="h-full w-full" crossOrigin={legenda ? "anonymous" : undefined}>
              {src && <source src={src} type={video.mime_type ?? undefined} />}
              {legenda && <track kind="captions" src={legenda} srcLang="pt" label="Português" default />}
              Seu navegador não consegue reproduzir este vídeo.{" "}
              {src && <a href={src}>Baixe o arquivo</a>}
            </video>
          )}
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-titulo text-[1.25rem] leading-snug">{video.titulo}</span>
        {video.duracao_segundos ? <span className="font-ui text-[0.85rem] text-tinta-desbotada">Duração: {formatarDuracao(video.duracao_segundos)}</span> : null}
        {video.descricao && <span className="mt-1 block w-full text-tinta-desbotada">{video.descricao}</span>}
      </figcaption>
    </figure>
  );
}
