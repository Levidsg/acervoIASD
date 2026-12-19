import { exigirMembro } from "@/lib/admin";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { Carimbo } from "@/components/papel/Carimbo";
import { excluirCategoria, salvarCategoria } from "../../acoes/categorias";
import type { Categoria, CorCategoria } from "@/lib/tipos";

export const metadata = { title: "Categorias" };

const CORES: { valor: CorCategoria; nome: string }[] = [
  { valor: "lacre", nome: "Vermelho lacre" },
  { valor: "sepia-cafe", nome: "Sépia café" },
  { valor: "verde-oxidado", nome: "Verde oxidado" },
  { valor: "tinta-ferro", nome: "Tinta ferro (marrom-escuro)" },
  { valor: "tinta-desbotada", nome: "Tinta desbotada" },
];

function Campos({ c, prefixo }: { c?: Categoria; prefixo: string }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="min-w-48 flex-1">
        <label htmlFor={`${prefixo}-nome`} className="rotulo">Nome</label>
        <input id={`${prefixo}-nome`} name="nome" defaultValue={c?.nome} required className="campo" />
      </div>
      <div className="w-60">
        <label htmlFor={`${prefixo}-cor`} className="rotulo">Cor do carimbo</label>
        <select id={`${prefixo}-cor`} name="cor" defaultValue={c?.cor ?? "lacre"} className="campo">
          {CORES.map((k) => <option key={k.valor} value={k.valor}>{k.nome}</option>)}
        </select>
      </div>
      <div className="w-24">
        <label htmlFor={`${prefixo}-ordem`} className="rotulo">Ordem</label>
        <input id={`${prefixo}-ordem`} name="ordem" type="number" defaultValue={c?.ordem ?? 0} className="campo" />
      </div>
    </>
  );
}

export default async function Categorias() {
  const { supabase, ehAdmin } = await exigirMembro();
  const { data } = await supabase.from("categorias").select("*").order("ordem");
  const lista = (data as Categoria[]) ?? [];
  return (
    <div className="max-w-4xl">
      <h1 className="font-titulo text-4xl">Categorias</h1>
      <p className="mt-2">Usadas nos filtros da linha do tempo. A cor define o carimbo do ano nos cartões.</p>

      <section className="mt-6 rounded border border-sepia-cafe/30 bg-papel-claro p-4" aria-labelledby="nova-cat">
        <h2 id="nova-cat" className="rotulo !text-lg">Nova categoria</h2>
        <FormularioAcao acao={salvarCategoria} className="flex flex-wrap items-end gap-3">
          {(p) => (
            <>
              <Campos prefixo="nova" />
              <button className="botao botao-lacre" disabled={p}>Criar</button>
            </>
          )}
        </FormularioAcao>
      </section>

      <ul className="mt-6 space-y-3">
        {lista.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-4 rounded border border-sepia-cafe/30 bg-papel-claro p-4">
            <Carimbo texto="1950" cor={c.cor} tamanho={64} rotacao={-3} />
            <FormularioAcao acao={salvarCategoria} className="flex flex-1 flex-wrap items-end gap-3">
              {(p) => (
                <>
                  <Campos c={c} prefixo={c.id} />
                  <button className="botao botao-contorno" disabled={p}>Salvar</button>
                </>
              )}
            </FormularioAcao>
            {ehAdmin && (
              <FormularioAcao acao={excluirCategoria} confirmar={`Excluir a categoria “${c.nome}”? Os eventos continuam, só perdem essa categoria.`}>
                <input type="hidden" name="id" value={c.id} />
                <button className="botao botao-discreto !text-lacre">Excluir</button>
              </FormularioAcao>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
