"use client";
import { useRef, useState } from "react";
import { Check, Paperclip, Send, X } from "lucide-react";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { BUCKET_CONTRIBUICOES } from "@/lib/config";
import { formatarTamanho } from "@/lib/midias";
import { enviarContribuicao } from "@/app/(site)/contato/acoes";
import { GravadorDepoimento } from "./GravadorDepoimento";

const LIMITE = 50 * 1024 * 1024;
const MAX_ARQUIVOS = 10;

function nomeSeguro(nome: string) {
  const ext = nome.includes(".") ? nome.slice(nome.lastIndexOf(".")).toLowerCase() : "";
  const base = nome
    .slice(0, nome.length - ext.length)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .slice(0, 80);
  return `${base || "arquivo"}${ext.replace(/[^.a-z0-9]/g, "")}`;
}

export function FormularioContribuicao({ habilitado }: { habilitado: boolean }) {
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [gravacao, setGravacao] = useState<File | null>(null);
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok">("livre");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const entrada = useRef<HTMLInputElement>(null);

  function adicionar(lista: FileList | null) {
    if (!lista) return;
    const novos: File[] = [];
    for (const f of Array.from(lista)) {
      if (f.size > LIMITE) {
        setErro(`O arquivo ${f.name} tem ${formatarTamanho(f.size)}. O limite é 50 MB por arquivo — para vídeos grandes, envie um link do YouTube no relato.`);
        continue;
      }
      novos.push(f);
    }
    setArquivos((a) => [...a, ...novos].slice(0, MAX_ARQUIVOS));
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const fd = new FormData(e.currentTarget);
    setEstado("enviando");
    try {
      const caminhos: string[] = [];
      const supabase = clienteNavegador();
      const todos = gravacao ? [gravacao, ...arquivos] : arquivos;
      for (let i = 0; i < todos.length; i++) {
        const f = todos[i];
        setMensagem(`Enviando arquivo ${i + 1} de ${todos.length}: ${f.name}…`);
        const caminho = `${crypto.randomUUID()}/${nomeSeguro(f.name)}`;
        const { error } = await supabase.storage.from(BUCKET_CONTRIBUICOES).upload(caminho, f, { contentType: f.type || undefined });
        if (error) throw new Error(`Não foi possível enviar ${f.name}. Verifique sua internet e tente de novo.`);
        caminhos.push(caminho);
      }
      setMensagem("Registrando…");
      const r = await enviarContribuicao({
        nome: String(fd.get("nome") ?? ""),
        email: String(fd.get("email") ?? ""),
        telefone: String(fd.get("telefone") ?? ""),
        relato: String(fd.get("relato") ?? ""),
        site: String(fd.get("site") ?? ""),
        arquivos: caminhos,
        tipo: gravacao ? "depoimento" : "envio",
      });
      if (!r.ok) throw new Error(r.erro);
      setEstado("ok");
    } catch (err) {
      setErro((err as Error).message || "Algo deu errado. Tente de novo.");
      setEstado("livre");
    } finally {
      setMensagem("");
    }
  }

  if (estado === "ok") {
    return (
      <div role="status" className="border border-[var(--linha)] bg-[var(--superficie)] p-6">
        <p className="flex items-center gap-2 font-titulo text-2xl text-tinta-ferro">
          <Check aria-hidden="true" /> Recebemos, muito obrigado!
        </p>
        <p className="mt-2">A secretaria vai olhar com carinho e, se precisar, entra em contato com você.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-5" noValidate={false}>
      {!habilitado && (
        <p className="border border-lacre/50 bg-[var(--superficie)] p-3 text-[0.98rem]">
          Modo demonstração: o envio fica ativo depois que o Supabase for configurado.
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="nome" className="rotulo">Seu nome</label>
          <input id="nome" name="nome" required autoComplete="name" className="campo" />
        </div>
        <div>
          <label htmlFor="email" className="rotulo">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" className="campo" aria-describedby="ajuda-contato" />
        </div>
        <div>
          <label htmlFor="telefone" className="rotulo">Telefone ou WhatsApp</label>
          <input id="telefone" name="telefone" type="tel" autoComplete="tel" className="campo" aria-describedby="ajuda-contato" />
        </div>
        <p id="ajuda-contato" className="ajuda sm:col-span-2">Preencha pelo menos um dos dois, para podermos falar com você.</p>
      </div>
      <div>
        <label htmlFor="relato" className="rotulo">O que você quer nos contar?</label>
        <textarea id="relato" name="relato" rows={6} className="campo" placeholder="Ex.: Esta foto é do casamento dos meus avós na igreja, em 1964. Na foto estão…" />
      </div>
      <div>
        <p className="rotulo">Prefere contar falando?</p>
        <p className="ajuda mb-2">Grave um depoimento aqui mesmo. Ele pode ir para a página do acontecimento, com o seu nome, depois que a secretaria ouvir.</p>
        <GravadorDepoimento aoMudar={setGravacao} desabilitado={estado === "enviando"} />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="site">Não preencha</label>
        <input id="site" name="site" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <p className="rotulo" id="rotulo-arquivos">Fotos ou documentos (opcional)</p>
        <p className="ajuda mb-2">Até {MAX_ARQUIVOS} arquivos de no máximo 50 MB cada: fotos, PDFs, documentos.</p>
        <input
          ref={entrada}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx,.odt,.xls,.xlsx,audio/*,video/*"
          className="sr-only"
          id="arquivos"
          aria-labelledby="rotulo-arquivos"
          onChange={(e) => {
            adicionar(e.target.files);
            e.target.value = "";
          }}
        />
        <button type="button" className="botao botao-contorno" onClick={() => entrada.current?.click()}>
          <Paperclip aria-hidden="true" size={20} /> Escolher arquivos
        </button>
        {arquivos.length > 0 && (
          <ul className="mt-3 space-y-2">
            {arquivos.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 bg-[var(--superficie)] px-3 py-1">
                <span className="truncate">
                  {f.name} <span className="text-tinta-desbotada">({formatarTamanho(f.size)})</span>
                </span>
                <button type="button" className="botao botao-discreto !min-h-[44px]" onClick={() => setArquivos((a) => a.filter((_, j) => j !== i))} aria-label={`Remover ${f.name}`}>
                  <X aria-hidden="true" size={20} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {erro && (
        <p role="alert" className="border border-lacre bg-[var(--superficie)] p-3 text-lacre">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="botao botao-lacre" disabled={estado === "enviando" || !habilitado}>
          <Send aria-hidden="true" size={20} /> {estado === "enviando" ? "Enviando…" : "Enviar para a secretaria"}
        </button>
        <span aria-live="polite" className="text-tinta-desbotada">{mensagem}</span>
      </div>
      <p className="ajuda">Nada é publicado automaticamente: a secretaria revisa tudo antes.</p>
    </form>
  );
}
