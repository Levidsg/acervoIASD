# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Site público — membros da igreja:** pessoas que viveram parte da história da IASD Erechim e voltam para rever fotos, reconhecer a si mesmas e à família, e reler o que aconteceu em cada ano.
- **Site público — visitantes e comunidade:** moradores de Erechim e interessados que não conhecem a igreja e querem entender de onde ela vem.
- **Site público — pesquisa e registro:** quem consulta o acervo como fonte (documentos, atas, datas) e precisa achar e baixar o material com segurança.
- **Painel administrativo — secretaria:** uma ou duas pessoas voluntárias, pouco técnicas, que cadastram eventos, fotos, vídeos, documentos e áudios. O painel precisa se explicar sozinho; não há suporte técnico por perto.

## Product Purpose

Guardar e mostrar a história da Igreja Adventista do Sétimo Dia de Erechim ano a ano, num acervo que a própria igreja mantém sem mexer em código. Sucesso é o acervo crescer com material real cadastrado pela secretaria, e quem visita conseguir percorrer os anos, achar um acontecimento e ver ou baixar as fontes dele.

## Positioning

É a memória da própria congregação, organizada pelo tempo: cada ano tem seus acontecimentos e suas fontes originais (fotos, vídeos, documentos, áudios), e a idade de cada coisa aparece no próprio material. Não é um site institucional nem um álbum de fotos solto; é um arquivo histórico que a secretaria alimenta.

## Operating Context

- O público chega pelo celular ou computador, muitas vezes por um link compartilhado de um evento ou ano.
- A secretaria trabalha no painel `/admin` de forma esporádica, digitalizando material antigo e cadastrando aos poucos; há um tutorial guiado no painel.
- O público pode enviar contribuições (`/contato`), que entram numa fila para a secretaria aprovar ou recusar.
- Vídeos longos ficam no YouTube (link colado no painel); só clipes curtos (até 50 MB) são enviados direto.

## Capabilities and Constraints

- Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Supabase (Postgres com RLS, Storage, Auth), publicado na Vercel.
- Feito para o plano gratuito do Supabase: limite de 50 MB por arquivo; vídeos pelo YouTube.
- Sem as variáveis do Supabase, o site abre em modo demonstração com 8 eventos de exemplo.
- Rotas públicas: início (linha do tempo por anos), `/ano/[ano]`, `/evento/[slug]`, `/fotos`, `/videos`, `/documentos`, `/sobre`, `/contato`.
- Painel: eventos (editor com salvamento automático e prévia), mídias (upload resumível, lixeira de 30 dias), categorias, contribuições, usuários e conta.
- Papéis: **Administrador** (tudo, inclusive usuários e exclusão definitiva) e **Editor** (cadastra e edita). Ninguém se cadastra sozinho; o acesso é por convite.
- Leitor de PDF embutido com botão “Baixar documento”.
- Termos usados no produto: acontecimento/evento, acervo, mídias, secretaria, contribuições, lixeira, rascunho, linha do tempo.
- **Em aberto:** o ano real de fundação da igreja (`NEXT_PUBLIC_IGREJA_ANO_FUNDACAO` está como 1952 provisório).

## Brand Commitments

- Nome: Igreja Adventista do Sétimo Dia de Erechim (curto: IASD Erechim), Erechim — RS.
- Frase: “Uma história escrita por muitas mãos”.
- Todo o texto do site e do painel é em português do Brasil, simples e direto.

## Evidence on Hand

- O acervo real ainda está sendo reunido. Os 8 eventos e as mídias em `public/exemplo/` são fictícios e aparecem marcados como **exemplo** no painel.
- Não inventar datas, nomes, números de membros, depoimentos ou fatos históricos; usar só o que a secretaria cadastrar.

## Product Principles

1. **A fonte é o conteúdo.** Fotos, documentos e áudios originais vêm na frente; o site os apresenta e deixa consultar e baixar, sem enfeitá-los além do necessário.
2. **O tempo organiza tudo.** O ano é a forma de navegar e de dar sentido ao acervo.
3. **O painel se explica sozinho.** Cada tela precisa funcionar para uma secretária voluntária sem ajuda técnica; erros dizem o que fazer.
4. **Funciona com pouco.** Plano gratuito, sem dependências pagas; o site não quebra com o acervo vazio ou incompleto.
5. **Verdade antes de beleza.** Nada de dados inventados no site publicado; exemplos são sempre marcados como exemplo.

## Accessibility & Inclusion

- Modo leitura (fundo claro, letra maior, sem imagens de fundo) acessível por teclado; deve continuar existindo.
- Todo movimento respeita “reduzir movimento” (a linha do tempo vira uma lista simples).
- Navegação completa por teclado com foco visível; contraste de texto no mínimo WCAG AA.
