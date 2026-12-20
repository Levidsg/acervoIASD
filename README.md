# Linha do Tempo — Igreja Adventista do Sétimo Dia de Erechim

Site público com a história da igreja ano a ano — visual escuro e limpo, fotos em
tela cheia que se fundem devagar, cada uma com o tom da sua época —, e um
painel administrativo para a secretaria cadastrar eventos, fotos, vídeos,
documentos e áudios sem mexer em código.

- **Next.js 15** (App Router) + TypeScript + Tailwind CSS v4 (só tokens próprios)
- **Supabase**: Postgres com RLS em todas as tabelas, Storage, Auth
- Vídeos pelo YouTube (link colado no painel, player sem cookies); clipes curtos até 50 MB por upload
- Leitor de PDF embutido com botão “Baixar documento”
- Página inicial: abertura em tela cheia e linha do tempo só com os anos. O ano
  fica parado na tela e os algarismos giram como um datador enquanto se rola
  (GSAP ScrollTrigger); os acontecimentos esmaecem e dão lugar aos do ano
  seguinte, a foto do fundo fica mais sépia quanto mais antiga, e a régua mostra
  quanto tempo já passou. Tocar no ano abre a página dele. Com “reduzir
  movimento” vira uma lista simples.
- Rolagem suave (Lenis, ligada ao relógio do GSAP), troca de página com
  esmaecimento gradual e seções que aparecem e se apagam com a rolagem
- Menu com Linha do tempo, Fotos, Vídeos e Documentos; as três últimas separadas
  por ano, com o ano preso à esquerda e um índice de anos no topo
- Modo leitura (fundo claro, letra maior, sem imagens de fundo), acessível por teclado

O plano de rotas, pastas e tokens está em [`PLANO.md`](PLANO.md).

---

## 1. Ver funcionando em 1 minuto (modo demonstração)

Sem nenhuma configuração, o site abre com os **8 eventos de exemplo** guardados no
próprio código. O painel `/admin` mostra as instruções de configuração.

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:3000.

Requisitos: **Node.js 20.9 ou mais novo** (para `npm run gerar:seed`, Node 22.18+).

---

## 2. Criar o banco no Supabase

1. Crie um projeto em https://supabase.com (região São Paulo, se possível).
2. Em **SQL Editor**, cole e rode o conteúdo de
   [`supabase/migrations/0001_inicial.sql`](supabase/migrations/0001_inicial.sql).
   Ele cria tabelas, índices, busca em português, funções, gatilhos de histórico,
   políticas RLS e os três buckets do Storage. Pode ser rodado de novo sem estragar nada.
   Depois rode [`supabase/migrations/0002_ajustes_advisors.sql`](supabase/migrations/0002_ajustes_advisors.sql)
   (uma vez só): ele tira da API as funções internas das regras de acesso, adiciona
   índices e simplifica políticas, deixando os *advisors* do Supabase sem alertas.
   Por fim rode [`supabase/migrations/0003_permissoes_service_role.sql`](supabase/migrations/0003_permissoes_service_role.sql):
   projetos novos do Supabase não dão acesso às tabelas para a chave secreta, e sem
   isso o convite de usuários falha com “permission denied for table perfis”.
3. (Opcional) Rode também [`supabase/seed.sql`](supabase/seed.sql) para carregar os
   8 eventos fictícios de exemplo. Eles aparecem marcados como **exemplo** no painel,
   e a Visão geral tem um botão **“Apagar dados de exemplo”** para removê-los de uma vez.

> Prefere a linha de comando? `npx supabase link --project-ref SEU-REF` e depois
> `npx supabase db push` aplica as migrações.

### Ajustes no painel do Supabase

