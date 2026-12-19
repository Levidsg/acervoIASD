import type { CorCategoria } from "@/lib/tipos";

const CORES: Record<CorCategoria, string> = {
  lacre: "var(--lacre)",
  "sepia-cafe": "var(--sepia-cafe)",
  "verde-oxidado": "var(--verde-oxidado)",
  "tinta-ferro": "var(--tinta-ferro)",
  "tinta-desbotada": "var(--tinta-desbotada)",
};

interface Props {
  texto: string | number;
  rotulo?: string;
  rotacao?: number;
  tamanho?: number;
  cor?: CorCategoria;
  className?: string;
  /** Texto lido por leitores de tela; se omitido o carimbo é decorativo. */
  rotuloAcessivel?: string;
}

/** Carimbo circular com tinta falhada, levemente rotacionado. */
export function Carimbo({ texto, rotulo = "arquivo da igreja", rotacao = -3, tamanho = 92, cor = "lacre", className = "", rotuloAcessivel }: Props) {
  const corTinta = CORES[cor];
  const id = `arco-${String(texto).replace(/\W/g, "")}-${Math.round(rotacao * 10)}`;
  const t = String(texto);
  const fonte = t.length > 4 ? 22 : 30;
  return (
    <span
      className={`inline-block shrink-0 ${className}`}
      style={{ transform: `rotate(${rotacao}deg)`, width: tamanho, height: tamanho, color: corTinta }}
      role={rotuloAcessivel ? "img" : undefined}
      aria-label={rotuloAcessivel}
      aria-hidden={rotuloAcessivel ? undefined : true}
    >
      <svg viewBox="0 0 100 100" width={tamanho} height={tamanho} style={{ filter: "url(#tinta-falhada)" }}>
        <defs>
          <path id={id} d="M 50 50 m -36 0 a 36 36 0 1 1 72 0 a 36 36 0 1 1 -72 0" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3.2" />
        <circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <text fontSize="8.6" fill="currentColor" fontFamily="var(--font-texto)" letterSpacing="0.6">
          <textPath href={`#${id}`} startOffset="2%">
            {`${rotulo} ✦ ${rotulo} ✦`}
          </textPath>
        </text>
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fonte}
          fill="currentColor"
          fontFamily="var(--font-titulo)"
        >
          {t}
        </text>
      </svg>
    </span>
  );
}
