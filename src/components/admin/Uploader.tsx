"use client";
import { useCallback, useImperativeHandle, useRef, useState, type Ref } from "react";
import { useRouter } from "next/navigation";
import { Upload as TusUpload } from "tus-js-client";
import { AlertTriangle, Check, ChevronDown, Link2, Loader2, Pause, Play, Upload, X } from "lucide-react";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { BUCKET_PUBLICO, supabaseUrl, supabaseAnonKey } from "@/lib/config";
import { formatarTamanho } from "@/lib/midias";
import {
  classificar,
  converterHeic,

  nomeSeguro,
  processarAudio,
  processarImagem,
  processarPdf,
  processarVideo,
  tituloDoArquivo,
  type Extras,
} from "@/lib/processamento";
import { criarVideoExterno, registrarMidia } from "@/app/admin/acoes/midias";
import { FichaMidia, type EventoOpcao } from "./FichaMidia";
import type { Midia } from "@/lib/tipos";

type Estado = "preparando" | "enviando" | "pausado" | "registrando" | "pronto" | "erro";

interface Item {
  chave: string;
  nome: string;
  tamanho: number;
  estado: Estado;
  progresso: number;
  erro?: string;
  midia?: Midia;
  fichaAberta?: boolean;
}

/** O que o editor do evento consegue pedir ao envio embutido. */
export interface ControleUploader {
  abrir: () => void;
  adicionar: (lista: FileList | File[]) => void;
}

/**
 * Envio de arquivos e links. Na página Fotos e arquivos aparece completo;
 * dentro do editor do evento (`embutido`) some a área grande de arrastar,
 * quem abre a escolha de arquivos é o botão do editor, e cada arquivo pronto
 * entra direto na lista do evento por `aoEnviar`.
 */
