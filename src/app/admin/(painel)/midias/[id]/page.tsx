import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirMembro } from "@/lib/admin";
import { SELECT_MIDIA } from "@/lib/dados";
import { FichaMidia } from "@/components/admin/FichaMidia";
import { FichaMemorias } from "@/components/admin/FichaMemorias";
import { BotaoLixeira, AcoesLixeira } from "@/components/admin/AcoesMidia";
import { embedExterno, formatarDuracao, formatarTamanho, urlMidia, urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import { formatarDataHora } from "@/lib/datas";
import type { ExtrasMidia, Midia, Pessoa } from "@/lib/tipos";

export const metadata = { title: "Ficha do arquivo" };

export default async function PaginaMidia({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, ehAdmin } = await exigirMembro();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data }, { data: eventos }] = await Promise.all([
    supabase.from("midias").select(`${SELECT_MIDIA},evento_midias(evento_id)`).eq("id", id).maybeSingle(),
    supabase.from("eventos").select("id,titulo,data_inicio").order("data_inicio"),
  ]);
  if (!data) notFound();
  const m = data as Midia & { evento_midias: { evento_id: string }[] };
  const url = urlMidia(m);
  const mini = urlMiniatura(m, true);
  const embed = m.tipo === "video_externo" ? embedExterno(m.url_externa) : null;

  // Campos de memória: consulta à parte, para a ficha continuar abrindo num banco sem a migração 0004.
  const comMemorias = m.tipo === "imagem" || m.tipo === "audio";
  const [{ data: extras, error: semMigracao }, { data: pessoas }, { data: fotos }, { data: marcas }] = comMemorias
    ? await Promise.all([
        supabase.from("midias").select("pergunta,depoimento,narrador,narrador_pessoa_id,transcricao,foto_atual_id").eq("id", id).maybeSingle(),
        supabase.from("pessoas").select("id,nome,slug,descricao").order("nome"),
        m.tipo === "imagem"
          ? supabase.from("midias").select("id,titulo").eq("tipo", "imagem").is("excluido_em", null).neq("id", id).order("criado_em", { ascending: false }).limit(400)
          : Promise.resolve({ data: [] }),
        m.tipo === "imagem"
          ? supabase.from("marcacoes").select("id,nome_informado,pessoas(nome)").eq("midia_id", id).eq("status", "aprovada")
          : Promise.resolve({ data: [] }),
      ])
    : [{ data: null, error: null }, { data: null }, { data: null }, { data: null }];

  return (
    <div>
      <p className="text-tinta-desbotada">
        <Link href="/admin/midias" className="underline underline-offset-4">Fotos e arquivos</Link> / ficha
      </p>
      <h1 className="font-titulo text-4xl">{m.titulo}</h1>
      {m.excluido_em && (
        <div className="mt-4 rounded border-2 border-dashed border-lacre/60 bg-papel-claro p-4">
          <p className="mb-2">Este arquivo está na lixeira desde {formatarDataHora(m.excluido_em)} e não aparece no site.</p>
          <AcoesLixeira id={m.id} titulo={m.titulo} ehAdmin={ehAdmin} />
        </div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="space-y-3">
          <div className="overflow-hidden rounded border border-sepia-cafe/30 bg-papiro">
            {m.tipo === "imagem" && url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mini ?? url} alt={m.texto_alternativo ?? ""} className="w-full" />
            )}
            {m.tipo === "video" && url && <video src={url} poster={mini ?? undefined} controls preload="metadata" className="w-full" />}
            {embed && <iframe src={embed} title={m.titulo} className="aspect-video w-full" allowFullScreen />}
            {m.tipo === "audio" && url && <audio src={url} controls className="w-full p-3" />}
            {m.tipo === "documento" && (
              // eslint-disable-next-line @next/next/no-img-element
              mini ? <img src={mini} alt="" className="w-full" /> : <p className="p-6 text-center">Documento sem pré-visualização.</p>
            )}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded border border-sepia-cafe/30 bg-papel-claro p-4 text-[0.95rem]">
            <dt className="text-tinta-desbotada">Tipo</dt><dd>{ROTULO_TIPO[m.tipo]}{m.exemplo ? " (exemplo)" : ""}</dd>
            {m.mime_type && (<><dt className="text-tinta-desbotada">Formato</dt><dd>{m.mime_type}</dd></>)}
            {m.tamanho_bytes ? (<><dt className="text-tinta-desbotada">Tamanho</dt><dd>{formatarTamanho(m.tamanho_bytes)}</dd></>) : null}
            {m.largura ? (<><dt className="text-tinta-desbotada">Dimensões</dt><dd>{m.largura} × {m.altura} px</dd></>) : null}
            {m.paginas ? (<><dt className="text-tinta-desbotada">Páginas</dt><dd>{m.paginas}</dd></>) : null}
            {m.duracao_segundos ? (<><dt className="text-tinta-desbotada">Duração</dt><dd>{formatarDuracao(m.duracao_segundos)}</dd></>) : null}
            <dt className="text-tinta-desbotada">Enviado em</dt><dd>{formatarDataHora(m.criado_em)}</dd>
          </dl>
          {url && <a href={url} target="_blank" className="botao botao-contorno">Abrir arquivo original</a>}
        </div>
        <div className="rounded border border-sepia-cafe/30 bg-papel-claro p-5">
          <FichaMidia midia={m} eventos={eventos ?? []} vinculados={m.evento_midias.map((e) => e.evento_id)} />
          {comMemorias && !semMigracao && (
            <FichaMemorias
              midiaId={m.id}
              tipo={m.tipo as "imagem" | "audio"}
              extras={(extras as Partial<ExtrasMidia>) ?? {}}
              pessoas={(pessoas as Pessoa[]) ?? []}
              fotos={(fotos as { id: string; titulo: string }[]) ?? []}
              marcacoes={((marcas as { id: string; nome_informado: string; pessoas: { nome: string } | { nome: string }[] | null }[]) ?? []).map((x) => ({
                id: x.id,
                nome: (Array.isArray(x.pessoas) ? x.pessoas[0]?.nome : x.pessoas?.nome) ?? x.nome_informado,
              }))}
            />
          )}
          {!m.excluido_em && (
            <div className="mt-8 border-t border-sepia-cafe/25 pt-5">
              <BotaoLixeira id={m.id} titulo={m.titulo} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
