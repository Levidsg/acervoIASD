import { ImageResponse } from "next/og";
import { igreja } from "@/lib/config";

export const alt = `${igreja.nome} — Linha do Tempo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagem() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#e9dcc0",
        }}
      >
        <div
          style={{
            width: 1040,
            height: 500,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#f3ead3",
            boxShadow: "inset 0 0 60px rgba(138,90,43,.45), 0 12px 40px rgba(60,35,15,.25)",
            color: "#2e2118",
            fontFamily: "Georgia, serif",
          }}
        >
          <div style={{ fontSize: 34, color: "#6b5440", fontStyle: "italic" }}>Linha do tempo</div>
          <div style={{ fontSize: 84, marginTop: 10, textAlign: "center" }}>{igreja.nome}</div>
          <div
            style={{
              marginTop: 30,
              display: "flex",
              fontSize: 40,
              color: "#7a1f1a",
              border: "5px solid #7a1f1a",
              borderRadius: 999,
              padding: "12px 34px",
              transform: "rotate(-3deg)",
            }}
          >
            {`${igreja.anoFundacao} — ${new Date().getFullYear()}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
