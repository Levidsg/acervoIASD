import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { exigirMembro } from "@/lib/admin";
import { decadaDe, formatarData, formatarDataHora } from "@/lib/datas";
import type { Categoria } from "@/lib/tipos";

export const metadata = { title: "Eventos" };

type SP = { q?: string; status?: string; decada?: string; categoria?: string; ordem?: string; excluido?: string };

export default async function ListaEventos({ searchParams }: { searchParams: Promise<SP> }) {
  const { supabase } = await exigirMembro();
  const sp = await searchParams;
  const asc = sp.ordem !== "desc";
  let q = supabase
    .from("eventos")
    .select("id,titulo,slug,data_inicio,precisao_data,status,exemplo,atualizado_em,evento_categorias(categoria_id),evento_midias(midia_id)")
    .order("data_inicio", { ascending: asc })
    .limit(500);
  if (sp.status === "publicado" || sp.status === "rascunho") q = q.eq("status", sp.status);
  if (sp.q?.trim()) q = q.ilike("titulo", `%${sp.q.trim().replace(/[%_]/g, "")}%`);
  const decada = Number(sp.decada);
  if (decada) q = q.gte("data_inicio", `${decada}-01-01`).lt("data_inicio", `${decada + 10}-01-01`);
  const [{ data: eventos }, { data: categorias }, { data: anos }] = await Promise.all([
    q,
    supabase.from("categorias").select("*").order("ordem"),
    supabase.from("eventos").select("data_inicio"),
  ]);
  const cats = (categorias as Categoria[]) ?? [];
  const lista = (eventos ?? []).filter((e) => !sp.categoria || e.evento_categorias.some((c: { categoria_id: string }) => c.categoria_id === sp.categoria));
  const decadas = [...new Set((anos ?? []).map((a) => decadaDe(a.data_inicio)))].sort();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titulo text-4xl">Eventos</h1>
        <Link href="/admin/eventos/novo" className="botao botao-lacre"><CalendarPlus aria-hidden="true" size={20} /> Novo evento</Link>
      </div>
      {sp.excluido && <p role="status" className="mt-3 text-verde-oxidado">Evento excluído.</p>}

      <form className="mt-5 grid gap-3 rounded border border-sepia-cafe/30 bg-papel-claro p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label htmlFor="q" className="rotulo">Buscar pelo título</label>
          <input id="q" name="q" defaultValue={sp.q} className="campo" type="search" />
        </div>
        <div>
          <label htmlFor="decada" className="rotulo">Década</label>
          <select id="decada" name="decada" defaultValue={sp.decada ?? ""} className="campo">
            <option value="">Todas</option>
            {decadas.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="categoria" className="rotulo">Categoria</label>
          <select id="categoria" name="categoria" defaultValue={sp.categoria ?? ""} className="campo">
            <option value="">Todas</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="rotulo">Situação</label>
          <select id="status" name="status" defaultValue={sp.status ?? ""} className="campo">
            <option value="">Todas</option>
            <option value="publicado">Publicados</option>
            <option value="rascunho">Rascunhos</option>
          </select>
        </div>
        <div>
          <label htmlFor="ordem" className="rotulo">Ordem</label>
          <select id="ordem" name="ordem" defaultValue={sp.ordem ?? "asc"} className="campo">
            <option value="asc">Mais antigos primeiro</option>
            <option value="desc">Mais recentes primeiro</option>
          </select>
        </div>
        <button className="botao botao-contorno">Filtrar</button>
      </form>

      <p className="mt-4 text-tinta-desbotada" role="status">{lista.length} evento(s)</p>
      <div className="mt-2 overflow-x-auto rounded border border-sepia-cafe/30 bg-papel-claro">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-sepia-cafe/30 bg-papiro/50">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Data</th>
              <th scope="col" className="px-4 py-3 font-medium">Título</th>
              <th scope="col" className="px-4 py-3 font-medium">Situação</th>
              <th scope="col" className="px-4 py-3 font-medium">Arquivos</th>
              <th scope="col" className="px-4 py-3 font-medium">Última alteração</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((e) => (
              <tr key={e.id} className="border-b border-sepia-cafe/15 last:border-0 hover:bg-papiro/40">
                <td className="px-4 py-3 whitespace-nowrap">{formatarData(e.data_inicio, e.precisao_data)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/eventos/${e.id}`} className="font-medium text-lacre underline-offset-2 hover:underline">{e.titulo}</Link>
                  {e.exemplo && <span className="ml-2 rounded bg-lacre px-1.5 text-[0.8rem] text-papel-velho">Exemplo</span>}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-[0.9rem] ${e.status === "publicado" ? "bg-verde-oxidado text-papel-velho" : "bg-papiro"}`}>
                    {e.status === "publicado" ? "Publicado" : "Rascunho"}
                  </span>
                </td>
                <td className="px-4 py-3">{e.evento_midias.length}</td>
                <td className="px-4 py-3 text-[0.95rem] text-tinta-desbotada">{formatarDataHora(e.atualizado_em)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {lista.length === 0 && <p className="p-6 text-center text-tinta-desbotada">Nenhum evento encontrado.</p>}
      </div>
    </div>
  );
}
