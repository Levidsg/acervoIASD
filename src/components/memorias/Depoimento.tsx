import Link from "next/link";
import { formatarDuracao, urlMidia } from "@/lib/midias";
import { anoDe } from "@/lib/datas";
import type { Midia } from "@/lib/tipos";

/**
 * Depoimento em áudio: quem conta em destaque, a gravação e a transcrição
 * (aberta com um clique, para quem não pode ou não quer ouvir).
 */
export function Depoimento({ audio, pessoa }: { audio: Midia; pessoa?: { nome: string; slug: string } | null }) {
  const src = urlMidia(audio);
  const nome = pessoa?.nome ?? audio.narrador;
  const ano = audio.data_original ? anoDe(audio.data_original) : null;
  return (
    <figure id={`midia-${audio.id}`} className="scroll-mt-28 border-t-2 border-tinta-ferro/80 pt-5">
      <blockquote className="font-titulo text-[clamp(1.35rem,2vw,1.7rem)] leading-snug italic text-balance">{audio.titulo}</blockquote>
      <figcaption className="mt-3 font-ui text-[0.92rem] text-tinta-desbotada">
        {nome &&
          (pessoa ? (
            <Link href={`/pessoa/${pessoa.slug}`} className="link-luz font-medium text-tinta-ferro">
              {nome}
            </Link>
          ) : (
            <span className="font-medium text-tinta-ferro">{nome}</span>
          ))}
        {[ano ? `gravado em ${ano}` : null, formatarDuracao(audio.duracao_segundos)].filter(Boolean).map((t) => (
          <span key={t}> · {t}</span>
        ))}
      </figcaption>
      {src && (
        <audio controls preload="none" className="mt-4 w-full" src={src}>
          <a href={src}>Baixar o áudio</a>
        </audio>
      )}
      {audio.descricao && <p className="mt-3 text-[0.95rem] text-tinta-desbotada">{audio.descricao}</p>}
      {audio.transcricao && (
        <details className="group mt-3">
          <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-ui text-[0.95rem] font-medium text-tinta-ferro underline decoration-current/40 underline-offset-4">
            <span className="group-open:hidden">Ler a transcrição</span>
            <span className="hidden group-open:inline">Esconder a transcrição</span>
          </summary>
          <p className="prosa mt-2 whitespace-pre-line text-[1.02rem] leading-relaxed">{audio.transcricao}</p>
        </details>
      )}
    </figure>
  );
}
