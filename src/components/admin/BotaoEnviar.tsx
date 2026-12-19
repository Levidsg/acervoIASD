"use client";
import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

/** Botão de envio que se desativa (e pode trocar o texto) enquanto a ação roda. */
export function BotaoEnviar({ children, className = "botao botao-lacre", pendente, desativado = false }: { children: ReactNode; className?: string; pendente?: string; desativado?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || desativado} aria-busy={pending || undefined}>
      {pending && pendente ? pendente : children}
    </button>
  );
}
