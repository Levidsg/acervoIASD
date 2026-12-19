"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { Check, FileText, Film, Music, Search, X } from "lucide-react";
import { buscarMidiasBiblioteca } from "@/app/admin/acoes/eventos";
import { urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import type { Midia } from "@/lib/tipos";

export function SeletorMidias({ jaVinculadas, aoFechar, aoEscolher }: { jaVinculadas: string[]; aoFechar: () => void; aoEscolher: (m: Midia[]) => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [termo, setTermo] = useState("");
  const [tipo, setTipo] = useState("");
  const [lista, setLista] = useState<Midia[]>([]);
  const [escolhidas, setEscolhidas] = useState<Midia[]>([]);
  const [carregando, iniciar] = useTransition();

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);
  useEffect(() => {
    const t = setTimeout(() => iniciar(async () => setLista(await buscarMidiasBiblioteca(termo, tipo))), 250);
    return () => clearTimeout(t);
  }, [termo, tipo]);

  const alternar = (m: Midia) => setEscolhidas((l) => (l.some((x) => x.id === m.id) ? l.filter((x) => x.id !== m.id) : [...l, m]));

  return (
    <dialog ref={dialogo} onClose={aoFechar} aria-labelledby="titulo-seletor" className="m-auto flex h-[90vh] w-[min(980px,96vw)] max-w-none flex-col rounded-md bg-papel-velho p-0 text-tinta-ferro shadow-funda backdrop:bg-madeira/70">
      <div className="flex items-center justify-between gap-2 border-b border-sepia-cafe/30 p-4">
        <h2 id="titulo-seletor" className="font-titulo text-2xl">Escolher da biblioteca</h2>
        <button type="button" onClick={() => dialogo.current?.close()} className="botao botao-discreto" aria-label="Fechar">
          <X aria-hidden="true" size={22} />
        </button>
      </div>
      <div className="flex flex-wrap gap-3 border-b border-sepia-cafe/30 p-4">
        <div className="relative min-w-60 flex-1">
          <label htmlFor="busca-midia" className="sr-only">Buscar pelo título</label>
          <Search aria-hidden="true" size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-tinta-desbotada" />
          <input id="busca-midia" className="campo !pl-9" placeholder="Buscar pelo título…" value={termo} onChange={(e) => setTermo(e.target.value)} />
        </div>
        <label htmlFor="tipo-midia" className="sr-only">Tipo</label>
        <select id="tipo-midia" className="campo !w-auto" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="imagem">Fotos</option>
          <option value="video">Vídeos</option>
          <option value="documento">Documentos</option>
          <option value="audio">Áudios</option>
        </select>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-busy={carregando}>
        {lista.length === 0 && !carregando && <p className="text-center text-tinta-desbotada">Nada encontrado.</p>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {lista.map((m) => {
            const ja = jaVinculadas.includes(m.id);
            const marcado = escolhidas.some((x) => x.id === m.id);
            const mini = urlMiniatura(m);
            const Icone = m.tipo === "documento" ? FileText : m.tipo === "audio" ? Music : Film;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  disabled={ja}
                  aria-pressed={marcado}
                  onClick={() => alternar(m)}
                  className={`relative block w-full rounded border-2 bg-papel-claro p-1.5 text-left ${marcado ? "border-lacre" : "border-transparent"} disabled:opacity-50`}
                >
                  <span className="grid aspect-[4/3] place-items-center overflow-hidden bg-papiro">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {mini ? <img src={mini} alt="" className="h-full w-full object-cover" loading="lazy" /> : <Icone aria-hidden="true" size={32} className="text-sepia-cafe" />}
                  </span>
                  <span className="mt-1 block truncate text-[0.95rem]">{m.titulo}</span>
                  <span className="block text-[0.85rem] text-tinta-desbotada">{ja ? "Já vinculado" : ROTULO_TIPO[m.tipo]}</span>
                  {marcado && (
                    <span className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-lacre text-papel-velho" aria-hidden="true">
                      <Check size={18} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-sepia-cafe/30 p-4">
        <span>{escolhidas.length} selecionado(s)</span>
        <button type="button" className="botao botao-lacre" disabled={!escolhidas.length} onClick={() => aoEscolher(escolhidas)}>
          Adicionar ao evento
        </button>
      </div>
    </dialog>
  );
}
