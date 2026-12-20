import Link from "next/link";
import { FileText, Film, LayoutGrid, List, Music, Trash2 } from "lucide-react";
import { exigirMembro } from "@/lib/admin";
import { SELECT_MIDIA } from "@/lib/dados";
import { Uploader } from "@/components/admin/Uploader";
import { formatarDataHora } from "@/lib/datas";
import { formatarTamanho, urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import type { Midia } from "@/lib/tipos";

export const metadata = { title: "Fotos e arquivos" };

type SP = { tipo?: string; filtro?: string; q?: string; ver?: string; pagina?: string; evento?: string; lixeira?: string };
const POR_PAGINA = 48;

export default async function Midias({ searchParams }: { searchParams: Promise<SP> }) {
  const { supabase } = await exigirMembro();
  const sp = await searchParams;
  let q = supabase.from("midias").select(`${SELECT_MIDIA},evento_midias(evento_id)`).is("excluido_em", null).order("criado_em", { ascending: false }).limit(2000);
  if (sp.tipo === "video") q = q.in("tipo", ["video", "video_externo"]);
  else if (sp.tipo && ["imagem", "documento", "audio"].includes(sp.tipo)) q = q.eq("tipo", sp.tipo);
  if (sp.q?.trim()) q = q.ilike("titulo", `%${sp.q.trim().replace(/[%_]/g, "")}%`);

  const [{ data }, { data: eventos }, { count: naLixeira }] = await Promise.all([
    q,
    supabase.from("eventos").select("id,titulo,data_inicio").order("data_inicio"),
    supabase.from("midias").select("id", { count: "exact", head: true }).not("excluido_em", "is", null),
  ]);
  type Linha = Midia & { evento_midias: { evento_id: string }[] };
  let lista = (data as Linha[]) ?? [];
  if (sp.filtro === "sem-evento") lista = lista.filter((m) => m.evento_midias.length === 0);
  if (sp.filtro === "sem-alt") lista = lista.filter((m) => m.tipo === "imagem" && !m.texto_alternativo?.trim());
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const visiveis = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const eventoAlvo = sp.evento ? eventos?.find((e) => e.id === sp.evento) : undefined;
  const grade = sp.ver !== "lista";
  const link = (mudar: Partial<SP>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...mudar }).filter((e): e is [string, string] => !!e[1]));
    return `/admin/midias?${p}`;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titulo text-4xl">Fotos e arquivos</h1>
        <Link href="/admin/midias/lixeira" data-tour="up-lixeira" className="botao botao-contorno">
          <Trash2 aria-hidden="true" size={20} /> Lixeira {naLixeira ? `(${naLixeira})` : ""}
        </Link>
      </div>
      {sp.lixeira && <p role="status" className="mt-3 text-verde-oxidado">Arquivo movido para a lixeira.</p>}

      <div className="mt-5">
        <Uploader eventos={eventos ?? []} eventoId={eventoAlvo?.id} eventoTitulo={eventoAlvo?.titulo} />
      </div>

      <section data-tour="up-biblioteca" aria-labelledby="titulo-biblioteca" className="mt-10">
        <h2 id="titulo-biblioteca" className="font-titulo text-3xl">Biblioteca</h2>
        <form className="mt-3 grid gap-3 rounded border border-sepia-cafe/30 bg-papel-claro p-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
          {sp.evento && <input type="hidden" name="evento" value={sp.evento} />}
          <div>
            <label htmlFor="q" className="rotulo">Buscar pelo título</label>
            <input id="q" name="q" type="search" defaultValue={sp.q} className="campo" />
          </div>
          <div>
            <label htmlFor="tipo" className="rotulo">Tipo</label>
            <select id="tipo" name="tipo" defaultValue={sp.tipo ?? ""} className="campo">
              <option value="">Todos</option>
              <option value="imagem">Fotos</option>
              <option value="video">Vídeos</option>
              <option value="documento">Documentos</option>
              <option value="audio">Áudios</option>
            </select>
          </div>
          <div>
            <label htmlFor="filtro" className="rotulo">Mostrar</label>
            <select id="filtro" name="filtro" defaultValue={sp.filtro ?? ""} className="campo">
              <option value="">Tudo</option>
              <option value="sem-evento">Sem evento vinculado</option>
              <option value="sem-alt">Fotos sem texto alternativo</option>
            </select>
          </div>
          <button className="botao botao-contorno">Filtrar</button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-tinta-desbotada" role="status">{lista.length} arquivo(s)</p>
          <div className="flex gap-1" role="group" aria-label="Forma de exibição">
            <Link href={link({ ver: undefined })} aria-current={grade ? "true" : undefined} className={`botao ${grade ? "botao-lacre" : "botao-contorno"}`}><LayoutGrid aria-hidden="true" size={18} /> Grade</Link>
            <Link href={link({ ver: "lista" })} aria-current={!grade ? "true" : undefined} className={`botao ${!grade ? "botao-lacre" : "botao-contorno"}`}><List aria-hidden="true" size={18} /> Lista</Link>
          </div>
        </div>

        {visiveis.length === 0 ? (
          <p className="mt-6 text-center text-tinta-desbotada">Nenhum arquivo.</p>
        ) : grade ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visiveis.map((m) => {
              const mini = urlMiniatura(m);
              const Icone = m.tipo === "documento" ? FileText : m.tipo === "audio" ? Music : Film;
              return (
                <li key={m.id}>
                  <Link href={`/admin/midias/${m.id}`} className="block rounded border border-sepia-cafe/25 bg-papel-claro p-1.5 hover:border-lacre">
                    <span className="grid aspect-square place-items-center overflow-hidden bg-papiro">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {mini ? <img src={mini} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icone aria-hidden="true" size={34} className="text-sepia-cafe" />}
                    </span>
                    <span className="mt-1 block truncate text-[0.95rem]">{m.titulo}</span>
                    <span className="block text-[0.82rem] text-tinta-desbotada">
                      {ROTULO_TIPO[m.tipo]}
                      {m.exemplo && " · exemplo"}
                      {m.tipo === "imagem" && !m.texto_alternativo?.trim() && <span className="text-lacre"> · sem descrição</span>}
                      {m.evento_midias.length === 0 && <span> · sem evento</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 overflow-x-auto rounded border border-sepia-cafe/30 bg-papel-claro">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-sepia-cafe/30 bg-papiro/50">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">Título</th>
                  <th scope="col" className="px-3 py-2 font-medium">Tipo</th>
                  <th scope="col" className="px-3 py-2 font-medium">Tamanho</th>
                  <th scope="col" className="px-3 py-2 font-medium">Eventos</th>
                  <th scope="col" className="px-3 py-2 font-medium">Enviado em</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((m) => (
                  <tr key={m.id} className="border-b border-sepia-cafe/15 last:border-0">
                    <td className="px-3 py-2"><Link href={`/admin/midias/${m.id}`} className="text-lacre underline-offset-2 hover:underline">{m.titulo}</Link></td>
                    <td className="px-3 py-2">{ROTULO_TIPO[m.tipo]}</td>
                    <td className="px-3 py-2">{formatarTamanho(m.tamanho_bytes)}</td>
                    <td className="px-3 py-2">{m.evento_midias.length || "—"}</td>
                    <td className="px-3 py-2 text-tinta-desbotada">{formatarDataHora(m.criado_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {paginas > 1 && (
          <nav aria-label="Páginas" className="mt-5 flex flex-wrap items-center gap-2">
            {pagina > 1 && <Link className="botao botao-contorno" href={link({ pagina: String(pagina - 1) })}>Anterior</Link>}
            <span>Página {pagina} de {paginas}</span>
            {pagina < paginas && <Link className="botao botao-contorno" href={link({ pagina: String(pagina + 1) })}>Próxima</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
