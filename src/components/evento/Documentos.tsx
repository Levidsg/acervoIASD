"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Download, Eye, FileText, X } from "lucide-react";
import { formatarTamanho, urlMidia } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
import { travarRolagem } from "@/lib/rolagem";
import type { Midia } from "@/lib/tipos";

const VisualizadorPdf = dynamic(() => import("./VisualizadorPdf"), {
  ssr: false,
  loading: () => <p className="p-6 text-center">Abrindo o visualizador…</p>,
});

export function urlDownload(m: Midia) {
  const url = urlMidia(m);
  if (!url) return null;
  if (url.startsWith("/")) return url;
  const nome = m.caminho_storage?.split("/").pop() ?? "documento";
  return `${url}?download=${encodeURIComponent(nome)}`;
}

/** Lista de documentos: cada um numa linha, com ler e baixar. PDFs abrem no visualizador embutido. */
export function Documentos({ documentos }: { documentos: Midia[] }) {
  const [aberto, setAberto] = useState<Midia | null>(null);
  return (
    <div>
      <ul className="grid gap-3 md:grid-cols-2">
        {documentos.map((d) => {
          const pdf = d.mime_type === "application/pdf";
          const baixar = urlDownload(d);
          return (
            <li key={d.id} id={`midia-${d.id}`} className="ficha flex scroll-mt-28 flex-col p-5">
              <div className="flex items-start gap-3.5">
                <FileText aria-hidden="true" className="mt-1 shrink-0 text-lacre" size={22} strokeWidth={1.6} />
                <div className="min-w-0">
                  <h3 className="font-titulo text-[1.25rem] leading-snug">{d.titulo}</h3>
                  <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 font-ui text-[0.85rem] text-tinta-desbotada">
                    {d.tipo_documento && (<><dt>Tipo</dt><dd className="capitalize">{d.tipo_documento}</dd></>)}
                    {d.data_original && (<><dt>Data</dt><dd>{formatarDataSimples(d.data_original)}</dd></>)}
                    {d.paginas ? (<><dt>Páginas</dt><dd>{d.paginas}</dd></>) : null}
                    {d.tamanho_bytes ? (<><dt>Tamanho</dt><dd>{formatarTamanho(d.tamanho_bytes)}</dd></>) : null}
                  </dl>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 pl-9">
                {pdf && (
                  <button type="button" className="botao botao-lacre !min-h-[40px]" onClick={() => setAberto(d)}>
                    <Eye aria-hidden="true" size={17} /> Ler documento
                  </button>
                )}
                {baixar && (
                  <a href={baixar} download className="botao botao-contorno !min-h-[40px]">
                    <Download aria-hidden="true" size={17} /> Baixar
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {aberto && <JanelaPdf documento={aberto} aoFechar={() => setAberto(null)} />}
    </div>
  );
}

function JanelaPdf({ documento, aoFechar }: { documento: Midia; aoFechar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialogo.current;
    d?.showModal();
    travarRolagem(true);
    return () => {
      d?.close();
      travarRolagem(false);
    };
  }, []);
  const url = urlMidia(documento)!;
  const baixar = urlDownload(documento);
  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      aria-label={documento.titulo}
      data-lenis-prevent
      className="m-auto h-[92vh] w-[min(960px,96vw)] max-w-none overflow-hidden rounded-[4px] border border-[var(--linha)] bg-[var(--superficie)] p-0 text-tinta-ferro shadow-funda backdrop:bg-black/70"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--linha)] px-4 py-2">
          <h2 className="truncate font-titulo text-lg">{documento.titulo}</h2>
          <div className="flex shrink-0 gap-2">
            {baixar && (
              <a href={baixar} download className="botao botao-contorno">
                <Download aria-hidden="true" size={17} /> <span className="hidden sm:inline">Baixar</span>
              </a>
            )}
            <button type="button" onClick={() => dialogo.current?.close()} className="botao botao-lacre" autoFocus>
              <X aria-hidden="true" size={17} /> Fechar
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <VisualizadorPdf url={url} titulo={documento.titulo} />
        </div>
      </div>
    </dialog>
  );
}
