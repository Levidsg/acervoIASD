import type { Metadata } from "next";
import Link from "next/link";
import { AudioLines, FileText, Film } from "lucide-react";
import { Cantoneiras } from "@/components/papel/Cantoneiras";
import { Imagem } from "@/components/site/Imagem";
import { agruparDecadas, listarAcervo, listarCategorias, todosPublicados } from "@/lib/dados";
import { formatarDuracao, formatarTamanho, urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import { anoDe } from "@/lib/datas";

export const metadata: Metadata = {
  title: "Acervo",
  description: "Todas as fotos, vídeos, documentos e gravações da história da igreja.",
};

const TIPOS = [
  { valor: "", rotulo: "Todos os tipos" },
  { valor: "fotos", rotulo: "Fotos" },
  { valor: "videos", rotulo: "Vídeos" },
  { valor: "documentos", rotulo: "Documentos" },
  { valor: "audios", rotulo: "Áudios" },
];

export default async function Acervo({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tipo = TIPOS.some((t) => t.valor === sp.tipo) ? sp.tipo : undefined;
  const decada = sp.decada ? Number(sp.decada) || undefined : undefined;
  const categoria = sp.categoria || undefined;
  const [itens, categorias, todos] = await Promise.all([
    listarAcervo({ tipo, decada, categoria }),
    listarCategorias(),
    todosPublicados(),
  ]);
  const decadas = agruparDecadas(todos).map((d) => d.decada);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:pt-12">
      <h1 className="tinta font-titulo text-5xl">Acervo</h1>
      <p className="mt-2 max-w-[65ch] text-lg">
        Todos os materiais guardados na memória da igreja. Escolha o que quer ver — só documentos, só vídeos, uma década.
      </p>

      <form action="/acervo" className="mt-6 grid gap-4 rounded border border-sepia-cafe/35 bg-papel-velho/70 p-4 shadow-leve sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="f-tipo" className="rotulo">Tipo</label>
          <select id="f-tipo" name="tipo" defaultValue={tipo ?? ""} className="campo">
            {TIPOS.map((t) => (
              <option key={t.valor} value={t.valor}>{t.rotulo}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-decada" className="rotulo">Década</label>
          <select id="f-decada" name="decada" defaultValue={decada ?? ""} className="campo">
            <option value="">Todas as décadas</option>
            {decadas.map((d) => (
              <option key={d} value={d}>Década de {d}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-cat" className="rotulo">Categoria</label>
          <select id="f-cat" name="categoria" defaultValue={categoria ?? ""} className="campo">
            <option value="">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.slug}>{c.nome}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="botao botao-lacre">Mostrar</button>
      </form>

      <p className="mt-5 text-tinta-desbotada" role="status">
        {itens.length} {itens.length === 1 ? "item" : "itens"}
      </p>

      {itens.length === 0 ? (
        <p className="mt-6 text-lg">Nada encontrado com esses filtros.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {itens.map(({ midia: m, evento }) => {
            const mini = urlMiniatura(m, false);
            const Icone = m.tipo === "documento" ? FileText : m.tipo === "audio" ? AudioLines : Film;
            const detalhe = [
              ROTULO_TIPO[m.tipo],
              m.tipo === "documento" && m.paginas ? `${m.paginas} ${m.paginas === 1 ? "página" : "páginas"}` : null,
              m.duracao_segundos ? formatarDuracao(m.duracao_segundos) : null,
              m.tipo === "documento" ? formatarTamanho(m.tamanho_bytes) : null,
            ].filter(Boolean).join(" · ");
            return (
              <li key={m.id}>
                <Link href={`/evento/${evento.slug}#midia-${m.id}`} className="grupo-foto group relative block h-full bg-papel-velho p-3 shadow-leve transition-transform duration-200 hover:-translate-y-1">
                  {mini ? (
                    <div className="relative">
                      {m.tipo === "imagem" && <Cantoneiras />}
                      <div className="relative aspect-[4/3] overflow-hidden bg-madeira">
                        <Imagem src={mini} alt={m.tipo === "imagem" ? m.texto_alternativo || "" : ""} fill sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 92vw" className="foto-antiga object-cover" />
                        {m.tipo !== "imagem" && (
                          <span className="absolute right-2 bottom-2 grid h-11 w-11 place-items-center rounded-full bg-madeira/80 text-papel-velho" aria-hidden="true">
                            <Icone size={22} />
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="ficha grid aspect-[4/3] place-items-center" aria-hidden="true">
                      <Icone size={48} className="text-sepia-cafe" />
                    </div>
                  )}
                  <p className="mt-3 font-titulo text-xl leading-tight group-hover:text-lacre">{m.titulo}</p>
                  <p className="text-[0.95rem] text-tinta-desbotada">{detalhe}</p>
                  <p className="mt-1 text-[0.95rem]">
                    {anoDe(evento.data_inicio)} · {evento.titulo}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
