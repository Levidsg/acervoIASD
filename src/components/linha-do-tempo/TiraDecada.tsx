export function TiraDecada({ decada, total }: { decada: number; total: number }) {
  return (
    <div className="relative z-10 flex justify-start py-8 md:justify-center">
      <div className="tira relative -rotate-1 px-10 py-3 text-center">
        <span aria-hidden="true" className="fita absolute -top-2 -left-5 h-6 w-14 -rotate-12" />
        <span aria-hidden="true" className="fita absolute -top-2 -right-5 h-6 w-14 rotate-12" />
        <h2 className="tinta font-titulo text-[1.9rem] leading-tight">Década de {decada}</h2>
        <p className="text-[0.95rem] text-tinta-desbotada">
          {total} {total === 1 ? "registro" : "registros"}
        </p>
      </div>
    </div>
  );
}
