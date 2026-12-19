"use client";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function Compartilhar({ titulo, texto }: { titulo: string; texto?: string }) {
  const [copiado, setCopiado] = useState(false);
  async function compartilhar() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: texto, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copie o link:", url);
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 3000);
  }
  return (
    <button type="button" onClick={compartilhar} className="botao botao-contorno">
      {copiado ? <Check aria-hidden="true" size={20} /> : <Share2 aria-hidden="true" size={20} />}
      <span aria-live="polite">{copiado ? "Link copiado!" : "Compartilhar"}</span>
    </button>
  );
}
