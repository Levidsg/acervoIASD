"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, ArrowDown, ArrowUp, Eye, FileText, Film, GripVertical, Image as IconeImagem, Music, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { EditorTexto } from "./EditorTexto";
import { SeletorMidias } from "./SeletorMidias";
import { Uploader, type ControleUploader } from "./Uploader";
import { salvarEvento, excluirEvento, type DadosEvento } from "@/app/admin/acoes/eventos";
import { nomeMes, partesData, formatarDataHora } from "@/lib/datas";
import { slugificar } from "@/lib/tiptap";
import { urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import type { Categoria, EventoCompleto, Midia, PrecisaoData, TiptapNode } from "@/lib/tipos";

const INTERVALO_AUTOSAVE = 10_000;

export function EditorEvento({ evento, categorias, ehAdmin, novo }: { evento: EventoCompleto; categorias: Categoria[]; ehAdmin: boolean; novo: boolean }) {
  const p = partesData(evento.data_inicio);
  const [titulo, setTitulo] = useState(novo ? "" : evento.titulo);
  const [slug, setSlug] = useState(novo ? "" : evento.slug);
  const [slugManual, setSlugManual] = useState(!novo);
  const [precisao, setPrecisao] = useState<PrecisaoData>(evento.precisao_data);
  const [ano, setAno] = useState(String(p.ano));
  const [mes, setMes] = useState(p.mes);
  const [dia, setDia] = useState(String(p.dia));
  const [resumo, setResumo] = useState(evento.resumo ?? "");
  const [conteudo, setConteudo] = useState<TiptapNode | null>(evento.conteudo);
  const [cats, setCats] = useState<string[]>(evento.categorias.map((c) => c.id));
  const [midias, setMidias] = useState<Midia[]>(evento.midias);
  const [capa, setCapa] = useState<string | null>(evento.capa_midia_id);
  const [status, setStatus] = useState(evento.status);
  const [sujo, setSujo] = useState(false);
  const [salvoEm, setSalvoEm] = useState<string | null>(evento.atualizado_em);
  const [mensagem, setMensagem] = useState<{ ok: boolean; texto: string } | null>(null);
  const [seletor, setSeletor] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const envio = useRef<ControleUploader>(null);
  const [salvando, iniciar] = useTransition();
  const versao = useRef(0);

  const marcar = useCallback(() => {
    versao.current++;
    setSujo(true);
  }, []);

  function montar(statusDesejado = status): DadosEvento {
    return {
      titulo,
      slug: slug || slugificar(titulo),
      precisao,
      ano: Number(ano),
      mes,
      dia: Number(dia),
      resumo,
      conteudo,
      categorias: cats,
      midias: midias.map((m) => m.id),
      capa_midia_id: capa,
      status: statusDesejado,
    };
  }

  async function salvar(statusDesejado = status, silencioso = false): Promise<boolean> {
    const v = versao.current;
    const r = await salvarEvento(evento.id, montar(statusDesejado));
    if (r.ok) {
      setStatus(statusDesejado);
      setSalvoEm(r.atualizado_em ?? new Date().toISOString());
      if (versao.current === v) setSujo(false);
      if (!silencioso) setMensagem({ ok: true, texto: statusDesejado === "publicado" && status !== "publicado" ? "Evento publicado no site." : "Alterações salvas." });
      else setMensagem(null);
    } else {
      setMensagem({ ok: false, texto: r.mensagem ?? "Erro ao salvar." });
    }
    return r.ok;
  }

  // Salvamento automático do rascunho a cada 10s
  const refSalvar = useRef(salvar);
  refSalvar.current = salvar;
  useEffect(() => {
    if (status !== "rascunho") return;
    const t = setInterval(() => {
      if (sujo && titulo.trim() && !salvando) iniciar(async () => void (await refSalvar.current("rascunho", true)));
    }, INTERVALO_AUTOSAVE);
    return () => clearInterval(t);
  }, [sujo, status, titulo, salvando]);

  // Aviso ao sair com alterações não salvas
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => {
      if (sujo) e.preventDefault();
    };
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [sujo]);

  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  function aoArrastar(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    setMidias((lista) => arrayMove(lista, lista.findIndex((m) => m.id === e.active.id), lista.findIndex((m) => m.id === e.over!.id)));
    marcar();
  }
  function mover(i: number, delta: number) {
    setMidias((lista) => arrayMove(lista, i, Math.max(0, Math.min(lista.length - 1, i + delta))));
    marcar();
  }

  const fotosSemAlt = midias.filter((m) => m.tipo === "imagem" && !m.texto_alternativo?.trim());

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-tinta-desbotada">
            <Link href="/admin/eventos" className="underline underline-offset-4">Eventos</Link> / editar
          </p>
          <h1 className="font-titulo text-4xl">{titulo || "Novo evento"}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <span className={`rounded px-2 py-0.5 text-[0.9rem] ${status === "publicado" ? "bg-verde-oxidado text-papel-velho" : "bg-papiro"}`}>
              {status === "publicado" ? "Publicado" : "Rascunho"}
            </span>
            {evento.exemplo && <span className="rounded bg-lacre px-2 py-0.5 text-[0.9rem] text-papel-velho">Exemplo</span>}
            <span className="text-[0.95rem] text-tinta-desbotada" aria-live="polite">
              {salvando ? "Salvando…" : sujo ? (status === "rascunho" ? "Alterações não salvas (salvamento automático a cada 10 s)" : "Alterações não salvas") : salvoEm ? `Salvo em ${formatarDataHora(salvoEm)}` : ""}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="botao botao-contorno"
            disabled={salvando}
            onClick={() =>
              iniciar(async () => {
                const janela = window.open("about:blank", "_blank");
                const ok = sujo ? await salvar(status, true) : true;
                if (ok && janela) janela.location.href = `/admin/previa/${evento.id}`;
                else janela?.close();
              })
            }
          >
            <Eye aria-hidden="true" size={20} /> Pré-visualizar
          </button>
          <button type="button" className="botao botao-contorno" disabled={salvando} onClick={() => iniciar(async () => void (await salvar()))}>
            <Save aria-hidden="true" size={20} /> Salvar
          </button>
          {status === "rascunho" ? (
            <button type="button" className="botao botao-lacre" disabled={salvando} onClick={() => iniciar(async () => void (await salvar("publicado")))}>
              Publicar
            </button>
          ) : (
            <button type="button" className="botao botao-contorno" disabled={salvando} onClick={() => iniciar(async () => void (await salvar("rascunho")))}>
              Voltar para rascunho
            </button>
          )}
        </div>
      </div>

      {mensagem && (
        <p role={mensagem.ok ? "status" : "alert"} className={`mt-4 rounded border-l-4 bg-papel-claro p-3 ${mensagem.ok ? "border-verde-oxidado text-verde-oxidado" : "border-lacre text-lacre"}`}>
          {mensagem.texto}
          {mensagem.ok && status === "publicado" && (
            <>
              {" "}
              <a href={`/evento/${slug}`} target="_blank" className="underline">Ver no site</a>
            </>
          )}
        </p>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="space-y-4 rounded border border-sepia-cafe/30 bg-papel-claro p-5">
            <div>
              <label htmlFor="titulo" className="rotulo">Título</label>
              <input
                id="titulo"
                className="campo font-titulo !text-xl"
                value={titulo}
                autoFocus={novo}
                placeholder="Ex.: Inauguração do templo"
                onChange={(e) => {
                  setTitulo(e.target.value);
                  if (!slugManual) setSlug(slugificar(e.target.value));
                  marcar();
                }}
              />
            </div>
            <div>
              <label htmlFor="slug" className="rotulo">Endereço da página</label>
              <div className="flex items-center gap-1">
                <span className="text-tinta-desbotada">/evento/</span>
                <input
                  id="slug"
                  className="campo"
                  value={slug}
                  onChange={(e) => {
                    setSlug(slugificar(e.target.value));
                    setSlugManual(true);
                    marcar();
                  }}
                  aria-describedby="ajuda-slug"
                />
              </div>
              <p id="ajuda-slug" className="ajuda">Gerado a partir do título. Evite mudar depois de publicado (links compartilhados deixariam de funcionar).</p>
            </div>

            <fieldset>
              <legend className="rotulo">Data</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {([
                  ["dia", "Dia exato"],
                  ["mes", "Só mês e ano"],
                  ["ano", "Só o ano"],
                  ["aproximada", "Por volta de (aproximada)"],
                ] as [PrecisaoData, string][]).map(([v, r]) => (
                  <label key={v} className="cursor-pointer">
                    <input type="radio" name="precisao" value={v} checked={precisao === v} onChange={() => { setPrecisao(v); marcar(); }} className="peer sr-only" />
                    <span className="inline-flex min-h-[44px] items-center rounded border border-sepia-cafe/50 px-3 peer-checked:border-lacre peer-checked:bg-lacre peer-checked:text-papel-velho peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-lacre">
                      {r}
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {precisao === "dia" && (
                  <div className="w-24">
                    <label htmlFor="dia" className="rotulo">Dia</label>
                    <input id="dia" type="number" inputMode="numeric" min={1} max={31} className="campo" value={dia} onChange={(e) => { setDia(e.target.value); marcar(); }} />
                  </div>
                )}
                {(precisao === "dia" || precisao === "mes") && (
                  <div className="w-44">
                    <label htmlFor="mes" className="rotulo">Mês</label>
                    <select id="mes" className="campo" value={mes} onChange={(e) => { setMes(Number(e.target.value)); marcar(); }}>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>{nomeMes(i + 1)}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="w-28">
                  <label htmlFor="ano" className="rotulo">Ano</label>
                  <input id="ano" type="number" inputMode="numeric" min={1000} max={3000} className="campo" value={ano} onChange={(e) => { setAno(e.target.value); marcar(); }} />
                </div>
              </div>
            </fieldset>

            <div>
              <label htmlFor="resumo" className="rotulo">Resumo</label>
              <textarea id="resumo" rows={3} maxLength={400} className="campo" value={resumo} onChange={(e) => { setResumo(e.target.value); marcar(); }} aria-describedby="ajuda-resumo" />
              <p id="ajuda-resumo" className="ajuda">2 ou 3 linhas que aparecem no cartão da linha do tempo. ({resumo.length}/400)</p>
            </div>
          </section>

          <section className="rounded border border-sepia-cafe/30 bg-papel-claro p-5">
            <h2 id="rotulo-texto" className="rotulo !text-lg">Texto completo</h2>
            <p className="ajuda mb-3">Conte a história com detalhes: quem estava, o que aconteceu, nomes citados. Use “Citação” para trechos de atas ou jornais.</p>
            <EditorTexto valor={conteudo} aoMudar={(d) => { setConteudo(d); marcar(); }} idRotulo="rotulo-texto" />
          </section>

          <section
            className={`rounded border bg-papel-claro p-5 transition-colors duration-150 ${arrastando ? "border-lacre bg-lacre/5" : "border-sepia-cafe/30"}`}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes("Files")) return;
              e.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setArrastando(false);
            }}
            onDrop={(e) => {
              if (!e.dataTransfer.files.length) return;
              e.preventDefault();
              setArrastando(false);
              envio.current?.adicionar(e.dataTransfer.files);
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="rotulo !mb-0 !text-lg">Fotos, vídeos e documentos deste evento</h2>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="botao botao-contorno" onClick={() => setSeletor(true)}>
                  <Plus aria-hidden="true" size={20} /> Escolher da biblioteca
                </button>
                <button type="button" className="botao botao-contorno" onClick={() => envio.current?.abrir()}>
                  <Upload aria-hidden="true" size={20} /> Enviar novos arquivos
                </button>
              </div>
            </div>
            <p className="ajuda mt-2">Arraste arquivos do computador para cá para enviar. Arraste pela alça (ou use as setas) para mudar a ordem e marque qual será a imagem de capa.</p>
            {fotosSemAlt.length > 0 && (
              <p className="mt-3 flex items-start gap-2 rounded bg-papiro p-3 text-[0.95rem]">
                <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0 text-lacre" size={18} />
                {fotosSemAlt.length === 1 ? "Uma foto está" : `${fotosSemAlt.length} fotos estão`} sem texto alternativo. Abra a ficha e descreva a imagem antes de publicar.
              </p>
            )}
            {midias.length === 0 ? (
              <p className="mt-4 rounded border border-dashed border-sepia-cafe/50 p-6 text-center text-tinta-desbotada">Nenhum arquivo vinculado ainda.</p>
            ) : (
              <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={aoArrastar}>
                <SortableContext items={midias.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                  <ul className="mt-4 space-y-2">
                    {midias.map((m, i) => (
                      <ItemMidia
                        key={m.id}
                        midia={m}
                        indice={i}
                        total={midias.length}
                        capa={capa === m.id}
                        aoCapa={() => { setCapa(m.id); marcar(); }}
                        aoMover={(d) => mover(i, d)}
                        aoRemover={() => {
                          setMidias((l) => l.filter((x) => x.id !== m.id));
                          if (capa === m.id) setCapa(null);
                          marcar();
                        }}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )}
            <div className="mt-5 border-t border-sepia-cafe/25 pt-4">
              <Uploader
                ref={envio}
                embutido
                eventos={[]}
                eventoId={evento.id}
                aoEnviar={(m) => {
                  setMidias((l) => (l.some((x) => x.id === m.id) ? l : [...l, m]));
                  // a primeira foto enviada vira capa, se ainda não houver uma
                  if (m.tipo === "imagem") setCapa((c) => c ?? m.id);
                  marcar();
                }}
                aoAtualizar={(id, campos) => setMidias((l) => l.map((x) => (x.id === id ? { ...x, ...campos } : x)))}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded border border-sepia-cafe/30 bg-papel-claro p-5">
            <fieldset>
              <legend className="rotulo !text-lg">Categorias</legend>
              {categorias.length === 0 ? (
                <p className="ajuda">Nenhuma categoria. <Link href="/admin/categorias" className="underline">Criar categorias</Link></p>
              ) : (
                <ul className="space-y-1">
                  {categorias.map((c) => (
                    <li key={c.id}>
                      <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-lacre"
                          checked={cats.includes(c.id)}
                          onChange={(e) => {
                            setCats((l) => (e.target.checked ? [...l, c.id] : l.filter((x) => x !== c.id)));
                            marcar();
                          }}
                        />
                        {c.nome}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
          </section>

          {ehAdmin && (
            <section className="rounded border border-lacre/40 bg-papel-claro p-5">
              <h2 className="rotulo !text-lg">Excluir evento</h2>
              <p className="ajuda mb-3">Remove o evento definitivamente. As fotos e arquivos continuam na biblioteca.</p>
              <button
                type="button"
                className="botao botao-contorno !border-lacre !text-lacre"
                onClick={() => {
                  if (confirm(`Excluir definitivamente “${titulo}”?`)) iniciar(() => excluirEvento(evento.id));
                }}
              >
                <Trash2 aria-hidden="true" size={20} /> Excluir evento
              </button>
            </section>
          )}
        </aside>
      </div>

      {seletor && (
        <SeletorMidias
          jaVinculadas={midias.map((m) => m.id)}
          aoFechar={() => setSeletor(false)}
          aoEscolher={(novas) => {
            setMidias((l) => [...l, ...novas.filter((n) => !l.some((x) => x.id === n.id))]);
            if (!capa) setCapa(novas.find((n) => n.tipo === "imagem")?.id ?? null);
            marcar();
            setSeletor(false);
          }}
        />
      )}
    </div>
  );
}

const ICONES = { imagem: IconeImagem, video: Film, video_externo: Film, documento: FileText, audio: Music };

function ItemMidia({
  midia,
  indice,
  total,
  capa,
  aoCapa,
  aoMover,
  aoRemover,
}: {
  midia: Midia;
  indice: number;
  total: number;
  capa: boolean;
  aoCapa: () => void;
  aoMover: (d: number) => void;
  aoRemover: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: midia.id });
  const mini = urlMiniatura(midia);
  const Icone = ICONES[midia.tipo];
  const podeCapa = midia.tipo === "imagem" || !!midia.miniatura_caminho;
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex flex-wrap items-center gap-3 rounded border bg-papel-velho p-2 ${isDragging ? "z-10 border-lacre shadow-papel" : "border-sepia-cafe/30"}`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        className="grid h-11 w-9 cursor-grab touch-none place-items-center rounded hover:bg-sepia-cafe/15"
        aria-label={`Arrastar ${midia.titulo} (posição ${indice + 1} de ${total})`}
      >
        <GripVertical aria-hidden="true" size={20} />
      </button>
      <div className="relative grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-sm bg-papiro">
        {mini ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mini} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <Icone aria-hidden="true" size={24} className="text-sepia-cafe" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <Link href={`/admin/midias/${midia.id}`} className="block truncate font-medium underline-offset-2 hover:underline">{midia.titulo}</Link>
        <span className="text-[0.9rem] text-tinta-desbotada">
          {ROTULO_TIPO[midia.tipo]}
          {midia.tipo === "imagem" && !midia.texto_alternativo?.trim() && <span className="ml-2 text-lacre">sem texto alternativo</span>}
        </span>
      </div>
      {podeCapa && (
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.95rem]">
          <input type="radio" name="capa" checked={capa} onChange={aoCapa} className="h-5 w-5 accent-lacre" /> Capa
        </label>
      )}
      <div className="flex">
        <button type="button" onClick={() => aoMover(-1)} disabled={indice === 0} className="grid h-11 w-11 place-items-center rounded hover:bg-sepia-cafe/15 disabled:opacity-30" aria-label="Mover para cima">
          <ArrowUp aria-hidden="true" size={18} />
        </button>
        <button type="button" onClick={() => aoMover(1)} disabled={indice === total - 1} className="grid h-11 w-11 place-items-center rounded hover:bg-sepia-cafe/15 disabled:opacity-30" aria-label="Mover para baixo">
          <ArrowDown aria-hidden="true" size={18} />
        </button>
        <button type="button" onClick={aoRemover} className="grid h-11 w-11 place-items-center rounded text-lacre hover:bg-lacre/10" aria-label={`Desvincular ${midia.titulo} deste evento`}>
          <X aria-hidden="true" size={20} />
        </button>
      </div>
    </li>
  );
}
