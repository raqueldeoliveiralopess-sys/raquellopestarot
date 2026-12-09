# Âncora — regras para quem mexe neste código

PWA pessoal em pt-BR (React + TypeScript + Vite, Dexie/IndexedDB, vite-plugin-pwa, Zod).
Comandos: `npm run check` (lint, typecheck, unitários, build) e `npm run build && npm run test:e2e`.

## Segurança e privacidade (inegociável)

- Nenhuma requisição de rede para fora da própria origem. Sem analytics, pixels, fontes externas, IA ou API.
- Nunca colocar dados pessoais reais no repositório: nem em código, seed, fixtures, testes, logs ou docs.
  O PDF privado de contexto nunca entra no repositório nem é copiado.
- Nunca renderizar entrada da usuária como HTML. Validar com Zod tudo o que entra por importação.
- Nunca afirmar que o IndexedDB é criptografado nem tratar PIN visual como proteção.
- Não guardar senha de backup. Não enfraquecer os parâmetros de `src/lib/backup.ts`.
- Publicado na Netlify por decisão da dona do projeto (https://ancora-meu-cotidiano.netlify.app). Só publicar
  de novo quando ela pedir; nunca publicar dados, nunca colocar credenciais no repositório.
- Manter a CSP de `vite.config.ts` sem `unsafe-*`.

## Limites do produto

- Complemento ao cuidado profissional: sem diagnóstico, triagem, promessa de cura, recomendação de
  medicamento, de decisão clínica ou de decisão sobre relações.
- Não buscar causas, não inferir traumas, não rotular personalidade. Padrões = contagens em forma de pergunta.
- Nada de questionário obrigatório nem perguntas em cascata. Todo registro é opcional.
- É um guia diário de habilidades DBT, não uma terapeuta: sem IA, sem conversa, sem interpretar o que ela
  escreve. Novas ferramentas seguem `docs/AUDITORIA_DBT.md` e trazem aviso de saúde quando o manual traz.
- Ferramentas `onDemand` (hábitos difíceis de largar, pesadelos, encerrar uma relação, teoria biossocial) foram
  incluídas a pedido da dona do projeto. Ficam fora da trilha e da habilidade do dia, nunca são sugeridas
  sozinhas, mantêm os avisos de segurança e não recomendam ficar ou sair de uma relação nem explicam a
  história dela.
- É ferramenta de apoio à terapia DBT presencial e ao treino individual de habilidades (`/terapia`). O que a
  profissional combina vale mais que a trilha. O nome de quem acompanha a usuária é dado pessoal: ela digita no
  app, nunca entra no repositório. O app não envia nada à profissional; o resumo é impresso por ela.
- O planner pessoal é privado: nunca colocar o endereço, o código ou o conteúdo dele no repositório. A ligação
  é por arquivo trazido pela usuária (`docs/INTEGRACAO_PLANNER.md`).
- Sem streaks, pontos, medalhas, rankings, confete ou porcentagem de identidade.
- Nunca prometer monitoramento, detecção de crise, atendimento ou aviso a terceiros.
- Emergência: SAMU 192. CVV 188 é apoio emocional, não emergência.
- "Preciso de apoio" visível em todas as telas; o modo dia difícil precisa funcionar offline.

## Linguagem

- pt-BR, direta e acolhedora, sem moralizar e sem pedir explicação.
- Bons exemplos: "Você pode adaptar ou deixar para outro dia." / "Descansar também é uma escolha." /
  "Hoje você registrou uma preferência."
- Evitar: "parabéns", "você deveria", "não desista", "sequência", qualquer termo clínico aplicado à usuária.
- Exemplos em ferramentas são sempre marcados como exemplo genérico, nunca como fato sobre a usuária.
- LIVE é proposta complementar (Bonavitacola e Buerger, 2022), não módulo de Linehan. Não alegar endosso de
  autores. Não transcrever fichas protegidas.
- As virtudes cardeais foram retiradas a pedido da dona do projeto: o app se baseia só na DBT. Não reintroduzir.

## Arquitetura

- `src/content/` — missões, catálogo, ferramentas por módulo, trilha de 24 semanas, guia por situação,
  referências (conteúdo autoral; ids estáveis, nunca renomear).
- `src/engine/` — motor de missões, padrões LIVE, revisão semanal, trilha e rotina. Funções puras e
  determinísticas, com testes.
- `src/domain/schemas.ts` — schemas Zod, tipos e `SCHEMA_VERSION`.
- `src/db/` — Dexie (`db.ts`), escritas e cascatas (`repo.ts`), exportação/importação (`transfer.ts`).
- `src/lib/` — datas, ids, backup criptografado, formatos de exportação, leitura da rotina do planner.
- `src/pages/`, `src/components/` — telas e componentes.
- Dia = data local `YYYY-MM-DD` (`toLocalDate`); eventos = timestamp ISO. Nunca usar data UTC para "hoje".
- Mudança de estrutura de dados: nova `version(n)` no Dexie com `upgrade`, subir `SCHEMA_VERSION`, tratar em
  `migrateExport`, e cobrir com teste. Nunca editar uma versão já publicada.
- Acessibilidade: alvos de 44 px, foco visível, rótulos, contraste AA; os testes `a11y` e `layout` conferem.
- Toda regra nova do motor ou de dados vem com teste unitário.
