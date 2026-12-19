import { AudioLines } from "lucide-react";
import { formatarDuracao, urlMidia } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
import type { Midia } from "@/lib/tipos";

export function PlayerAudio({ audio }: { audio: Midia }) {
  const src = urlMidia(audio);
  return (
    <figure id={`midia-${audio.id}`} className="ficha scroll-mt-24 rounded-sm p-4 sm:p-5">
      <figcaption className="mb-3 flex items-start gap-3">
        <span className="decorativo grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-sepia-cafe text-sepia-cafe" aria-hidden="true">
          <AudioLines size={22} />
        </span>
        <span>
          <span className="block font-titulo text-xl leading-tight">{audio.titulo}</span>
          <span className="text-[0.95rem] text-tinta-desbotada">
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
