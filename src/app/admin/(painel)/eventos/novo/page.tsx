import { criarEvento } from "../../../acoes/eventos";
import { exigirMembro } from "@/lib/admin";

export const metadata = { title: "Novo evento" };

/** Mostra um botão (GET não deve criar registros); um clique cria o rascunho e abre o editor. */
export default async function NovoEvento() {
  await exigirMembro();
  return (
    <div className="max-w-xl">
      <h1 className="font-titulo text-4xl">Novo evento</h1>
      <p className="mt-3 text-lg">Vamos criar um rascunho. Ele só aparece no site quando você clicar em “Publicar”.</p>
      <form action={criarEvento} className="mt-6">
        <button className="botao botao-lacre" autoFocus>Criar rascunho e começar a editar</button>
      </form>
    </div>
  );
}
