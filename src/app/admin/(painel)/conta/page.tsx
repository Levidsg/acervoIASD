import { exigirMembro } from "@/lib/admin";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { atualizarConta } from "../../acoes/conta";

export const metadata = { title: "Minha conta" };

export default async function Conta({ searchParams }: { searchParams: Promise<{ "definir-senha"?: string }> }) {
  const { perfil, user } = await exigirMembro();
  const definir = (await searchParams)["definir-senha"];
  return (
    <div className="max-w-xl">
      <h1 className="font-titulo text-4xl">Minha conta</h1>
      {definir && (
        <p className="mt-4 rounded border-l-4 border-lacre bg-papel-claro p-3">
          Bem-vindo(a)! Defina abaixo uma senha para entrar das próximas vezes.
        </p>
      )}
      <FormularioAcao acao={atualizarConta} className="mt-6 space-y-4 rounded border border-sepia-cafe/30 bg-papel-claro p-5">
        {(pendente) => (
          <>
            <p className="text-tinta-desbotada">E-mail: {user.email}</p>
            <div>
              <label htmlFor="nome" className="rotulo">Seu nome</label>
              <input id="nome" name="nome" defaultValue={perfil.nome ?? ""} className="campo" />
            </div>
            <div>
              <label htmlFor="senha" className="rotulo">Nova senha</label>
              <input id="senha" name="senha" type="password" autoComplete="new-password" minLength={8} className="campo" aria-describedby="ajuda-senha" />
              <p id="ajuda-senha" className="ajuda">Deixe em branco para manter a senha atual. Mínimo de 8 caracteres.</p>
            </div>
            <div>
              <label htmlFor="confirmacao" className="rotulo">Repita a nova senha</label>
              <input id="confirmacao" name="confirmacao" type="password" autoComplete="new-password" className="campo" />
            </div>
            <button className="botao botao-lacre" disabled={pendente}>{pendente ? "Salvando…" : "Salvar"}</button>
          </>
        )}
      </FormularioAcao>
    </div>
  );
}
