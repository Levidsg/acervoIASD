import { AudioLines, Camera, FileText, Film } from "lucide-react";
import type { ContagemMidias as Contagem } from "@/lib/tipos";

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export function ContagemMidias({ contagem }: { contagem: Contagem }) {
  const itens = [
    { n: contagem.fotos, Icone: Camera, texto: plural(contagem.fotos, "foto", "fotos") },
    { n: contagem.videos, Icone: Film, texto: plural(contagem.videos, "vídeo", "vídeos") },
    { n: contagem.documentos, Icone: FileText, texto: plural(contagem.documentos, "documento", "documentos") },
    { n: contagem.audios, Icone: AudioLines, texto: plural(contagem.audios, "áudio", "áudios") },
  ].filter((i) => i.n > 0);
  if (!itens.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 font-ui text-[0.85rem] text-tinta-desbotada">
      {itens.map(({ n, Icone, texto }) => (
        <li key={texto} className="inline-flex items-center gap-1.5">
          <Icone aria-hidden="true" size={16} strokeWidth={1.7} />
          <span className="sr-only">{texto}</span>
          <span aria-hidden="true">{n}</span>
        </li>
      ))}
    </ul>
  );
}
