import Link from "next/link";
import { exigirMembro } from "@/lib/admin";
import { BotaoEnviar } from "@/components/admin/BotaoEnviar";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { aprovarMarcacao, excluirPessoa, recusarMarcacao, salvarPessoa } from "../../acoes/pessoas";
import { formatarDataHora } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import type { Marcacao, Midia, Pessoa } from "@/lib/tipos";

export const metadata = { title: "Pessoas" };

type MarcacaoComFoto = Marcacao & {
  midia: Pick<Midia, "id" | "titulo" | "tipo" | "bucket" | "caminho_storage" | "miniatura_caminho" | "miniatura_grande_caminho" | "largura" | "altura"> | null;
};

const sem = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default async function PessoasAdmin() {
  const { supabase, ehAdmin } = await exigirMembro();
  const [{ data: dp, error: ep }, { data: dm }, { data: da }] = await Promise.all([
    supabase.from("pessoas").select("id,nome,slug,descricao,exemplo").order("nome"),
    supabase
      .from("marcacoes")
      .select("*, midia:midias(id,titulo,tipo,bucket,caminho_storage,miniatura_caminho,miniatura_grande_caminho,largura,altura)")
      .eq("status", "pendente")
      .order("criado_em", { ascending: true })
      .limit(100),
    supabase.from("marcacoes").select("pessoa_id").eq("status", "aprovada"),
  ]);

  if (ep?.code === "42P01") {
    return (
      <div className="max-w-4xl">
        <h1 className="font-titulo text-4xl">Pessoas</h1>
        <p className="mt-4 rounded border border-lacre/50 p-4 text-lacre">
          Esta parte precisa da migração <code>0004_memorias.sql</code> aplicada no banco. Depois dela, as marcações enviadas pelo público aparecem aqui.
        </p>
      </div>
    );
  }

  const pessoas = (dp as Pessoa[]) ?? [];
  const pendentes = (dm as MarcacaoComFoto[]) ?? [];
  const fotosPorPessoa = new Map<string, number>();
  for (const m of (da as { pessoa_id: string | null }[]) ?? []) if (m.pessoa_id) fotosPorPessoa.set(m.pessoa_id, (fotosPorPessoa.get(m.pessoa_id) ?? 0) + 1);

  return (
    <div className="max-w-4xl">
      <h1 className="font-titulo text-4xl">Pessoas</h1>
      <p className="mt-2">
        Quem aparece nas fotos. Visitantes apontam um rosto e dizem o nome (“Eu estava lá / Sei quem está aqui”); o nome só aparece no site depois de aprovado aqui.
      </p>

      <section className="mt-8" aria-labelledby="titulo-fila">
        <h2 id="titulo-fila" className="font-titulo text-3xl">
          Marcações para revisar {pendentes.length > 0 && <span className="text-lacre">({pendentes.length})</span>}
        </h2>
        {pendentes.length === 0 ? (
          <p className="mt-3 text-tinta-desbotada">Nenhuma marcação esperando revisão.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pendentes.map((m) => {
              const mini = m.midia ? urlMiniatura(m.midia, true) : null;
              const parecida = pessoas.find((p) => sem(p.nome) === sem(m.nome_informado));
              return (
                <li key={m.id} className="grid gap-5 rounded border border-sepia-cafe/30 bg-papel-claro p-5 sm:grid-cols-[220px_1fr]">
                  <div>
                    <div className="relative overflow-hidden rounded bg-sepia-cafe/15" style={{ aspectRatio: m.midia?.largura && m.midia?.altura ? m.midia.largura / m.midia.altura : 4 / 3 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {mini && <img src={mini} alt="" className="h-full w-full object-cover" />}
                      {m.x != null && m.y != null && (
                        <span
                          aria-hidden="true"
                          className="absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-lacre/70 shadow-[0_0_0_2px_rgba(0,0,0,0.5)]"
                          style={{ left: `${m.x}%`, top: `${m.y}%` }}
                        />
                      )}
                    </div>
                    {m.midia && (
                      <Link href={`/admin/midias/${m.midia.id}`} className="mt-2 block text-[0.95rem] underline">
                        {m.midia.titulo || "Abrir a ficha da foto"}
                      </Link>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-titulo text-2xl">{m.nome_informado}</p>
                    <p className="text-tinta-desbotada">
                      {m.relacao === "sou-eu" ? "A própria pessoa disse: “sou eu”." : `Reconhecido por ${m.nome_remetente || "alguém sem nome"}.`}
                      {" "}
                      <time dateTime={m.criado_em}>{formatarDataHora(m.criado_em)}</time>
                    </p>
                    {(m.nome_remetente || m.contato_remetente) && (
                      <p className="text-[0.95rem] text-tinta-desbotada">
                        Enviado por {m.nome_remetente || "—"}
                        {m.contato_remetente && <> · {m.contato_remetente}</>}
                      </p>
                    )}
                    <FormularioAcao acao={aprovarMarcacao} className="mt-4 space-y-3">
                      <input type="hidden" name="id" value={m.id} />
                      <div>
                        <label htmlFor={`pessoa-${m.id}`} className="rotulo">Quem é</label>
                        <select id={`pessoa-${m.id}`} name="pessoa" defaultValue={parecida?.id ?? "nova"} className="campo">
                          <option value="nova">Pessoa nova (nome abaixo)</option>
                          {pessoas.map((p) => (
                            <option key={p.id} value={p.id}>{p.nome}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`nome-${m.id}`} className="rotulo">Nome da pessoa nova</label>
                        <input id={`nome-${m.id}`} name="nome_novo" defaultValue={m.nome_informado} className="campo" />
                        <p className="ajuda">Usado só se “Pessoa nova” estiver escolhido. Corrija a grafia se precisar.</p>
                      </div>
                      <BotaoEnviar className="botao botao-lacre">Aprovar marcação</BotaoEnviar>
                    </FormularioAcao>
                    <FormularioAcao acao={recusarMarcacao} confirmar="Recusar esta marcação?" className="mt-2">
                      <input type="hidden" name="id" value={m.id} />
                      <button className="botao botao-contorno">Recusar</button>
                    </FormularioAcao>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12" aria-labelledby="titulo-pessoas">
        <h2 id="titulo-pessoas" className="font-titulo text-3xl">Pessoas no acervo</h2>
        <div className="mt-4 rounded border border-sepia-cafe/30 bg-papel-claro p-4">
          <h3 className="rotulo !text-lg">Nova pessoa</h3>
          <FormularioAcao acao={salvarPessoa} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
            <div>
              <label htmlFor="nova-nome" className="rotulo">Nome</label>
              <input id="nova-nome" name="nome" required className="campo" />
            </div>
            <div>
              <label htmlFor="nova-desc" className="rotulo">Quem é (opcional)</label>
              <input id="nova-desc" name="descricao" className="campo" placeholder="Ex.: Diaconisa por quarenta anos, regeu o coral infantil." />
            </div>
            <BotaoEnviar className="botao botao-lacre">Criar</BotaoEnviar>
          </FormularioAcao>
        </div>
        {pessoas.length === 0 ? (
          <p className="mt-4 text-tinta-desbotada">Ainda não há pessoas cadastradas.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pessoas.map((p) => (
              <li key={p.id} className="rounded border border-sepia-cafe/30 bg-papel-claro p-4">
                <FormularioAcao acao={salvarPessoa} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
                  <input type="hidden" name="id" value={p.id} />
                  <div>
                    <label htmlFor={`nome-p-${p.id}`} className="rotulo">Nome</label>
                    <input id={`nome-p-${p.id}`} name="nome" defaultValue={p.nome} required className="campo" />
                  </div>
                  <div>
                    <label htmlFor={`desc-p-${p.id}`} className="rotulo">Quem é</label>
                    <input id={`desc-p-${p.id}`} name="descricao" defaultValue={p.descricao ?? ""} className="campo" />
                  </div>
                  <BotaoEnviar className="botao botao-contorno">Salvar</BotaoEnviar>
                </FormularioAcao>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-[0.95rem] text-tinta-desbotada">
                  <span>
                    {fotosPorPessoa.get(p.id) ?? 0} {fotosPorPessoa.get(p.id) === 1 ? "foto marcada" : "fotos marcadas"}
                  </span>
                  <Link href={`/pessoa/${p.slug}`} target="_blank" className="underline">
                    Ver a página pública
                  </Link>
                  {ehAdmin && (
                    <FormularioAcao acao={excluirPessoa} confirmar={`Excluir “${p.nome}”? As marcações dela voltam para a fila de revisão.`}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="botao botao-discreto !text-lacre">Excluir</button>
                    </FormularioAcao>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
