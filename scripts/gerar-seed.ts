// Gera supabase/seed.sql a partir de src/lib/exemplo.ts
// Uso: npm run gerar:seed
import { writeFileSync } from "node:fs";
import { categoriasExemplo, midiasExemplo, eventosExemplo } from "../src/lib/exemplo.ts";
import { textoDoTiptap } from "../src/lib/tiptap.ts";

const q = (v: unknown) =>
  v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`;

const linhas: string[] = [
  "-- Dados de EXEMPLO (fictícios) — gerado por scripts/gerar-seed.ts",
  "-- Todos os registros têm exemplo = true. Para apagar tudo depois:",
  "--   delete from public.eventos where exemplo; delete from public.midias where exemplo;",
  "begin;",
];

for (const c of categoriasExemplo) {
  linhas.push(`insert into public.categorias (id, nome, slug, cor, ordem) values (${q(c.id)}, ${q(c.nome)}, ${q(c.slug)}, ${q(c.cor)}, ${c.ordem}) on conflict (slug) do nothing;`);
}

const colsM = ["id","tipo","titulo","descricao","texto_alternativo","data_original","creditos","tipo_documento","bucket","caminho_storage","url_externa","miniatura_caminho","miniatura_grande_caminho","mime_type","tamanho_bytes","largura","altura","paginas","duracao_segundos","exemplo"] as const;
for (const m of midiasExemplo) {
  linhas.push(`insert into public.midias (${colsM.join(", ")}) values (${colsM.map((k) => q(m[k])).join(", ")}) on conflict (id) do nothing;`);
}

for (const e of eventosExemplo) {
  linhas.push(
    `insert into public.eventos (id, titulo, slug, data_inicio, precisao_data, resumo, conteudo, conteudo_texto, capa_midia_id, status, exemplo) values (${[
      q(e.id), q(e.titulo), q(e.slug), q(e.data_inicio), q(e.precisao_data), q(e.resumo),
      `${q(JSON.stringify(e.conteudo))}::jsonb`, q(textoDoTiptap(e.conteudo)), q(e.capa_midia_id), q("publicado"), "true",
    ].join(", ")}) on conflict (id) do nothing;`,
  );
  for (const slug of e.categorias) {
    linhas.push(`insert into public.evento_categorias (evento_id, categoria_id) select ${q(e.id)}, id from public.categorias where slug = ${q(slug)} on conflict do nothing;`);
  }
  e.midias.forEach((mid, i) => {
    linhas.push(`insert into public.evento_midias (evento_id, midia_id, ordem) values (${q(e.id)}, ${q(mid)}, ${i}) on conflict do nothing;`);
  });
}
linhas.push("commit;", "");
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), linhas.join("\n"));
console.log("supabase/seed.sql gerado");
