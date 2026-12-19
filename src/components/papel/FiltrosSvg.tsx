/** Filtros SVG globais (tinta de prensa e tinta falhada dos carimbos). */
export function FiltrosSvg() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <filter id="filtro-tinta" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="tinta-falhada" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="11" result="ruido" />
          <feColorMatrix
            in="ruido"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.25 1.4"
            result="mascara"
          />
          <feComposite in="SourceGraphic" in2="mascara" operator="in" result="falhada" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" result="onda" />
          <feDisplacementMap in="falhada" in2="onda" scale="2.5" />
        </filter>
        <filter id="borda-mancha" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="2" result="r" />
          <feDisplacementMap in="SourceGraphic" in2="r" scale="9" />
        </filter>
      </defs>
    </svg>
  );
}
