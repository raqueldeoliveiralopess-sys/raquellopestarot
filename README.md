# Âncora — meu cotidiano, minha identidade

Aplicativo pessoal (PWA) em português do Brasil para apoiar, por meio de pequenas experiências e escolhas
cotidianas, a construção de um senso de identidade contínuo e flexível. É uma ferramenta de apoio à terapia DBT presencial e ao treino individual
de habilidades; usa as habilidades da DBT e o ciclo LIVE.

**É um complemento ao cuidado profissional.** Não faz diagnóstico, não promete cura, não substitui
psicoterapia ou psiquiatria e não é serviço de emergência.

- Funciona offline depois do primeiro carregamento.
- Sem login, sem servidor, sem analytics, sem IA: os dados ficam só no aparelho (IndexedDB).
- O nome "Âncora" é provisório e pode ser trocado em Configurações.

## Rodar

Requer Node 22+.

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:5173
npm run build      # typecheck + build de produção em dist/
npm run preview    # serve dist/ em http://localhost:4173 (com service worker e CSP)
```

Verificações:

```bash
npm run lint
npm run typecheck
npm test           # Vitest: motor de missões, padrões LIVE, schema/importação, datas, exclusão, backup
npm run build && npm run test:e2e   # Playwright (390 px e desktop) contra o build de produção
npm run check      # lint + typecheck + testes unitários + build
```

Os testes e2e usam o Chromium já instalado na máquina; `@playwright/test` está fixado na versão correspondente.

## Instalar no iPhone

O app está publicado em **https://ancora-meu-cotidiano.netlify.app** (Netlify, configuração em
`netlify.toml`).

1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Abra sempre pelo ícone. No iPhone, o app instalado guarda dados separados do Safari.

O site publicado contém apenas o código e o conteúdo genérico do app — nenhum dado pessoal sai do aparelho.
O endereço é público: quem o tiver abre o app (vazio). Os buscadores são instruídos a não indexar a página.
A publicação não é automática; cada nova versão precisa ser enviada de novo.

## O que está implementado

- **Hoje**: saudação neutra e data local; check-in opcional (energia, intensidade emocional, sono, tempo);
  uma missão principal com motivo (habilidade DBT + LIVE + fonte), duração e primeiro passo; ações
  começar, adaptar (versão mínima), trocar, descansar, não hoje; até duas sugestões secundárias recolhidas;
  registro de um toque (gostei / neutro / não gostei / não consegui perceber) com comentário opcional.
- **Motor de missões** determinístico e local (`src/engine/missions.ts`) com 63 missões autorais.
- **Descobrir**: catálogo de 31 experimentos com filtros por tempo, energia, interesse, lugar e companhia;
  favoritar, salvar para depois, experimentar/repetir, arquivar; antes/depois opcional.
- **Minha identidade**: mapa de valores, interesses, necessidades e limites com status editável, evidências
  ligadas a itens, histórico datado e reversível, sugestões de padrão sempre como pergunta,
  variações de gosto e períodos sem dados mostrados sem julgamento.
- **Minha terapia** (`/terapia`): nome de quem acompanha e dia da sessão (digitados no aparelho), habilidades
  em treino (passam a definir a habilidade do dia), tarefas combinadas, assuntos para levar e resumo de 7 dias
  para imprimir.
- **Ferramentas**: 59 cartões e 779 exercícios de prática organizados pelos quatro módulos do manual de habilidades em DBT (mindfulness,
  tolerância ao mal-estar, regulação emocional, efetividade interpessoal) e pelas habilidades gerais; modo
  rápido; "Sair sem salvar" sempre visível; registro só se a usuária quiser. Ver `docs/AUDITORIA_DBT.md`.
- **Guia de habilidades**: "Qual habilidade usar agora?" por situação, trilha de 24 semanas na ordem do
  manual, habilidade do dia e cartão de habilidades praticadas. Regras fixas, sem IA; não é terapia.
- **Minha rotina**: recebe o calendário (.ics) do planner pessoal ou momentos digitados; a tela Hoje mostra
  o bloco atual e onde a prática cabe. Ver `docs/INTEGRACAO_PLANNER.md`.
- **Diário**: entradas livres com marcadores, linha do tempo com filtros, calendário neutro, revisão
  semanal (até três observações factuais + próximo passo opcional).
- **Dia difícil**: uma ação básica, STOP, TIP, autoconforto, distração e apoio humano; esconde o resto; sem lembretes.
- **Preciso de apoio** em todas as telas, com SAMU 192 e CVV 188 (apoio emocional, não emergência).
- **Configurações**: aparência (tamanho, fonte, movimento, contraste), preferências de missão, lembretes,
  exportação JSON/CSV/relatório, backup criptografado, importação com prévia, apagar tudo, instalação, ajuda.
- **Sobre e fontes**: referências e distinção entre técnica original e adaptação autoral.

## Limitações reais

- **Não foi testado em iPhone nem no Safari.** Todos os testes automáticos rodaram em Chromium (viewport de
  390 px e desktop). O comportamento no Safari/iOS — instalação, service worker, download de arquivos,
  seletor de arquivo — precisa ser conferido num aparelho real.
- **Lembretes** só aparecem com o app aberto (até duas horas depois do horário). Não existe notificação
  agendada com o app fechado, porque isso exigiria um servidor de push.
- **O IndexedDB não é criptografado** e o navegador pode apagá-lo. Só o backup exportado com senha é
  criptografado. Ver `docs/PRIVACIDADE.md`.
- **Importar nunca sobrescreve**: um registro editado em outro aparelho não substitui o local de mesmo id.
- **Sem edição de registros**: entradas do diário, experiências e evidências podem ser excluídas, mas ainda
  não editadas depois de salvas (itens do mapa podem ser renomeados).
- O JavaScript sai em um único arquivo de ~570 kB (~176 kB comprimido).
- `npm audit` aponta 4 avisos moderados em dependências **de build** (minimatch, via workbox-build). Não
  fazem parte do app entregue; a correção automática rebaixaria o plugin de PWA.
- A especificação foi lida a partir de capturas de tela; o arquivo `prompt_claude_code_identidade.md` não
  estava no repositório. O fim da seção 6 e o começo da seção 7 não apareciam por inteiro nas capturas.

Decisões e backlog: `docs/PRODUTO.md`. Auditoria DBT: `docs/AUDITORIA_DBT.md`. Planner: `docs/INTEGRACAO_PLANNER.md`. Fundamentos: `docs/FUNDAMENTOS.md`. Privacidade: `docs/PRIVACIDADE.md`.
