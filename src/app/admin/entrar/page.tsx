import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioEntrar } from "@/components/admin/FormularioEntrar";
import { igreja } from "@/lib/config";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="fundo-papiro rounded-t-md border border-b-0 border-sepia-cafe/30 px-6 py-6 text-center">
          <p className="font-ui text-sm text-tinta-desbotada">Painel do acervo</p>
          <h1 className="font-titulo text-3xl">{igreja.nome}</h1>
        </div>
        <div className="rounded-b-md border border-sepia-cafe/30 bg-papel-claro p-6 shadow-papel">
          <Suspense>
            <FormularioEntrar />
          </Suspense>
        </div>
        <p className="mt-4 text-center">
          <Link href="/" className="text-tinta-desbotada underline underline-offset-4">Voltar ao site</Link>
        </p>
      </div>
    </main>
  );
}
