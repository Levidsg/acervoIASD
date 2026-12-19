"use client";
import { useActionState, type ReactNode } from "react";
import type { Resultado } from "@/lib/admin";

type Acao = (anterior: Resultado | null, dados: FormData) => Promise<Resultado>;

/** Formulário ligado a uma server action, com mensagem de sucesso/erro acessível. */
export function FormularioAcao({
  acao,
  children,
  className = "",
  confirmar,
}: {
  acao: Acao;
  children: ReactNode | ((pendente: boolean) => ReactNode);
  className?: string;
  confirmar?: string;
}) {
  const [estado, executar, pendente] = useActionState(acao, null);
  return (
    <form
      action={executar}
      className={className}
      onSubmit={(e) => {
        if (confirmar && !window.confirm(confirmar)) e.preventDefault();
      }}
    >
      {typeof children === "function" ? children(pendente) : children}
      {estado?.mensagem && (
        <p role={estado.ok ? "status" : "alert"} className={`mt-2 text-[0.95rem] ${estado.ok ? "text-verde-oxidado" : "text-lacre"}`}>
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}
