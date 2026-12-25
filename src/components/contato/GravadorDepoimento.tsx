"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, RotateCcw, Square, Trash2 } from "lucide-react";

const LIMITE_SEGUNDOS = 15 * 60;

/** Formatos em ordem de preferência; a extensão é a que a aprovação reconhece no painel. */
const FORMATOS = [
  { mime: "audio/webm;codecs=opus", ext: "weba" },
  { mime: "audio/webm", ext: "weba" },
  { mime: "audio/mp4", ext: "m4a" },
  { mime: "audio/ogg;codecs=opus", ext: "ogg" },
];

function relogio(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

type Estado = "ocioso" | "pedindo" | "gravando" | "pronto";

/**
 * Grava um depoimento pelo microfone do próprio navegador. O arquivo fica só no aparelho
 * até a pessoa enviar o formulário; aí sobe junto com os outros anexos.
 */
export function GravadorDepoimento({ aoMudar, desabilitado }: { aoMudar: (arquivo: File | null) => void; desabilitado?: boolean }) {
  const [suportado, setSuportado] = useState(true);
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [segundos, setSegundos] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const gravador = useRef<MediaRecorder | null>(null);
  const fluxo = useRef<MediaStream | null>(null);
  const pedacos = useRef<Blob[]>([]);
  const relogioRef = useRef<number | null>(null);

  useEffect(() => {
    setSuportado(typeof window !== "undefined" && "MediaRecorder" in window && !!navigator.mediaDevices?.getUserMedia);
    return () => {
      fluxo.current?.getTracks().forEach((t) => t.stop());
      if (relogioRef.current) window.clearInterval(relogioRef.current);
    };
  }, []);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  function parar() {
    if (relogioRef.current) window.clearInterval(relogioRef.current);
    relogioRef.current = null;
    if (gravador.current?.state === "recording") gravador.current.stop();
  }

  async function comecar() {
    setErro("");
    setEstado("pedindo");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      fluxo.current = stream;
      const formato = FORMATOS.find((f) => MediaRecorder.isTypeSupported(f.mime));
      const rec = new MediaRecorder(stream, formato ? { mimeType: formato.mime, audioBitsPerSecond: 64000 } : undefined);
      pedacos.current = [];
      rec.ondataavailable = (e) => e.data.size && pedacos.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        fluxo.current = null;
        const tipo = (rec.mimeType || formato?.mime || "audio/webm").split(";")[0];
        const ext = tipo === "audio/mp4" ? "m4a" : tipo === "audio/ogg" ? "ogg" : "weba";
        const blob = new Blob(pedacos.current, { type: tipo });
        if (!blob.size) {
          setErro("A gravação saiu vazia. Confira o microfone e tente de novo.");
          setEstado("ocioso");
          return;
        }
        const arquivo = new File([blob], `depoimento-gravado.${ext}`, { type: tipo });
        setUrl(URL.createObjectURL(blob));
        setEstado("pronto");
        aoMudar(arquivo);
      };
      gravador.current = rec;
      rec.start(1000);
      setSegundos(0);
      setEstado("gravando");
      relogioRef.current = window.setInterval(() => {
        setSegundos((s) => {
          if (s + 1 >= LIMITE_SEGUNDOS) parar();
          return s + 1;
        });
      }, 1000);
    } catch (e) {
      const negado = (e as DOMException)?.name === "NotAllowedError";
      setErro(
        negado
          ? "O navegador não deixou usar o microfone. Libere o acesso no cadeado ao lado do endereço do site e tente de novo."
          : "Não encontramos um microfone neste aparelho. Se preferir, grave no celular e anexe o arquivo abaixo.",
      );
      setEstado("ocioso");
    }
  }

  function descartar() {
    setUrl(null);
    setSegundos(0);
    setEstado("ocioso");
    aoMudar(null);
  }

  if (!suportado) {
    return (
      <p className="ajuda">
        Este navegador não grava áudio. Você pode gravar no celular (no gravador de voz ou no WhatsApp) e anexar o arquivo abaixo.
      </p>
    );
  }

  return (
    <div className="border border-[var(--linha)] bg-[var(--superficie)] p-4 sm:p-5">
      {estado === "pronto" && url ? (
        <div className="space-y-3">
          <p className="font-ui text-[0.95rem] text-tinta-ferro">Depoimento gravado ({relogio(segundos)}). Ouça antes de enviar:</p>
          <audio controls src={url} className="w-full" />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="botao botao-contorno" onClick={() => { descartar(); void comecar(); }} disabled={desabilitado}>
              <RotateCcw aria-hidden="true" size={18} /> Gravar de novo
            </button>
            <button type="button" className="botao botao-discreto" onClick={descartar} disabled={desabilitado}>
              <Trash2 aria-hidden="true" size={18} /> Descartar
            </button>
          </div>
        </div>
      ) : estado === "gravando" ? (
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-2.5 font-ui text-[1rem] text-tinta-ferro" role="status">
            <span aria-hidden="true" className="gravando-ponto size-2.5 rounded-full bg-lacre" />
            Gravando <span className="algarismos tabular-nums">{relogio(segundos)}</span>
          </span>
          <button type="button" className="botao botao-lacre" onClick={parar}>
            <Square aria-hidden="true" size={16} /> Parar
          </button>
          <span className="ajuda">Até {LIMITE_SEGUNDOS / 60} minutos.</span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="botao botao-contorno" onClick={comecar} disabled={desabilitado || estado === "pedindo"}>
            <Mic aria-hidden="true" size={18} /> {estado === "pedindo" ? "Esperando o microfone…" : "Gravar um depoimento"}
          </button>
          <span className="ajuda">Fale com calma: quem é você, quando foi, quem estava lá.</span>
        </div>
      )}
      {erro && (
        <p role="alert" className="mt-3 text-lacre">
          {erro}
        </p>
      )}
    </div>
  );
}
