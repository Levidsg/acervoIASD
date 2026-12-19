import { geradorAleatorio, entre } from "@/lib/aleatorio";

/**
 * Anéis de xícara de café — posição aleatória porém determinística (semente = id).
 * Sempre nos cantos/bordas, nunca sobre o texto principal.
 */
export function ManchaCafe({ semente, className = "" }: { semente: string; className?: string }) {
  const r = geradorAleatorio(semente + "cafe");
  if (r() < 0.4) return null; // nem todo cartão tem mancha
  const cantos = [
    { top: "-14%", right: "-10%" },
    { bottom: "-16%", right: "-8%" },
    { bottom: "-14%", left: "-10%" },
    { top: "-12%", left: "62%" },
  ];
  const pos = cantos[Math.floor(r() * cantos.length)];
  const tamanho = Math.round(entre(r, 120, 190));
  const opacidade = entre(r, 0.08, 0.15);
  const giro = Math.round(entre(r, 0, 360));
  const aberto = r() > 0.5; // anel incompleto
  return (
    <svg
      className={`mancha decorativo pointer-events-none absolute ${className}`}
      style={{ ...pos, width: tamanho, height: tamanho, opacity: opacidade, transform: `rotate(${giro}deg)` }}
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <g filter="url(#borda-mancha)">
        <circle cx="100" cy="100" r="78" fill="#8a5a2b" opacity=".25" />
        <circle
          cx="100"
          cy="100"
          r="78"
          fill="none"
          stroke="#5a3415"
          strokeWidth="7"
          strokeDasharray={aberto ? "380 110" : undefined}
        />
        <circle cx="100" cy="100" r="72" fill="none" stroke="#6b3f1a" strokeWidth="2" opacity=".7" />
        <circle cx={entre(r, 40, 160)} cy={entre(r, 150, 185)} r={entre(r, 4, 9)} fill="#5a3415" opacity=".8" />
      </g>
    </svg>
  );
}
