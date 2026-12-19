"use client";
/**
 * Processamento de arquivos NO NAVEGADOR antes do upload:
 * classificação e limites, HEIC → JPG, miniaturas WebP (400 e 1200 px),
 * quadro do vídeo, capa e contagem de páginas do PDF, duração de áudio/vídeo.
 */
import { BUCKET_DOCUMENTOS, BUCKET_PUBLICO } from "./config";
import { formatarTamanho } from "./midias";
import type { TipoMidia } from "./tipos";

const MB = 1024 * 1024;

interface RegraTipo {
  tipo: Exclude<TipoMidia, "video_externo">;
  nome: string;
  limite: number;
  bucket: string;
  pasta: string;
  dica: string;
  mimes: Record<string, string>;
}

export const REGRAS: RegraTipo[] = [
  {
    tipo: "imagem",
    nome: "fotos",
    limite: 25 * MB,
    bucket: BUCKET_PUBLICO,
    pasta: "fotos",
    dica: "reduza a resolução da foto ou exporte em JPG",
    mimes: { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heic" },
  },
  {
    tipo: "video",
    nome: "vídeos",
    // Vídeos longos vão para o YouTube (link colado no painel); aqui só clipes curtos,
    // dentro do limite de 50 MB do plano gratuito do Supabase.
    limite: 50 * MB,
    bucket: BUCKET_PUBLICO,
    pasta: "videos",
    dica: "publique o vídeo no YouTube (pode ser como “não listado”) e cole o link no campo “Ou cole o link de um vídeo do YouTube ou Vimeo”",
    mimes: { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm" },
  },
  {
    tipo: "documento",
    nome: "documentos",
    limite: 50 * MB,
    bucket: BUCKET_DOCUMENTOS,
    pasta: "documentos",
    dica: "digitalize em resolução menor ou divida o documento em partes",
    mimes: {
      pdf: "application/pdf",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      odt: "application/vnd.oasis.opendocument.text",
    },
  },
  {
    tipo: "audio",
    nome: "áudios",
    limite: 50 * MB,
    bucket: BUCKET_PUBLICO,
    pasta: "audios",
    dica: "converta para MP3",
    mimes: { mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav" },
  },
];

export function extensao(nome: string) {
  return nome.includes(".") ? nome.slice(nome.lastIndexOf(".") + 1).toLowerCase() : "";
}

export function nomeSeguro(nome: string) {
  const ext = extensao(nome);
  const base = (ext ? nome.slice(0, -(ext.length + 1)) : nome)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .toLowerCase();
  return `${base || "arquivo"}${ext ? "." + ext : ""}`;
}

export function tituloDoArquivo(nome: string) {
  const ext = extensao(nome);
  return (ext ? nome.slice(0, -(ext.length + 1)) : nome).replace(/[-_]+/g, " ").trim();
}

export type Classificacao = { ok: true; regra: RegraTipo; mime: string } | { ok: false; erro: string };

export function classificar(arquivo: File): Classificacao {
  const ext = extensao(arquivo.name);
  const regra = REGRAS.find((r) => ext in r.mimes);
  if (!regra) {
    return {
      ok: false,
      erro: `O arquivo ${arquivo.name} não é de um tipo aceito${ext ? ` (.${ext})` : ""}. Envie fotos (JPG, PNG, WebP, HEIC), vídeos (MP4, MOV, WebM), documentos (PDF, DOCX, XLSX, ODT) ou áudios (MP3, M4A, WAV).`,
    };
  }
  if (arquivo.size > regra.limite) {
    return {
      ok: false,
      erro: `O arquivo ${arquivo.name} tem ${formatarTamanho(arquivo.size)}. O limite para ${regra.nome} é ${formatarTamanho(regra.limite)} — ${regra.dica}.`,
    };
  }
  if (arquivo.size === 0) return { ok: false, erro: `O arquivo ${arquivo.name} está vazio.` };
  return { ok: true, regra, mime: regra.mimes[ext] };
}

/** Converte HEIC/HEIF (fotos de iPhone) em JPG. */
export async function converterHeic(arquivo: File): Promise<File> {
  const { default: heic2any } = await import("heic2any");
  const saida = await heic2any({ blob: arquivo, toType: "image/jpeg", quality: 0.9 });
  const blob = Array.isArray(saida) ? saida[0] : saida;
  const nome = arquivo.name.replace(/\.(heic|heif)$/i, ".jpg");
  return new File([blob], nome, { type: "image/jpeg" });
}

function paraWebp(fonte: CanvasImageSource, larguraFonte: number, alturaFonte: number, larguraAlvo: number): Promise<Blob> {
  const escala = Math.min(1, larguraAlvo / larguraFonte);
  const w = Math.max(1, Math.round(larguraFonte * escala));
  const h = Math.max(1, Math.round(alturaFonte * escala));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(fonte, 0, 0, w, h);
  return new Promise((ok, falha) => canvas.toBlob((b) => (b ? ok(b) : falha(new Error("webp"))), "image/webp", 0.82));
}

export interface Extras {
  largura?: number;
  altura?: number;
  duracao?: number;
  paginas?: number;
  mini400?: Blob;
  mini1200?: Blob;
}

export async function processarImagem(arquivo: File): Promise<Extras> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const [mini400, mini1200] = await Promise.all([paraWebp(bmp, bmp.width, bmp.height, 400), paraWebp(bmp, bmp.width, bmp.height, 1200)]);
  const r = { largura: bmp.width, altura: bmp.height, mini400, mini1200 };
  bmp.close();
  return r;
}

function comTempo<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

export async function processarVideo(arquivo: File): Promise<Extras> {
  const url = URL.createObjectURL(arquivo);
  try {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = url;
    const meta = await comTempo(
      new Promise<boolean>((ok) => {
        v.onloadedmetadata = () => ok(true);
        v.onerror = () => ok(false);
      }),
      10000,
    );
    if (!meta) return {};
    const extras: Extras = { duracao: Math.round(v.duration) || undefined, largura: v.videoWidth || undefined, altura: v.videoHeight || undefined };
    v.currentTime = Math.min(1.5, (v.duration || 2) / 10);
    const pronto = await comTempo(new Promise<boolean>((ok) => (v.onseeked = () => ok(true))), 8000);
    if (pronto && v.videoWidth) {
      extras.mini400 = await paraWebp(v, v.videoWidth, v.videoHeight, 400);
      extras.mini1200 = await paraWebp(v, v.videoWidth, v.videoHeight, 1200);
    }
    return extras;
  } catch {
    return {};
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function processarAudio(arquivo: File): Promise<Extras> {
  const url = URL.createObjectURL(arquivo);
  try {
    const a = document.createElement("audio");
    a.preload = "metadata";
    a.src = url;
    const ok = await comTempo(new Promise<boolean>((r) => { a.onloadedmetadata = () => r(true); a.onerror = () => r(false); }), 8000);
    return ok && Number.isFinite(a.duration) ? { duracao: Math.round(a.duration) } : {};
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Primeira página do PDF como capa + contagem de páginas. */
export async function processarPdf(arquivo: File): Promise<Extras> {
  try {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    const doc = await pdfjs.getDocument({ data: await arquivo.arrayBuffer() }).promise;
    const extras: Extras = { paginas: doc.numPages };
    const pagina = await doc.getPage(1);
    const base = pagina.getViewport({ scale: 1 });
    const vp = pagina.getViewport({ scale: 1200 / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    await pagina.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
    extras.mini400 = await paraWebp(canvas, canvas.width, canvas.height, 400);
    extras.mini1200 = await paraWebp(canvas, canvas.width, canvas.height, 1200);
    await doc.cleanup();
    return extras;
  } catch (e) {
    console.warn("Não foi possível gerar a capa do PDF", e);
    return {};
  }
}
