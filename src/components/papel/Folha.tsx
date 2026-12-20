import type { ElementType, ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  classeInterna?: string;
  como?: ElementType;
}

/** Bloco de conteúdo simples (antes era a folha de papel; mantido para não mexer nas páginas). */
export function Folha({ children, className = "", classeInterna = "", como: Como = "div" }: Props) {
  return (
    <Como className={`relative ${className}`}>
      <div className={classeInterna}>{children}</div>
    </Como>
  );
}
