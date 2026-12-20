import { ImageResponse } from "next/og";
import { igreja } from "@/lib/config";

export const alt = `${igreja.nome} — Linha do Tempo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagem() {
  const hoje = new Date().getFullYear();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "80px 96px",
          background: "#1a1612",
          color: "#ece6da",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ fontSize: 30, color: "#c9a66b" }}>Linha do tempo</div>
        <div style={{ fontSize: 72, marginTop: 14, lineHeight: 1.08, maxWidth: 960 }}>{igreja.nome}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 56, fontSize: 28, color: "#a59c8c" }}>
          <span>{igreja.anoFundacao}</span>
          <div style={{ display: "flex", flex: 1, height: 2, margin: "0 28px", background: "#c9a66b" }} />
          <span>{hoje}</span>
        </div>
      </div>
    ),
    size,
  );
}