| Onde | O quê | Por quê |
|---|---|---|
| **Authentication → Sign In / Providers** | Desligue **“Allow new users to sign up”** | Só a secretaria entra; ninguém se cadastra sozinho. |
| **Authentication → URL Configuration** | *Site URL* = endereço do site (ex.: o domínio da Vercel ou um domínio próprio). Em *Redirect URLs* adicione `https://SEU-DOMINIO/admin/auth/callback` e `http://localhost:3000/admin/auth/callback` | Links mágicos, convites e recuperação de senha voltam para cá. |
| **Authentication → Emails → SMTP** | Configure um SMTP próprio (Gmail da igreja, Brevo, Resend…) | O envio padrão do Supabase manda poucos e-mails por hora — convites podem não chegar. |
| **Storage → Settings** | *Global file size limit* = **50 MB** (o padrão do plano Free) | Tudo foi pensado para o plano gratuito: vídeos ficam no YouTube e só clipes curtos são enviados direto. |
| **Database → Extensions** (opcional) | Ative `pg_cron` e rode o trecho comentado no fim da migração | Esvazia a lixeira automaticamente após 30 dias. Sem isso, o administrador esvazia pelo painel. |

Os modelos de e-mail padrão funcionam: o site entende tanto `?code=` quanto
`#access_token=` no retorno.

---

## 3. Variáveis de ambiente

Copie o modelo e preencha:

```bash
cp .env.example .env.local
```

| Variável | Onde encontrar | Observação |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → **Publishable key** (`sb_publishable_…`) | Pública, protegida pelas regras RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API Keys → **Secret keys** (`sb_secret_…`). Em projetos antigos: *Legacy API keys* → `service_role` | **Secreta.** Usada só no servidor, para convidar usuários. Nunca coloque em variável `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | O endereço do site | Usado no Open Graph, sitemap e convites. |
| `NEXT_PUBLIC_IGREJA_NOME`, `_NOME_CURTO`, `_CIDADE`, `_ANO_FUNDACAO`, `_FRASE` | — | Textos do cabeçalho (nome curto), rodapé e página inicial. |

---

## 4. Criar o primeiro administrador

O primeiro usuário precisa ser criado à mão (depois, ele convida os outros pelo painel).

1. No Supabase, vá em **Authentication → Users → Add user → Create new user**.
2. Informe o e-mail e uma senha forte, e marque **Auto Confirm User**.
3. Abra o **SQL Editor** e rode, trocando nome e e-mail:

   ```sql
   insert into public.perfis (id, nome, email, papel)
   select id, 'Nome da Pessoa', email, 'administrador'
   from auth.users
   where email = 'secretaria@suaigreja.org.br';
   ```

4. Acesse `/admin/entrar`, entre com o e-mail e a senha, e pronto.

A partir daí, em **Painel → Usuários**, o administrador convida pessoas como
**Editor** (cadastra e edita, não exclui definitivamente nem gerencia usuários) ou
**Administrador**. O convidado recebe um e-mail, clica no link e define a própria senha.
Para tirar o acesso de alguém, mude **Acesso** para **Desativado** e salve — a pessoa
perde o acesso ao painel na hora, e o histórico de alterações dela é mantido.

---

## 5. Publicar na Vercel

1. Envie este projeto para um repositório no GitHub.
2. Em https://vercel.com, **Add New → Project** e importe o repositório
   (o framework Next.js é detectado sozinho).
3. Em **Environment Variables**, cadastre as mesmas variáveis do `.env.local`
   (com `NEXT_PUBLIC_SITE_URL` apontando para o domínio final).
4. Faça o deploy e adicione o endereço final às *Redirect URLs* do Supabase (passo 2).

As páginas públicas ficam em cache e são atualizadas automaticamente quando a
secretaria salva algo no painel (e, no máximo, a cada 5 minutos).

---

## 6. Desenvolvimento com Supabase local (opcional)

Com Docker instalado:

```bash
npx supabase start
```

```bash
npx supabase db reset
```

O `db reset` aplica a migração e o `seed.sql`. Use a URL e as chaves que o
`supabase start` imprime no `.env.local`. E-mails de teste (convites, links mágicos)
aparecem em http://127.0.0.1:54324.

### Scripts

| Comando | Faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` / `npm run typecheck` | ESLint e TypeScript |
| `npm run gerar:placeholders` | Recria as imagens, PDFs, áudio e vídeos de exemplo em `public/exemplo/` (precisa de `ffmpeg`) |
| `npm run gerar:seed` | Recria `supabase/seed.sql` a partir de `src/lib/exemplo.ts` |

