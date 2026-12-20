import { AudioLines } from "lucide-react";
import { formatarDuracao, urlMidia } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
import type { Midia } from "@/lib/tipos";

export function PlayerAudio({ audio }: { audio: Midia }) {
  const src = urlMidia(audio);
  return (
    <figure id={`midia-${audio.id}`} className="ficha scroll-mt-28 p-4 sm:p-5">
      <figcaption className="mb-3 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--linha)] text-lacre" aria-hidden="true">
          <AudioLines size={22} />
        </span>
        <span>
          <span className="block font-titulo text-[1.2rem] leading-snug">{audio.titulo}</span>
          <span className="font-ui text-[0.85rem] text-tinta-desbotada">
            {[formatarDataSimples(audio.data_original), formatarDuracao(audio.duracao_segundos), audio.creditos].filter(Boolean).join(" · ")}
          </span>
        </span>
      </figcaption>
      {src && (
        <audio controls preload="none" className="w-full" src={src}>
          <a href={src}>Baixar áudio</a>
        </audio>
      )}
      {audio.descricao && <p className="mt-2 text-[0.95rem] text-tinta-desbotada">{audio.descricao}</p>}
    </figure>
  );
}
