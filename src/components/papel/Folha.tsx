import type { ElementType, ReactNode } from "react";
import { hashTexto } from "@/lib/aleatorio";

interface Props {
  children: ReactNode;
  semente?: string;
  className?: string;
  classeInterna?: string;
  como?: ElementType;
}

/** Folha de papel envelhecido com borda irregular e sombra marrom. */
export function Folha({ children, semente = "folha", className = "", classeInterna = "", como: Como = "div" }: Props) {
  const borda = `borda-${(hashTexto(semente) % 3) + 1}`;
  return (
    <Como className={`folha-sombra relative ${className}`}>
      <div className={`folha ${borda} ${classeInterna}`}>{children}</div>
    </Como>
  );
}
