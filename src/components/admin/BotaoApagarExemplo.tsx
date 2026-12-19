"use client";
import { useState, useTransition } from "react";
import { apagarDadosExemplo } from "@/app/admin/acoes/geral";

export function BotaoApagarExemplo() {
  const [pendente, iniciar] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <>
      <button
        type="button"
        className="botao botao-contorno"
        disabled={pendente}
        onClick={() => {
          if (!confirm("Apagar TODOS os eventos e mídias de exemplo? Isso não pode ser desfeito.")) return;
          iniciar(async () => setMsg((await apagarDadosExemplo()).mensagem ?? ""));
        }}
      >
        {pendente ? "Apagando…" : "Apagar dados de exemplo"}
      </button>
      {msg && <span role="status" className="ml-3">{msg}</span>}
    </>
  );
}
