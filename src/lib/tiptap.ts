import type { TiptapNode } from "./tipos";

/** Extrai texto puro de um documento Tiptap (para busca e resumo). */
export function textoDoTiptap(no: TiptapNode | null | undefined): string {
  if (!no) return "";
  if (no.type === "text") return no.text ?? "";
  const filhos = (no.content ?? []).map(textoDoTiptap);
  const bloco = ["paragraph", "heading", "blockquote", "listItem", "bulletList", "orderedList"].includes(no.type);
  return filhos.join(bloco ? "\n" : "").trim();
}

export function documentoVazio(): TiptapNode {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

export function slugificar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
