import { notFound } from "next/navigation";
import { exigirMembro } from "@/lib/admin";
import { carregarEventoAdmin } from "@/lib/admin-dados";
import { EditorEvento } from "@/components/admin/EditorEvento";
import type { Categoria } from "@/lib/tipos";

export const metadata = { title: "Editar evento" };

export default async function PaginaEditar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ novo?: string }> }) {
  const { supabase, ehAdmin } = await exigirMembro();
  const { id } = await params;
  const [evento, { data: categorias }] = await Promise.all([
    carregarEventoAdmin(supabase, id),
    supabase.from("categorias").select("*").order("ordem"),
  ]);
  if (!evento) notFound();
  return <EditorEvento evento={evento} categorias={(categorias as Categoria[]) ?? []} ehAdmin={ehAdmin} novo={!!(await searchParams).novo} />;
}
