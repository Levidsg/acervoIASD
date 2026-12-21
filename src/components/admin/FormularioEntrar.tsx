"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { LogIn, Mail } from "lucide-react";
import { clienteNavegador } from "@/lib/supabase/navegador";
import { entrarComSenha } from "@/app/admin/acoes/entrar";

const ERROS: Record<string, string> = {
  "sem-acesso": "Sua conta não tem acesso ao painel (ou foi desativada). Fale com um administrador.",
  "link-invalido": "O link expirou ou já foi usado. Peça um novo.",
};

export function FormularioEntrar() {
  const params = useSearchParams();
  const voltar = params.get("voltar")?.startsWith("/admin") ? params.get("voltar")! : "/admin";
  const [modo, setModo] = useState<"senha" | "link">("senha");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(ERROS[params.get("erro") ?? ""] ?? "");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setAviso("");
    setEnviando(true);
    if (modo === "senha") {
      // em caso de sucesso a ação redireciona e esta página dá lugar ao painel
      const r = await entrarComSenha(email, senha, voltar).catch((e) => {
        if (e && typeof e === "object" && "digest" in e) throw e;
        return { erro: "Não foi possível entrar agora. Confira sua conexão e tente de novo." };
      });
      if (r?.erro) {
        setErro(r.erro);
        setEnviando(false);
      }
    } else {
      const supabase = clienteNavegador();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/admin/auth/callback?next=${encodeURIComponent(voltar)}`,
        },
      });
      setEnviando(false);
      if (error) setErro("Não foi possível enviar o link. Confira o e-mail digitado.");
      else setAviso(`Enviamos um link de acesso para ${email}. Abra seu e-mail e clique no link.`);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div role="tablist" aria-label="Forma de entrar" className="grid grid-cols-2 gap-1 rounded bg-papiro p-1">
        {(["senha", "link"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={modo === m}
            onClick={() => setModo(m)}
            className={`min-h-[44px] rounded ${modo === m ? "bg-papel-claro shadow-leve" : "text-tinta-desbotada"}`}
          >
            {m === "senha" ? "E-mail e senha" : "Link por e-mail"}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="email" className="rotulo">E-mail</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="campo" />
      </div>
      {modo === "senha" && (
        <div>
          <label htmlFor="senha" className="rotulo">Senha</label>
          <input id="senha" type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className="campo" />
        </div>
      )}
      {erro && <p role="alert" className="border-l-4 border-lacre pl-3 text-lacre">{erro}</p>}
      {aviso && <p role="status" className="border-l-4 border-verde-oxidado pl-3 text-verde-oxidado">{aviso}</p>}
      <button type="submit" className="botao botao-lacre w-full" disabled={enviando}>
        {modo === "senha" ? <LogIn aria-hidden="true" size={20} /> : <Mail aria-hidden="true" size={20} />}
        {enviando ? "Aguarde…" : modo === "senha" ? "Entrar" : "Enviar link de acesso"}
      </button>
    </form>
  );
}
