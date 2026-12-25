import { BotaoEnviar } from "@/components/admin/BotaoEnviar";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { removerMarcacao, salvarMemoriasMidia } from "@/app/admin/acoes/memorias";
import type { ExtrasMidia, Pessoa } from "@/lib/tipos";

export interface MarcacaoDaFoto {
  id: string;
  nome: string;
}

/**
 * Bloco "Para quem viveu a história" na ficha: pergunta e foto de hoje (fotos), depoimento (áudios),
 * e os nomes já aprovados na foto. Fica separado da ficha principal para funcionar mesmo antes da migração 0004.
 */
export function FichaMemorias({
  midiaId,
  tipo,
  extras,
  pessoas,
  fotos,
  marcacoes,
}: {
  midiaId: string;
  tipo: "imagem" | "audio";
  extras: Partial<ExtrasMidia>;
  pessoas: Pessoa[];
  fotos: { id: string; titulo: string }[];
  marcacoes: MarcacaoDaFoto[];
}) {
  return (
    <section aria-labelledby="titulo-memorias" className="mt-8 border-t border-sepia-cafe/25 pt-5">
      <h2 id="titulo-memorias" className="font-titulo text-2xl">Para quem viveu a história</h2>
      <FormularioAcao acao={salvarMemoriasMidia} className="mt-4 space-y-4">
        <input type="hidden" name="id" value={midiaId} />
        {tipo === "imagem" ? (
          <>
            <div>
              <label htmlFor="mem-pergunta" className="rotulo">Pergunta para o público (opcional)</label>
              <input id="mem-pergunta" name="pergunta" defaultValue={extras.pergunta ?? ""} className="campo" placeholder="Ex.: Alguém sabe em que rua ficava esta casa?" />
              <p className="ajuda">Aparece embaixo da foto como “Você sabe…?”. As respostas chegam em Contribuições. Sem pergunta, fotos sem legenda pedem ajuda para identificar.</p>
            </div>
            <div>
              <label htmlFor="mem-hoje" className="rotulo">Foto do mesmo lugar hoje (antes e depois)</label>
              <select id="mem-hoje" name="foto_atual_id" defaultValue={extras.foto_atual_id ?? ""} className="campo">
                <option value="">Nenhuma</option>
                {fotos.map((f) => (
                  <option key={f.id} value={f.id}>{f.titulo}</option>
                ))}
              </select>
              <p className="ajuda">Envie antes a foto atual pela biblioteca, tirada do mesmo ponto. No site aparece um comparador para arrastar.</p>
            </div>
          </>
        ) : (
          <>
            <label className="flex min-h-[44px] items-center gap-3">
              <input type="checkbox" name="depoimento" defaultChecked={!!extras.depoimento} className="size-5 accent-lacre" />
              <span>É um depoimento (aparece na seção “Depoimentos” do acontecimento)</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mem-narrador" className="rotulo">Quem fala</label>
                <input id="mem-narrador" name="narrador" defaultValue={extras.narrador ?? ""} className="campo" />
              </div>
              <div>
                <label htmlFor="mem-pessoa" className="rotulo">Ligar à página da pessoa</label>
                <select id="mem-pessoa" name="narrador_pessoa_id" defaultValue={extras.narrador_pessoa_id ?? ""} className="campo">
                  <option value="">Nenhuma</option>
                  {pessoas.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="mem-transcricao" className="rotulo">Transcrição</label>
              <textarea id="mem-transcricao" name="transcricao" rows={8} defaultValue={extras.transcricao ?? ""} className="campo" />
              <p className="ajuda">Para quem não pode ouvir, e para a busca do site encontrar o que foi dito.</p>
            </div>
          </>
        )}
        <BotaoEnviar className="botao botao-lacre">Salvar</BotaoEnviar>
      </FormularioAcao>

      {tipo === "imagem" && marcacoes.length > 0 && (
        <div className="mt-6 border-t border-sepia-cafe/25 pt-4">
          <h3 className="rotulo !text-lg">Nomes nesta foto</h3>
          <ul className="mt-2 space-y-1">
            {marcacoes.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3">
                <span>{m.nome}</span>
                <FormularioAcao acao={removerMarcacao} confirmar={`Tirar “${m.nome}” desta foto?`}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="midia_id" value={midiaId} />
                  <button className="botao botao-discreto !text-lacre">Retirar</button>
                </FormularioAcao>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
