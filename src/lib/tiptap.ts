import type { TiptapNode } from "./tipos";

/** Extrai texto puro de um documento Tiptap (para busca e resumo). */
export function textoDoTiptap(no: TiptapNode | null | undefined): string {
  if (!no) return "";
  if (no.type === "text") return no.text ?? "";
  if (no.type === "hardBreak") return "\n";
  const filhos = (no.content ?? []).map(textoDoTiptap);
  // Parágrafo e título juntam os pedaços de texto como estão (negrito, link…); os demais nós empilham blocos, um por linha.
  const emLinha = no.type === "paragraph" || no.type === "heading";
  return emLinha ? filhos.join("").trim() : filhos.filter(Boolean).join("\n").trim();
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
