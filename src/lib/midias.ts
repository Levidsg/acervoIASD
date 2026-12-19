import { supabaseUrl, BUCKET_PUBLICO } from "./config";
import type { Midia, TipoMidia } from "./tipos";

type ComArquivo = Pick<Midia, "bucket" | "caminho_storage">;

/** Caminhos que começam com "/" são arquivos locais em /public (dados de exemplo). */
export function urlArquivo(bucket: string | null, caminho: string | null) {
  if (!caminho) return null;
  if (caminho.startsWith("/") || caminho.startsWith("http")) return caminho;
  return `${supabaseUrl}/storage/v1/object/public/${bucket || BUCKET_PUBLICO}/${caminho
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export function urlMidia(m: ComArquivo) {
  return urlArquivo(m.bucket, m.caminho_storage);
}

/** Miniaturas e capas ficam sempre no bucket público de mídias. */
export function urlMiniatura(
  m: Pick<Midia, "tipo" | "bucket" | "caminho_storage" | "miniatura_caminho" | "miniatura_grande_caminho">,
  grande = false,
) {
  const caminho = grande ? m.miniatura_grande_caminho || m.miniatura_caminho : m.miniatura_caminho;
  if (caminho) return urlArquivo(BUCKET_PUBLICO, caminho);
  if (m.tipo === "imagem") return urlMidia(m);
  return null;
}

export function ehLocal(url: string | null | undefined) {
  return !!url && url.startsWith("/");
}

/** Converte link do YouTube/Vimeo em URL de embed (YouTube sem cookies). */
export function embedExterno(url: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const id =
        u.searchParams.get("v") ||
        u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.endsWith("vimeo.com")) {
      const id = u.pathname.match(/(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}?dnt=1` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function formatarTamanho(bytes: number | null | undefined) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(bytes % 1024 ** 2 === 0 ? 0 : 1).replace(".", ",")} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2).replace(".", ",")} GB`;
}

export function formatarDuracao(seg: number | null | undefined) {
  if (!seg) return "";
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = Math.floor(seg % 60);
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export const ROTULO_TIPO: Record<TipoMidia, string> = {
  imagem: "Foto",
  video: "Vídeo",
  video_externo: "Vídeo (link)",
  documento: "Documento",
  audio: "Áudio",
};

export const TIPOS_DOCUMENTO = [
  "ata", "carta", "boletim", "registro de batismo", "escritura", "programa", "relatório", "recorte de jornal", "outro",
];

export function ehVideo(t: TipoMidia) {
  return t === "video" || t === "video_externo";
}
