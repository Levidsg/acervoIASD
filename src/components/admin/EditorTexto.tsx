"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from "lucide-react";
import type { TiptapNode } from "@/lib/tipos";

export function EditorTexto({ valor, aoMudar, idRotulo }: { valor: TiptapNode | null; aoMudar: (doc: TiptapNode) => void; idRotulo: string }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
    ],
    content: valor ?? undefined,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prosa min-h-[260px] max-w-none px-4 py-3 focus:outline-none",
        "aria-labelledby": idRotulo,
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onUpdate: ({ editor }) => aoMudar(editor.getJSON() as TiptapNode),
  });

  if (!editor) return <div className="campo min-h-[300px]" aria-busy="true" />;

  const botoes = [
    { rotulo: "Negrito", Icone: Bold, ativo: editor.isActive("bold"), acao: () => editor.chain().focus().toggleBold().run() },
    { rotulo: "Itálico", Icone: Italic, ativo: editor.isActive("italic"), acao: () => editor.chain().focus().toggleItalic().run() },
    { rotulo: "Subtítulo", Icone: Heading2, ativo: editor.isActive("heading", { level: 2 }), acao: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { rotulo: "Citação (recorte de jornal)", Icone: Quote, ativo: editor.isActive("blockquote"), acao: () => editor.chain().focus().toggleBlockquote().run() },
    { rotulo: "Lista", Icone: List, ativo: editor.isActive("bulletList"), acao: () => editor.chain().focus().toggleBulletList().run() },
    { rotulo: "Lista numerada", Icone: ListOrdered, ativo: editor.isActive("orderedList"), acao: () => editor.chain().focus().toggleOrderedList().run() },
    {
      rotulo: "Link",
      Icone: Link2,
      ativo: editor.isActive("link"),
      acao: () => {
        const atual = editor.getAttributes("link").href as string | undefined;
        const url = window.prompt("Endereço do link (deixe vazio para remover):", atual ?? "https://");
        if (url === null) return;
        if (!url.trim()) editor.chain().focus().unsetLink().run();
        else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
      },
    },
  ];

  return (
    <div className="overflow-hidden rounded border-[1.5px] border-sepia-cafe/55 bg-papel-claro focus-within:outline focus-within:outline-[3px] focus-within:outline-lacre">
      <div role="toolbar" aria-label="Formatação" onMouseDown={(e) => e.preventDefault()} className="flex flex-wrap gap-1 border-b border-sepia-cafe/30 bg-papiro/60 p-1">
        {botoes.map(({ rotulo, Icone, ativo, acao }) => (
          <button
            key={rotulo}
            type="button"
            onClick={acao}
            aria-pressed={ativo}
            title={rotulo}
            className={`grid h-11 w-11 place-items-center rounded ${ativo ? "bg-lacre text-papel-velho" : "hover:bg-sepia-cafe/15"}`}
          >
            <Icone aria-hidden="true" size={20} />
            <span className="sr-only">{rotulo}</span>
          </button>
        ))}
        <span className="mx-1 w-px bg-sepia-cafe/30" aria-hidden="true" />
        <button type="button" title="Desfazer" onClick={() => editor.chain().focus().undo().run()} className="grid h-11 w-11 place-items-center rounded hover:bg-sepia-cafe/15">
          <Undo2 aria-hidden="true" size={20} />
          <span className="sr-only">Desfazer</span>
        </button>
        <button type="button" title="Refazer" onClick={() => editor.chain().focus().redo().run()} className="grid h-11 w-11 place-items-center rounded hover:bg-sepia-cafe/15">
          <Redo2 aria-hidden="true" size={20} />
          <span className="sr-only">Refazer</span>
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
