import { exigirAdmin } from "@/lib/admin";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { alterarUsuario, convidarUsuario } from "../../acoes/usuarios";
import { clienteServico } from "@/lib/supabase/servidor";
import type { Perfil } from "@/lib/tipos";

export const metadata = { title: "Usuários" };

export default async function Usuarios() {
  const { supabase, user } = await exigirAdmin();
  const { data } = await supabase.from("perfis").select("id,nome,email,papel,ativo").order("criado_em");
  const lista = (data as Perfil[]) ?? [];
  const temServico = !!clienteServico();
  return (
    <div className="max-w-4xl">
      <h1 className="font-titulo text-4xl">Usuários</h1>
      <p className="mt-2">
        <strong>Administrador</strong>: faz tudo, inclusive excluir definitivamente e gerenciar pessoas. <strong>Editor</strong>: cria e
        edita eventos e arquivos, mas não exclui definitivamente nem gerencia usuários.
      </p>

      <section className="mt-6 rounded border border-sepia-cafe/30 bg-papel-claro p-5" aria-labelledby="titulo-convite">
        <h2 id="titulo-convite" className="rotulo !text-lg">Convidar pessoa</h2>
        {!temServico && (
          <p className="mb-3 rounded border-l-4 border-lacre bg-papiro p-3">
            Para enviar convites, configure a variável <code>SUPABASE_SERVICE_ROLE_KEY</code> no servidor.
          </p>
        )}
        <FormularioAcao acao={convidarUsuario} className="flex flex-wrap items-end gap-3">
          {(p) => (
            <>
              <div className="min-w-56 flex-1">
                <label htmlFor="c-email" className="rotulo">E-mail</label>
                <input id="c-email" name="email" type="email" required className="campo" />
              </div>
              <div className="min-w-44">
                <label htmlFor="c-nome" className="rotulo">Nome</label>
                <input id="c-nome" name="nome" className="campo" />
              </div>
              <div>
                <label htmlFor="c-papel" className="rotulo">Papel</label>
                <select id="c-papel" name="papel" className="campo" defaultValue="editor">
                  <option value="editor">Editor</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>
              <button className="botao botao-lacre" disabled={p || !temServico}>{p ? "Enviando…" : "Enviar convite"}</button>
            </>
          )}
        </FormularioAcao>
        <p className="ajuda mt-2">A pessoa recebe um e-mail com um link para entrar e definir a senha.</p>
      </section>

      <ul className="mt-6 space-y-3">
        {lista.map((u) => (
          <li key={u.id} className={`rounded border bg-papel-claro p-4 ${u.ativo ? "border-sepia-cafe/30" : "border-dashed border-tinta-desbotada/50 opacity-80"}`}>
            <FormularioAcao acao={alterarUsuario} className="flex flex-wrap items-end gap-4">
              {(p) => (
                <>
                  <input type="hidden" name="id" value={u.id} />
                  <div className="min-w-56 flex-1">
                    <p className="font-medium">{u.nome || "—"} {u.id === user.id && <span className="text-tinta-desbotada">(você)</span>}</p>
                    <p className="text-tinta-desbotada">{u.email}</p>
                  </div>
                  <div>
                    <label htmlFor={`p-${u.id}`} className="rotulo">Papel</label>
                    <select id={`p-${u.id}`} name="papel" defaultValue={u.papel} className="campo">
                      <option value="editor">Editor</option>
                      <option value="administrador">Administrador</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`a-${u.id}`} className="rotulo">Acesso</label>
                    <select id={`a-${u.id}`} name="ativo" defaultValue={u.ativo ? "sim" : "nao"} className="campo">
                      <option value="sim">Ativo</option>
                      <option value="nao">Desativado</option>
                    </select>
                  </div>
                  <button className="botao botao-contorno" disabled={p}>Salvar</button>
                </>
              )}
            </FormularioAcao>
          </li>
        ))}
      </ul>
    </div>
  );
}