---

## 7. Como funciona o painel (resumo para a secretaria)

- **Eventos**: crie um rascunho, escreva o texto, escolha a data (dia exato, só mês e
  ano, só o ano ou “por volta de”), marque categorias e anexe mídias. Rascunhos são
  salvos sozinhos a cada 10 segundos. **Pré-visualizar** mostra a página como o
  público verá. **Publicar** só é permitido quando todas as fotos têm descrição.
- **Fotos e arquivos**: arraste arquivos para enviar. Limites: fotos 25 MB (HEIC do
  iPhone é convertido para JPG), clipes de vídeo 50 MB (com pausar/retomar), documentos 50 MB,
  áudios 50 MB. **Vídeos de cultos e eventos: publique no YouTube** (pode ser
  “não listado”) e cole o link em “Ou cole o link de um vídeo do YouTube ou Vimeo” — título e miniatura
  vêm sozinhos. Depois do envio, preencha a ficha — a **descrição da foto é obrigatória**
  (é lida por quem usa leitor de tela). Vídeos aceitam legenda `.vtt`.
  Miniaturas (400 e 1200 px), quadro do vídeo e capa do PDF são gerados sozinhos.
- **Lixeira**: mídias excluídas ficam 30 dias na lixeira e somem do site na hora.
  Só o administrador exclui definitivamente.
- **Contribuições**: o que o público envia por “Envie sua memória” fica numa fila.
  Ao aprovar, os arquivos vão para a biblioteca, prontos para ganhar ficha e evento.
- **Visão geral**: contadores, espaço usado e últimas alterações (quem fez o quê).

---

## 8. Segurança e decisões

- **RLS em todas as tabelas.** Visitantes só leem eventos publicados e mídias fora da
  lixeira. Editores e administradores são definidos pela tabela `perfis`; um usuário do
  Auth sem perfil (ou desativado) não acessa nada do painel. Um editor não consegue
  promover a si mesmo (há um gatilho que impede).
- **Buckets**: `midias-publicas` e `documentos` são públicos para leitura (o site precisa
  exibir e baixar os arquivos; os nomes levam um identificador aleatório). Só membros do
  painel enviam; só administradores apagam. `contribuicoes` é **privado**: o público
  pode apenas enviar, e o painel lê por links temporários.
- O formulário de contribuição tem campo-isca contra robôs e limites de tamanho/tipo.
- A chave secreta (`sb_secret_…` ou a antiga `service_role`) só é usada em ações do servidor que exigem administrador.
- Histórico de alterações é gravado por gatilho no banco, não pelo navegador.

---

## 9. Estrutura

```
src/
  app/
    (site)/            páginas públicas: /, /ano/[ano], /evento/[slug], /fotos, /videos,
                       /documentos, /sobre, /contato
    admin/             /admin/entrar, auth, prévia e o painel em (painel)/
    admin/acoes/       server actions (eventos, mídias, categorias, contribuições, usuários)
  components/
    papel/             bloco simples e carimbo (usado nas categorias do painel)
    movimento/         rolagem suave, transição entre páginas, esmaecer, faixa de foto
    inicio/            abertura em tela cheia, fundo de imagens, linha dos anos
    site/              menu, páginas por ano (fotos/vídeos/documentos), contagens
    evento/            galeria + lightbox, vídeo, PDF, áudio, compartilhar
    admin/             editor, uploader TUS, ficha da mídia, seletor, formulários
  lib/                 dados, datas, mídias, processamento no navegador, Supabase
supabase/
  migrations/0001_inicial.sql   tabelas, RLS, buckets, índices, busca
  seed.sql                       8 eventos de exemplo
public/exemplo/                  arquivos dos eventos de exemplo
scripts/                         geradores de placeholders e do seed
```
