"use client";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

export function ModoLeitura() {
  const [ativo, setAtivo] = useState(false);
  useEffect(() => {
    setAtivo(document.documentElement.hasAttribute("data-modo-leitura"));
  }, []);
  function alternar() {
    const novo = !ativo;
    setAtivo(novo);
    document.documentElement.toggleAttribute("data-modo-leitura", novo);
    try {
      localStorage.setItem("modo-leitura", novo ? "1" : "0");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={ativo}
      className={`botao ${ativo ? "botao-lacre" : "botao-contorno"} !min-h-[44px] !px-3 text-base`}
      title="Remove texturas e manchas e aumenta a letra"
    >
      <BookOpen aria-hidden="true" size={20} />
      <span>Modo leitura</span>
    </button>
  );
}
