import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirMembro } from "@/lib/admin";
import { carregarEventoAdmin } from "@/lib/admin-dados";
import { EventoView } from "@/components/evento/EventoView";
import { fonteCinema } from "@/lib/fonte-cinema";

export const metadata = { title: "Pré-visualização" };

export default async function Previa({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await exigirMembro();
  const { id } = await params;
  const evento = await carregarEventoAdmin(supabase, id);
  if (!evento) notFound();
  return (
    <div>
      <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 bg-tinta-ferro px-4 py-2 text-papel-velho">
        <span>
          Pré-visualização — {evento.status === "publicado" ? "este evento está publicado" : "rascunho, ainda não aparece no site"}
        </span>
        <Link href={`/admin/eventos/${id}`} className="botao text-papel-velho underline">Voltar ao editor</Link>
      </div>
      <div className={`${fonteCinema.variable} tema-noite fundo-noite pb-16`}>
        <EventoView evento={evento} previa />
      </div>
    </div>
  );
}
