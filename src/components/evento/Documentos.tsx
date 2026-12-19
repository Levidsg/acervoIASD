"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Download, Eye, FileText, X } from "lucide-react";
import { formatarTamanho, urlMidia } from "@/lib/midias";
import { formatarDataSimples } from "@/lib/datas";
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

/** Pasta de arquivo: cada documento é uma ficha. PDFs abrem no visualizador embutido. */
export function Documentos({ documentos }: { documentos: Midia[] }) {
  const [aberto, setAberto] = useState<Midia | null>(null);
  return (
    <div className="relative pt-7">
      {/* aba da pasta */}
      <div aria-hidden="true" className="decorativo absolute top-0 left-6 h-8 w-40 rounded-t-md bg-[#c9a66b] shadow-leve" />
      <div className="relative rounded-md bg-[#d4b27a] p-3 shadow-papel sm:p-5">
        <ul className="grid gap-4 sm:grid-cols-2">
          {documentos.map((d, i) => {
            const pdf = d.mime_type === "application/pdf";
            const baixar = urlDownload(d);
            return (
              <li key={d.id} id={`midia-${d.id}`} className="ficha scroll-mt-24 rounded-sm p-4" style={{ rotate: `${(i % 2 ? 0.4 : -0.4)}deg` }}>
                <div className="flex items-start gap-3">
                  <FileText aria-hidden="true" className="mt-1 shrink-0 text-sepia-cafe" size={26} />
                  <div className="min-w-0">
                    <h3 className="font-titulo text-xl leading-tight">{d.titulo}</h3>
                    <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-[0.95rem] text-tinta-desbotada">
                      {d.tipo_documento && (<><dt>Tipo</dt><dd className="capitalize">{d.tipo_documento}</dd></>)}
                      {d.data_original && (<><dt>Data</dt><dd>{formatarDataSimples(d.data_original)}</dd></>)}
                      {d.paginas ? (<><dt>Páginas</dt><dd>{d.paginas}</dd></>) : null}
                      {d.tamanho_bytes ? (<><dt>Tamanho</dt><dd>{formatarTamanho(d.tamanho_bytes)}</dd></>) : null}
                    </dl>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pdf && (
                    <button type="button" className="botao botao-lacre" onClick={() => setAberto(d)}>
                      <Eye aria-hidden="true" size={20} /> Ler documento
                    </button>
                  )}
                  {baixar && (
                    <a href={baixar} download className="botao botao-contorno">
                      <Download aria-hidden="true" size={20} /> Baixar documento
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {aberto && <JanelaPdf documento={aberto} aoFechar={() => setAberto(null)} />}
    </div>
  );
}

function JanelaPdf({ documento, aoFechar }: { documento: Midia; aoFechar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialogo.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  const url = urlMidia(documento)!;
  const baixar = urlDownload(documento);
  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      aria-label={documento.titulo}
      className="m-auto h-[92vh] w-[min(960px,96vw)] max-w-none overflow-hidden rounded-md bg-papel-velho p-0 text-tinta-ferro shadow-funda backdrop:bg-madeira/80"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-sepia-cafe/30 px-4 py-2">
          <h2 className="truncate font-titulo text-xl">{documento.titulo}</h2>
          <div className="flex shrink-0 gap-2">
            {baixar && (
              <a href={baixar} download className="botao botao-contorno">
                <Download aria-hidden="true" size={20} /> <span className="hidden sm:inline">Baixar documento</span>
              </a>
            )}
            <button type="button" onClick={() => dialogo.current?.close()} className="botao botao-lacre" autoFocus>
              <X aria-hidden="true" size={20} /> Fechar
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
