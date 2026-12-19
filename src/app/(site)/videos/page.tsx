import { PaginaPorAno } from "@/components/site/PaginaPorAno";

export const revalidate = 300;
export const metadata = { title: "Vídeos", description: "Vídeos da história da igreja, separados por ano." };

export default function Videos() {
  return <PaginaPorAno tipo="videos" titulo="Vídeos" descricao="Cultos, programas e momentos gravados ao longo dos anos." />;
}
