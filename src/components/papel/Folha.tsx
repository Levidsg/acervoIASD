import type { ElementType, ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  classeInterna?: string;
  como?: ElementType;
}

/** Folha de papel envelhecido com bordas queimadas e sombra profunda. */
export function Folha({ children, className = "", classeInterna = "", como: Como = "div" }: Props) {
  return (
    <Como className={`folha-sombra relative ${className}`}>
      <div className={`folha ${classeInterna}`}>{children}</div>
    </Como>
  );
}
