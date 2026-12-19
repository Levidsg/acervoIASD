"use client";
import Form from "next/form";
import Link from "next/link";
import { useRef } from "react";
import { Search } from "lucide-react";
import type { Categoria, FiltrosLinhaDoTempo } from "@/lib/tipos";

const TIPOS = [
  { valor: "", rotulo: "Tudo" },
  { valor: "fotos", rotulo: "Com fotos" },
  { valor: "videos", rotulo: "Com vídeos" },
  { valor: "documentos", rotulo: "Com documentos" },
  { valor: "audios", rotulo: "Com áudios" },
];

export function Filtros({ categorias, filtros }: { categorias: Categoria[]; filtros: FiltrosLinhaDoTempo }) {
  const form = useRef<HTMLFormElement>(null);
  const enviar = () => form.current?.requestSubmit();
  const ativo = !!(filtros.categoria || filtros.tipo || filtros.q);

  return (
    <Form ref={form} action="/" scroll={false} className="mx-auto max-w-5xl px-4" role="search" aria-label="Buscar e filtrar a linha do tempo">
      <div className="rounded border border-sepia-cafe/35 bg-papel-velho/70 p-4 shadow-leve sm:p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor="busca" className="rotulo">
              Buscar na história
            </label>
            <div className="flex gap-2">
              <input
                id="busca"
                name="q"
                type="search"
                defaultValue={filtros.q}
                placeholder="Ex.: batismo, templo, Benedita…"
                className="campo"
              />
              <button type="submit" className="botao botao-lacre shrink-0">
                <Search aria-hidden="true" size={20} />
                <span>Buscar</span>
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="categoria" className="rotulo">
              Categoria
            </label>
            <select id="categoria" name="categoria" defaultValue={filtros.categoria ?? ""} onChange={enviar} className="campo md:min-w-56">
              <option value="">Todas as categorias</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
        <fieldset className="mt-4">
          <legend className="rotulo">Tipo de material</legend>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((t) => (
              <label key={t.valor} className="cursor-pointer">
                <input
                  type="radio"
                  name="tipo"
                  value={t.valor}
                  defaultChecked={(filtros.tipo ?? "") === t.valor}
                  onChange={enviar}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-[44px] items-center rounded border border-sepia-cafe/50 px-3 text-[1rem] transition-colors duration-150 peer-checked:border-lacre peer-checked:bg-lacre peer-checked:text-papel-velho peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lacre hover:bg-sepia-cafe/10 peer-checked:hover:bg-lacre">
                  {t.rotulo}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {ativo && (
          <p className="mt-3">
            <Link href="/#linha" scroll={false} className="text-lacre underline underline-offset-4">
              Limpar busca e filtros
            </Link>
          </p>
        )}
      </div>
    </Form>
  );
}
