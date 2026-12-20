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
    (site)/            páginas públicas (layout com cabeçalho, rodapé, rolagem suave)
    admin/             painel (layout sóbrio)
    api/               rotas JSON
  components/
    papel/             bloco simples e carimbo do painel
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


## Visual atual (limpo)

O papel queimado e as texturas saíram. O site agora é escuro e sem enfeites; a
passagem do tempo aparece nos próprios dados.

| Papel | Hex | Uso |
|---|---|---|
| Fundo | `#1A1612` | Fundo do site |
| Superfície | `#231E19` | Fichas de documento, áudio, diálogos |
| Tinta | `#ECE6DA` | Texto principal |
| Tinta secundária | `#A59C8C` | Datas, legendas, contagens |
| Latão | `#C9A66B` | Único destaque: botão principal, marcador da régua, sublinhado do menu |
| Linha | marfim a 12% | Divisórias |

- Fontes: Newsreader (títulos e texto, com tamanho óptico) e Hanken Grotesk (menu, botões, datas, legendas).
- Tom da época: fotos recebem sépia conforme o ano (`tomDaEpoca` em `src/lib/datas.ts`: 0,7 nos anos 50, nenhum de 2020 em diante); ao passar o mouse a foto mostra a cor real.
- Linha do tempo: cerca de meia tela de rolagem por ano, sem encaixe; a régua tem as décadas e uma linha de latão que cresce com o tempo já passado; ao lado do ano, “há N anos”.
- Movimento: rolagem suave com Lenis presa ao `gsap.ticker`; página sai em 0,3 s e a nova entra em 0,7 s (só o conteúdo, o menu fica); seções aparecem e se apagam presas à rolagem. Tudo desligado com `prefers-reduced-motion`.
- Modo leitura: fundo claro, letra maior, sem imagens de fundo nem tom de época.
