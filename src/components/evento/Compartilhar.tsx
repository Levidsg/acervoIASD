"use client";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Compartilha a página atual ou, se `caminho` for dado, esse endereço do site. */
export function Compartilhar({ titulo, texto, caminho }: { titulo: string; texto?: string; caminho?: string }) {
  const [copiado, setCopiado] = useState(false);
  async function compartilhar() {
    const url = caminho ? new URL(caminho, window.location.origin).href : window.location.href.split("#")[0];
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
