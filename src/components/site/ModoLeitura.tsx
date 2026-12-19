"use client";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

/** Liga e desliga o modo leitura (sem texturas, letra maior). `compacto` mostra só o ícone. */
export function ModoLeitura({ compacto = false }: { compacto?: boolean }) {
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
  if (compacto) {
    return (
      <button
        type="button"
        onClick={alternar}
        aria-pressed={ativo}
        aria-label="Modo leitura"
        title="Modo leitura: sem texturas e com letra maior"
        className={`grid h-11 w-11 place-items-center rounded-full transition-colors duration-200 ${
          ativo ? "bg-lacre text-[#fbf3e2]" : "text-tinta-ferro hover:bg-tinta-ferro/10 hover:text-brasa"
        }`}
      >
        <BookOpen aria-hidden="true" size={21} />
      </button>
    );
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
