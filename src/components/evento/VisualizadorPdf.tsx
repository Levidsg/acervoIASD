"use client";
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export default function VisualizadorPdf({ url, titulo }: { url: string; titulo: string }) {
  const [paginas, setPaginas] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [largura, setLargura] = useState(600);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!caixa.current) return;
    const obs = new ResizeObserver(([e]) => setLargura(Math.min(e.contentRect.width, 900)));
    obs.observe(caixa.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-[var(--linha)] p-2 font-ui text-[0.9rem]">
        <button type="button" className="botao botao-discreto" onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={pagina <= 1} aria-label="Página anterior">
          <ChevronLeft aria-hidden="true" size={22} />
        </button>
        <span aria-live="polite">
          Página {pagina} de {paginas || "…"}
        </span>
        <button type="button" className="botao botao-discreto" onClick={() => setPagina((p) => Math.min(paginas, p + 1))} disabled={pagina >= paginas} aria-label="Próxima página">
          <ChevronRight aria-hidden="true" size={22} />
        </button>
        <span className="mx-2 h-6 w-px bg-[var(--linha)]" aria-hidden="true" />
        <button type="button" className="botao botao-discreto" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} aria-label="Diminuir">
          <ZoomOut aria-hidden="true" size={22} />
        </button>
        <span>{Math.round(zoom * 100)}%</span>
        <button type="button" className="botao botao-discreto" onClick={() => setZoom((z) => Math.min(3, z + 0.2))} aria-label="Aumentar">
          <ZoomIn aria-hidden="true" size={22} />
        </button>
      </div>
      <div ref={caixa} className="min-h-0 flex-1 overflow-auto bg-black/25 p-3">
        <Document
          file={url}
          onLoadSuccess={({ numPages }) => setPaginas(numPages)}
          loading={<p className="p-6 text-center">Abrindo o documento…</p>}
          error={
            <p className="p-6 text-center">
              Não foi possível mostrar este documento aqui. Use o botão “Baixar documento”.
            </p>
          }
        >
          <Page pageNumber={pagina} width={largura * zoom - 8} className="mx-auto w-fit shadow-funda" aria-label={`${titulo}, página ${pagina}`} />
        </Document>
      </div>
    </div>
  );
}
