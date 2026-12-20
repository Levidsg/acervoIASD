"use client";
import { useMemo, useState, useTransition } from "react";
import { Save, Search } from "lucide-react";
import { salvarFicha } from "@/app/admin/acoes/midias";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { BUCKET_PUBLICO } from "@/lib/config";
import { TIPOS_DOCUMENTO } from "@/lib/midias";
import { anoDe } from "@/lib/datas";
import type { Midia } from "@/lib/tipos";

export interface EventoOpcao {
  id: string;
  titulo: string;
  data_inicio: string;
}

/** Ficha para descrever um arquivo: título, data, créditos, texto alternativo, eventos vinculados. */
export function FichaMidia({
  midia,
  eventos,
  vinculados,
  aoSalvar,
  compacta = false,
}: {
  midia: Midia;
  eventos: EventoOpcao[];
  vinculados: string[];
  aoSalvar?: (campos: Partial<Midia>) => void;
  compacta?: boolean;
}) {
  const id = (s: string) => `${s}-${midia.id}`;
  const [titulo, setTitulo] = useState(midia.titulo);
  const [descricao, setDescricao] = useState(midia.descricao ?? "");
  const [data, setData] = useState(midia.data_original ?? "");
  const [creditos, setCreditos] = useState(midia.creditos ?? "");
  const [tipoDoc, setTipoDoc] = useState(midia.tipo_documento ?? "");
  const [alt, setAlt] = useState(midia.texto_alternativo ?? "");
  const [legenda, setLegenda] = useState<string | null | undefined>(undefined);
  const [evs, setEvs] = useState<string[]>(vinculados);
  const [filtro, setFiltro] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, iniciar] = useTransition();
  const ehFoto = midia.tipo === "imagem";

  const visiveis = useMemo(() => {
    const t = filtro.trim().toLowerCase();
    return eventos.filter((e) => evs.includes(e.id) || !t || e.titulo.toLowerCase().includes(t) || String(anoDe(e.data_inicio)).includes(t));
  }, [eventos, filtro, evs]);

  async function enviarLegenda(f: File) {
    if (!f.name.toLowerCase().endsWith(".vtt")) {
      setMsg({ ok: false, texto: "A legenda precisa ser um arquivo .vtt (WebVTT)." });
      return;
    }
    const caminho = `legendas/${midia.id}.vtt`;
    const { error } = await clienteNavegador().storage.from(BUCKET_PUBLICO).upload(caminho, f, { contentType: "text/vtt", upsert: true });
    if (error) setMsg({ ok: false, texto: "Não foi possível enviar a legenda: " + error.message });
    else {
      setLegenda(caminho);
      setMsg({ ok: true, texto: "Legenda enviada — clique em “Salvar ficha” para confirmar." });
    }
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    iniciar(async () => {
      const r = await salvarFicha(midia.id, {
        titulo,
        descricao,
        data_original: data,
        creditos,
        tipo_documento: tipoDoc,
        texto_alternativo: alt,
        legenda_caminho: legenda,
        eventos: evs,
      });
      setMsg({ ok: r.ok, texto: r.mensagem ?? "" });
      if (r.ok)
        aoSalvar?.({
          titulo,
          descricao: descricao || null,
          data_original: data || null,
          creditos: creditos || null,
          tipo_documento: tipoDoc || null,
          texto_alternativo: alt || null,
          ...(legenda !== undefined ? { legenda_caminho: legenda } : {}),
        });
    });
  }

  return (
    <form onSubmit={salvar} className="space-y-4">
      <div className={`grid gap-4 ${compacta ? "" : "md:grid-cols-2"}`}>
        <div className="md:col-span-2">
          <label htmlFor={id("titulo")} className="rotulo">Título</label>
          <input id={id("titulo")} className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
        </div>
        {ehFoto && (
          <div className="md:col-span-2">
            <label htmlFor={id("alt")} className="rotulo">Texto alternativo (obrigatório)</label>
            <textarea id={id("alt")} rows={2} className="campo" value={alt} onChange={(e) => setAlt(e.target.value)} aria-describedby={id("ajuda-alt")} required />
            <p id={id("ajuda-alt")} className="ajuda">
              Descreva o que aparece na foto para quem não enxerga. Ex.: “Coral de 20 pessoas com becas escuras cantando no altar”.
            </p>
          </div>
        )}
        <div className="md:col-span-2">
          <label htmlFor={id("desc")} className="rotulo">Descrição</label>
          <textarea id={id("desc")} rows={2} className="campo" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Quem aparece, onde foi, alguma curiosidade…" />
        </div>
        <div>
          <label htmlFor={id("data")} className="rotulo">Data em que foi feito (opcional)</label>
          <input id={id("data")} type="date" className="campo" value={data} onChange={(e) => setData(e.target.value)} aria-describedby={id("ajuda-data")} />
          <p id={id("ajuda-data")} className="ajuda">Aparece na legenda. O ano no site vem do acontecimento.</p>
        </div>
        <div>
          <label htmlFor={id("creditos")} className="rotulo">Créditos</label>
          <input id={id("creditos")} className="campo" value={creditos} onChange={(e) => setCreditos(e.target.value)} placeholder="Ex.: Acervo da família Silva" />
        </div>
        {midia.tipo === "documento" && (
          <div>
            <label htmlFor={id("tipodoc")} className="rotulo">Tipo de documento</label>
            <select id={id("tipodoc")} className="campo" value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value)}>
              <option value="">Escolha…</option>
              {TIPOS_DOCUMENTO.map((t) => (
                <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
        )}
        {midia.tipo === "video" && (
          <div>
            <label htmlFor={id("vtt")} className="rotulo">Legenda do vídeo (.vtt)</label>
            <input id={id("vtt")} type="file" accept=".vtt,text/vtt" className="campo" onChange={(e) => e.target.files?.[0] && enviarLegenda(e.target.files[0])} />
            <p className="ajuda">{midia.legenda_caminho || legenda ? "Este vídeo já tem legenda. Enviar outra substitui." : "Opcional, mas ajuda quem não ouve bem."}</p>
          </div>
        )}
      </div>

      {eventos.length > 0 && (
      <fieldset>
        <legend className="rotulo">Eventos em que aparece</legend>
        {eventos.length > 8 && (
          <div className="relative mb-2">
            <Search aria-hidden="true" size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-tinta-desbotada" />
            <input className="campo !pl-8" placeholder="Filtrar eventos por nome ou ano…" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar eventos" />
          </div>
        )}
        <ul className="max-h-56 space-y-0.5 overflow-y-auto rounded border border-sepia-cafe/25 bg-papel-velho p-2">
          {visiveis.map((e) => (
            <li key={e.id}>
              <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-lacre"
                  checked={evs.includes(e.id)}
                  onChange={(ev) => setEvs((l) => (ev.target.checked ? [...l, e.id] : l.filter((x) => x !== e.id)))}
                />
                <span>
                  <span className="text-tinta-desbotada">{anoDe(e.data_inicio)}</span> · {e.titulo}
                </span>
              </label>
            </li>
          ))}
          {visiveis.length === 0 && <li className="p-2 text-tinta-desbotada">Nenhum evento.</li>}
        </ul>
      </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button className="botao botao-lacre" disabled={pendente}>
          <Save aria-hidden="true" size={20} /> {pendente ? "Salvando…" : "Salvar ficha"}
        </button>
        {msg && (
          <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-verde-oxidado" : "text-lacre"}>
            {msg.texto}
          </span>
        )}
      </div>
    </form>
  );
}
