import type { ReactNode } from "react";
import type { TiptapNode } from "@/lib/tipos";

/** Renderiza o documento do Tiptap como React (sem HTML cru). Citações viram recortes de jornal. */
export function ConteudoRico({ doc }: { doc: TiptapNode | null }) {
  if (!doc?.content?.length) return null;
  return <div className="prosa">{doc.content.map((n, i) => renderizar(n, i))}</div>;
}

function hrefSeguro(href: unknown) {
  const h = String(href ?? "");
  return /^(https?:|mailto:|tel:|\/|#)/i.test(h) ? h : "#";
}

function texto(no: TiptapNode, chave: number): ReactNode {
  let el: ReactNode = no.text ?? "";
  for (const m of no.marks ?? []) {
    if (m.type === "bold") el = <strong>{el}</strong>;
    else if (m.type === "italic") el = <em>{el}</em>;
    else if (m.type === "strike") el = <s>{el}</s>;
    else if (m.type === "underline") el = <u>{el}</u>;
    else if (m.type === "link") {
      const href = hrefSeguro(m.attrs?.href);
      const externo = /^https?:/i.test(href);
      el = (
        <a href={href} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {el}
        </a>
      );
    }
  }
  return <span key={chave}>{el}</span>;
}

function filhos(no: TiptapNode) {
  return (no.content ?? []).map((n, i) => renderizar(n, i));
}

function renderizar(no: TiptapNode, chave: number): ReactNode {
  switch (no.type) {
    case "text":
      return texto(no, chave);
    case "paragraph":
      return no.content?.length ? <p key={chave}>{filhos(no)}</p> : null;
    case "heading": {
      const nivel = Number(no.attrs?.level ?? 2);
      return nivel <= 2 ? <h2 key={chave}>{filhos(no)}</h2> : <h3 key={chave}>{filhos(no)}</h3>;
    }
    case "blockquote":
      return (
        <blockquote key={chave} className="recorte">
          {filhos(no)}
        </blockquote>
      );
    case "bulletList":
      return <ul key={chave}>{filhos(no)}</ul>;
    case "orderedList":
      return <ol key={chave}>{filhos(no)}</ol>;
    case "listItem":
      return <li key={chave}>{filhos(no)}</li>;
    case "hardBreak":
      return <br key={chave} />;
    case "horizontalRule":
      return <hr key={chave} className="border-[var(--linha)]" />;
    default:
      return no.content ? <div key={chave}>{filhos(no)}</div> : null;
  }
}