export function Uploader({
  eventos,
  eventoId,
  eventoTitulo,
  embutido = false,
  aoEnviar,
  aoAtualizar,
  ref,
}: {
  eventos: EventoOpcao[];
  eventoId?: string;
  eventoTitulo?: string;
  embutido?: boolean;
  aoEnviar?: (m: Midia) => void;
  aoAtualizar?: (id: string, campos: Partial<Midia>) => void;
  ref?: Ref<ControleUploader>;
}) {
  const router = useRouter();
  const recarregar = () => {
    if (!aoEnviar) router.refresh();
  };
  const [itens, setItens] = useState<Item[]>([]);
  const [rejeitados, setRejeitados] = useState<string[]>([]);
  const [arrastando, setArrastando] = useState(false);
  const [link, setLink] = useState("");
  const [enviandoLink, setEnviandoLink] = useState(false);
  const [erroLink, setErroLink] = useState("");
  const uploads = useRef(new Map<string, TusUpload>());
  const entrada = useRef<HTMLInputElement>(null);

  const atualizar = useCallback((chave: string, p: Partial<Item>) => setItens((l) => l.map((i) => (i.chave === chave ? { ...i, ...p } : i))), []);

  async function processar(original: File, chave: string, regraTipo: ReturnType<typeof classificar>) {
    if (!regraTipo.ok) return;
    const { regra } = regraTipo;
    let mime = regraTipo.mime;
    try {
      let arquivo = original;
      if (mime === "image/heic") {
        arquivo = await converterHeic(original);
        mime = "image/jpeg";
        atualizar(chave, { nome: arquivo.name, tamanho: arquivo.size });
      }
      let extras: Extras = {};
      if (regra.tipo === "imagem") extras = await processarImagem(arquivo);
      else if (regra.tipo === "video") extras = await processarVideo(arquivo);
      else if (regra.tipo === "audio") extras = await processarAudio(arquivo);
      else if (mime === "application/pdf") extras = await processarPdf(arquivo);

      const supabase = clienteNavegador();
      const uuid = crypto.randomUUID();
      const caminho = `${regra.pasta}/${new Date().getFullYear()}/${uuid}-${nomeSeguro(arquivo.name)}`;

      let mini400: string | null = null;
      let mini1200: string | null = null;
      if (extras.mini400) {
        mini400 = `miniaturas/${uuid}-400.webp`;
        mini1200 = `miniaturas/${uuid}-1200.webp`;
        const [a, b] = await Promise.all([
          supabase.storage.from(BUCKET_PUBLICO).upload(mini400, extras.mini400, { contentType: "image/webp" }),
          supabase.storage.from(BUCKET_PUBLICO).upload(mini1200, extras.mini1200!, { contentType: "image/webp" }),
        ]);
        if (a.error || b.error) {
          mini400 = null;
          mini1200 = null;
        }
      }

      atualizar(chave, { estado: "enviando" });
      await enviarTus(chave, arquivo, regra.bucket, caminho, mime);

      atualizar(chave, { estado: "registrando", progresso: 100 });
      const r = await registrarMidia({
        tipo: regra.tipo,
        titulo: tituloDoArquivo(original.name),
        bucket: regra.bucket,
        caminho_storage: caminho,
        miniatura_caminho: mini400,
        miniatura_grande_caminho: mini1200,
        mime_type: mime,
        tamanho_bytes: arquivo.size,
        largura: extras.largura ?? null,
        altura: extras.altura ?? null,
        paginas: extras.paginas ?? null,
        duracao_segundos: extras.duracao ?? null,
        eventoId: eventoId ?? null,
      });
      if (!r.ok) throw new Error(r.mensagem);
      atualizar(chave, { estado: "pronto", midia: r.midia, fichaAberta: true });
      aoEnviar?.(r.midia);
      recarregar();
    } catch (e) {
      atualizar(chave, { estado: "erro", erro: (e as Error).message || "Falha no envio." });
    }
  }

  async function enviarTus(chave: string, arquivo: File, bucket: string, caminho: string, mime: string) {
    const supabase = clienteNavegador();
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error("Sua sessão expirou. Entre de novo.");
    return new Promise<void>((ok, falha) => {
      const up = new TusUpload(arquivo, {
        endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        // O token vai só no onBeforeRequest: definir o cabeçalho nos dois lugares
        // faz o navegador juntar os valores ("Bearer a, Bearer b") e o Storage recusa.
        headers: { apikey: supabaseAnonKey, "x-upsert": "false" },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024, // exigido pelo Supabase
        metadata: { bucketName: bucket, objectName: caminho, contentType: mime, cacheControl: "31536000" },
        onBeforeRequest: async (req) => {
          // Renova o token a cada pedaço: envios longos podem passar da validade.
          const { data: s } = await supabase.auth.getSession();
          req.setHeader("authorization", `Bearer ${(s.session ?? data.session)!.access_token}`);
        },
        onProgress: (enviados, total) => atualizar(chave, { progresso: Math.round((enviados / total) * 100) }),
        onError: (erro) => {
          const texto = String(erro);
          falha(
            new Error(
              texto.includes("413") || texto.toLowerCase().includes("maximum size")
                ? `O arquivo ${arquivo.name} é maior do que o limite configurado no Supabase. Veja o README (limite global de upload).`
                : texto.includes("403")
                  ? "Sem permissão para enviar. Seu acesso ao painel está ativo?"
                  : `O envio de ${arquivo.name} falhou. Verifique a internet e clique em “Tentar de novo”.`,
            ),
          );
        },
        onSuccess: () => ok(),
      });
      uploads.current.set(chave, up);
      up.findPreviousUploads().then((anteriores) => {
        if (anteriores.length) up.resumeFromPreviousUpload(anteriores[0]);
        up.start();
      });
    });
  }

  const arquivosOriginais = useRef(new Map<string, File>());

  function adicionar(lista: FileList | File[]) {
    const novos: Item[] = [];
    const erros: string[] = [];
    for (const f of Array.from(lista)) {
      const c = classificar(f);
      if (!c.ok) {
        erros.push(c.erro);
        continue;
      }
      const chave = crypto.randomUUID();
      arquivosOriginais.current.set(chave, f);
      novos.push({ chave, nome: f.name, tamanho: f.size, estado: "preparando", progresso: 0 });
      setTimeout(() => processar(f, chave, c), 0);
    }
    setRejeitados(erros);
    setItens((l) => [...novos, ...l]);
  }

  useImperativeHandle(ref, () => ({ abrir: () => entrada.current?.click(), adicionar }));

  function pausar(chave: string) {
    uploads.current.get(chave)?.abort();
    atualizar(chave, { estado: "pausado" });
  }
  function retomar(chave: string) {
    const up = uploads.current.get(chave);
    if (!up) return;
    atualizar(chave, { estado: "enviando" });
    up.findPreviousUploads().then((ant) => {
      if (ant.length) up.resumeFromPreviousUpload(ant[0]);
      up.start();
    });
  }
  function tentarDeNovo(chave: string) {
    const f = arquivosOriginais.current.get(chave);
    if (!f) return;
    atualizar(chave, { estado: "preparando", erro: undefined, progresso: 0 });
    processar(f, chave, classificar(f));
  }
  function cancelar(chave: string) {
    uploads.current.get(chave)?.abort(true);
    setItens((l) => l.filter((i) => i.chave !== chave));
  }

  async function adicionarLink(e: React.FormEvent) {
    e.preventDefault();
    setErroLink("");
    setEnviandoLink(true);
    const r = await criarVideoExterno(link, eventoId);
    setEnviandoLink(false);
    if (!r.ok) {
      setErroLink(r.mensagem);
      return;
    }
    setLink("");
    setItens((l) => [{ chave: r.midia.id, nome: r.midia.titulo, tamanho: 0, estado: "pronto", progresso: 100, midia: r.midia, fichaAberta: true }, ...l]);
    aoEnviar?.(r.midia);
    recarregar();
  }

  const emAndamento = itens.filter((i) => ["preparando", "enviando", "registrando"].includes(i.estado)).length;

  const campoArquivos = (
    <input
      ref={entrada}
      id="arquivos"
      type="file"
      multiple
      className="sr-only"
      accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.mp4,.m4v,.mov,.webm,.pdf,.docx,.xlsx,.odt,.mp3,.m4a,.wav"
      onChange={(e) => {
        if (e.target.files) adicionar(e.target.files);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className={embutido ? "space-y-4" : "space-y-5"}>
      {embutido && campoArquivos}
      {eventoId && !embutido && (
        <p className="rounded border-l-4 border-verde-oxidado bg-papel-claro p-3">
          Os arquivos enviados aqui serão vinculados ao evento <strong>{eventoTitulo}</strong>.{" "}
          <a href={`/admin/eventos/${eventoId}`} className="text-lacre underline">Voltar ao evento</a>
        </p>
      )}
      {!embutido && (
      <div
        data-tour="up-area"
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          if (e.dataTransfer.files.length) adicionar(e.dataTransfer.files);
        }}
        className={`rounded-md border-[3px] border-dashed p-8 text-center transition-colors duration-150 sm:p-12 ${
          arrastando ? "border-lacre bg-lacre/5" : "border-sepia-cafe/50 bg-papel-claro"
        }`}
      >
        <Upload aria-hidden="true" size={44} className="mx-auto text-sepia-cafe" />
        <p className="mt-3 font-titulo text-2xl">Arraste fotos, vídeos e documentos aqui</p>
        <p className="mt-1 text-tinta-desbotada">ou</p>
        {campoArquivos}

        <button type="button" className="botao botao-lacre mt-2" onClick={() => entrada.current?.click()}>
          Clique para escolher arquivos
        </button>
        <p className="ajuda mx-auto mt-4 max-w-2xl">
          Fotos JPG, PNG, WebP ou HEIC até 25 MB · Clipes de vídeo MP4, MOV ou WebM até 50 MB · Documentos PDF, DOCX, XLSX ou ODT até 50 MB ·
          Áudios MP3, M4A ou WAV até 50 MB. Pode enviar vários de uma vez. Vídeos maiores: publique no YouTube e cole o link abaixo.
        </p>
      </div>
      )}

      <form onSubmit={adicionarLink} data-tour={embutido ? undefined : "up-link"} className={embutido ? "" : "rounded border border-sepia-cafe/30 bg-papel-claro p-4"}>
        <label htmlFor={embutido ? "link-video-evento" : "link-video"} className="rotulo flex items-center gap-2">
          <Link2 aria-hidden="true" size={18} /> {embutido ? "Vídeo do YouTube ou Vimeo: cole o link" : "Ou cole o link de um vídeo do YouTube ou Vimeo"}
        </label>
        <div className="flex flex-wrap gap-2">
          <input id={embutido ? "link-video-evento" : "link-video"} type="url" className="campo min-w-60 flex-1" placeholder="https://www.youtube.com/watch?v=…" value={link} onChange={(e) => setLink(e.target.value)} required />
          <button className="botao botao-contorno" disabled={enviandoLink}>{enviandoLink ? "Buscando…" : "Adicionar vídeo"}</button>
        </div>
        {!embutido && <p className="ajuda mt-1">O título e a miniatura são buscados automaticamente.</p>}
        {erroLink && <p role="alert" className="mt-2 text-lacre">{erroLink}</p>}
      </form>

      {rejeitados.length > 0 && (
        <div role="alert" className="space-y-2 rounded border-l-4 border-lacre bg-papel-claro p-4">
          {rejeitados.map((r) => (
            <p key={r} className="flex items-start gap-2">
              <AlertTriangle aria-hidden="true" size={18} className="mt-1 shrink-0 text-lacre" /> {r}
            </p>
          ))}
        </div>
      )}

      {itens.length > 0 && (
        <section aria-labelledby="titulo-fila">
          <h2 id="titulo-fila" className={embutido ? "rotulo !mb-0" : "font-titulo text-2xl"}>
            {embutido ? "Enviados agora" : "Envios desta sessão"} {emAndamento > 0 && <span className="text-lg text-tinta-desbotada">({emAndamento} em andamento — não feche a página)</span>}
          </h2>
          <ul className="mt-3 space-y-3">
            {itens.map((i) => (
              <li key={i.chave} className="rounded border border-sepia-cafe/30 bg-papel-claro">
                <div className="flex flex-wrap items-center gap-3 p-3">
                  <span className="grid h-9 w-9 place-items-center" aria-hidden="true">
                    {i.estado === "pronto" ? <Check className="text-verde-oxidado" /> : i.estado === "erro" ? <AlertTriangle className="text-lacre" /> : i.estado === "pausado" ? <Pause /> : <Loader2 className="animate-spin" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{i.midia?.titulo ?? i.nome}</p>
                    <p className="text-[0.92rem] text-tinta-desbotada">
                      {i.tamanho ? `${formatarTamanho(i.tamanho)} · ` : ""}
                      {
                        {
                          preparando: "Preparando (gerando miniaturas)…",
                          enviando: `Enviando… ${i.progresso}%`,
                          pausado: `Pausado em ${i.progresso}%`,
                          registrando: "Finalizando…",
                          pronto: embutido ? "Já está na lista do evento. Preencha a ficha abaixo." : "Enviado. Preencha a ficha abaixo.",
                          erro: "Erro",
                        }[i.estado]
                      }
                    </p>
                    {(i.estado === "enviando" || i.estado === "pausado") && (
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-papiro" role="progressbar" aria-valuenow={i.progresso} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso de ${i.nome}`}>
                        <div className="h-full bg-lacre transition-[width] duration-200" style={{ width: `${i.progresso}%` }} />
                      </div>
                    )}
                    {i.erro && <p role="alert" className="mt-1 text-lacre">{i.erro}</p>}
                  </div>
                  <div className="flex gap-1">
                    {i.estado === "enviando" && (
                      <button type="button" className="botao botao-contorno" onClick={() => pausar(i.chave)}><Pause aria-hidden="true" size={18} /> Pausar</button>
                    )}
                    {i.estado === "pausado" && (
                      <button type="button" className="botao botao-contorno" onClick={() => retomar(i.chave)}><Play aria-hidden="true" size={18} /> Retomar</button>
                    )}
                    {i.estado === "erro" && (
                      <button type="button" className="botao botao-contorno" onClick={() => tentarDeNovo(i.chave)}>Tentar de novo</button>
                    )}
                    {i.estado === "pronto" && i.midia && (
                      <button type="button" className="botao botao-contorno" aria-expanded={!!i.fichaAberta} onClick={() => atualizar(i.chave, { fichaAberta: !i.fichaAberta })}>
                        Ficha <ChevronDown aria-hidden="true" size={18} className={i.fichaAberta ? "rotate-180" : ""} />
                      </button>
                    )}
                    {i.estado !== "pronto" && i.estado !== "registrando" && (
                      <button type="button" className="botao botao-discreto" onClick={() => cancelar(i.chave)} aria-label={`Cancelar ${i.nome}`}><X aria-hidden="true" size={20} /></button>
                    )}
                  </div>
                </div>
                {i.estado === "pronto" && i.midia && i.fichaAberta && (
                  <div className="border-t border-sepia-cafe/25 p-4">
                    <FichaMidia
                      midia={i.midia}
                      eventos={eventos}
                      vinculados={eventoId ? [eventoId] : []}
                      compacta={embutido}
                      aoSalvar={(campos) => {
                        atualizar(i.chave, { fichaAberta: false, midia: { ...i.midia!, ...campos } });
                        aoAtualizar?.(i.midia!.id, campos);
                      }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="sr-only" aria-live="polite">{emAndamento ? `${emAndamento} envios em andamento` : ""}</p>
    </div>
  );
}

