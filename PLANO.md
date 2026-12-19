# Plano — Linha do Tempo da Igreja

Documento de referência do que foi implementado: rotas, pastas e tokens de design.

## Rotas

### Site público
| Rota | O que é |
|---|---|
| `/` | Hero (folha que desenrola) + índice de décadas + linha do tempo paginada por década, filtros, busca, navegação fixa de anos |
| `/evento/[slug]` | Página do evento: texto completo, galeria com lightbox, vídeos, documentos (visualizador PDF), áudios, anterior/próximo, compartilhar |
| `/acervo` | Todas as mídias em grade, filtráveis por tipo, década e categoria |
| `/sobre` | Texto institucional |
| `/contato` | Formulário de contribuições (vai para fila pendente) |
| `/api/linha-do-tempo` | JSON de eventos de uma década (usado no carregamento preguiçoso e nos filtros) |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | SEO |

### Painel administrativo (protegido por middleware)
| Rota | O que é |
|---|---|
| `/admin/entrar` | Login (e-mail+senha ou link mágico) |
| `/admin` | Visão geral: contadores, espaço usado, últimas alterações, atalhos |
| `/admin/eventos` | Tabela com busca e filtros (década, categoria, status) |
| `/admin/eventos/novo` | Cria rascunho e abre o editor |
| `/admin/eventos/[id]` | Editor: dados, data aproximada, categorias, Tiptap, capa, mídias (arrastar para reordenar), status, salvamento automático |
| `/admin/eventos/[id]/previa` | Pré-visualização idêntica ao site |
| `/admin/midias` | Upload (arrastar e soltar, TUS resumível com pausar/retomar), fichas, biblioteca com filtros |
| `/admin/midias/[id]` | Ficha da mídia |
| `/admin/midias/lixeira` | Lixeira (30 dias) |
| `/admin/categorias` | CRUD de categorias |
| `/admin/contribuicoes` | Aprovar / recusar contribuições do público |
| `/admin/usuarios` | Convidar, definir papel, desativar (só administrador) |

## Pastas

```
src/
  app/
    (site)/            páginas públicas (layout com cabeçalho, rodapé, texturas)
    admin/             painel (layout sóbrio)
    api/               rotas JSON
  components/
    papel/             texturas, carimbo, manchas, cantoneiras, filtros SVG
    linha-do-tempo/    hero, timeline, cartão de evento, filtros, navegação de anos
    evento/            galeria, lightbox, vídeo, PDF, áudio, documentos, compartilhar
    admin/             formulários, uploader, editor, tabelas
  lib/
    supabase/          clientes (navegador, servidor, admin, middleware)
    dados.ts           camada de leitura (Supabase ou dados de exemplo)
    exemplo.ts         dados de exemplo usados quando o Supabase não está configurado
    datas.ts, midias.ts, tiptap.ts, config.ts, tipos.ts
supabase/
  migrations/0001_inicial.sql   tabelas, RLS, buckets, índices, busca, gatilhos
  seed.sql                      8 eventos de exemplo
public/exemplo/                 placeholders (imagens SVG, PDF, áudio, vídeo)
```

## Tokens de design

| Token | Hex | Uso |
|---|---|---|
| `--papiro` | `#E9DCC0` | Fundo principal (com textura) |
| `--papel-velho` | `#F3EAD3` | Cartões/folhas |
| `--tinta-ferro` | `#2E2118` | Texto principal |
| `--tinta-desbotada` | `#6B5440` | Texto secundário (contraste 5,2:1 sobre papiro — passa AA) |
| `--sepia-cafe` | `#8A5A2B` | Linhas, bordas, manchas |
| `--lacre` | `#7A1F1A` | Destaques, botões, foco |
| `--verde-oxidado` | `#4F5D47` | Sucesso, tags secundárias |

- Sombra: `rgba(60,35,15,.18)` difusa.
- Fontes: IM Fell English (títulos/anos), EB Garamond (texto, 18px / 1.65), Homemade Apple (anotações, uma por cartão).
- Foco: anel 3px `--lacre`.
- Movimento: desenrolar da folha de abertura (900ms) + linha desenhada a pena no scroll; transições 150–250ms; tudo desligado com `prefers-reduced-motion`.
- Modo leitura: remove texturas e manchas (`html[data-modo-leitura]`).

---

## Revisão de design (pedido da igreja)

O desenho acima foi substituído por:

- Tema escuro (fuligem) com folhas de papel de **bordas queimadas** (moldura em 9 fatias gerada por `scripts/gerar-papel-queimado.py`).
- `/`: abertura em **tela cheia** com fotos que se fundem devagar; **linha do tempo só com os anos** — cada ano surge por baixo e esmaece ao subir, com prévia dos arquivos; a foto do ano em foco ocupa o fundo.
- `/ano/[ano]`: tudo o que aconteceu no ano, com imagens em tela cheia entre os acontecimentos.
- Menu: **Início · Fotos · Vídeos · Documentos**; essas páginas são separadas por ano (sem linha do tempo). `/acervo` redireciona para `/fotos`.
- Saíram a busca, os filtros por categoria e o carregamento por década da página inicial.

