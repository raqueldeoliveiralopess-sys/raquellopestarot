# Produto — decisões e backlog

## Princípios que o código precisa manter

- Tudo é opcional. Nenhum fluxo exige questionário, explicação, nome, idade, login ou histórico clínico.
- Primeira sessão: abrir → "Pular e ver a missão de hoje" → missão na tela (uma ação).
- Uma missão pode ser trocada, adaptada, adiada ou ignorada sem culpa, punição ou perda.
- Sem gamificação: nada de sequência (streak), pontos, medalhas, ranking, confete ou "% de identidade".
- Dias sem registro são só dias sem registro. O calendário é neutro.
- O app descreve, a usuária interpreta. Padrões são contagens apresentadas como pergunta, nunca rótulos.
- O app não busca causas, não infere traumas, não rotula personalidade, não diagnostica e não recomenda
  medicamentos, decisões clínicas ou decisões sobre relações específicas.

## Decisões tomadas (escolhas conservadoras)

| Tema | Decisão |
| --- | --- |
| Paleta | Rosa bebê suave (pedido da usuária), no lugar da paleta ameixa/pergaminho sugerida na especificação. Texto e botões em tom vinho para manter contraste AA. |
| Saudação | Neutra ("Bom dia."), sem nome — a especificação pede saudação neutra e proíbe exigir nome, embora o protótipo visual mostrasse um nome. |
| Sugestão do dia | Não é gravada. É recalculada a partir do histórico (motor determinístico). Só ações da usuária geram registro. |
| Virada do dia | Usa a data local. O que ficou sem resposta ontem não aparece hoje e não é cobrado. |
| Sem check-in | O motor não presume disposição: só missões sem exigência emocional. |
| Energia baixa ou intensidade alta | Missões de 1–5 min, sem exigência emocional; o app oferece (não impõe) o modo dia difícil. |
| Energia alta | Não amplia nada: o limite de tempo escolhido continua valendo. A biblioteca não contém missões de compra, grande decisão, projeto intensivo ou privação de sono (há teste para isso). |
| Ciclo de 4 semanas | L, I, V, E — apenas um pequeno peso na pontuação. Todas as letras e ferramentas ficam disponíveis desde o início. |
| Padrões | 3 registros de "gostei" em 2 datas distintas. Heurística de produto, não critério científico. Podem ser recusados ("Agora não") e não voltam. |
| Registro noturno | O registro de um toque aparece assim que a missão é marcada como feita, a qualquer hora; à noite só muda o texto. |
| Dificuldade persistente | Se o modo dia difícil foi ativado em 3 ou mais dos últimos 7 dias, a tela sugere conversar com um profissional. É a única regra automática; não é triagem. |
| Mudanças de sono/energia/percepção | Orientação fixa em texto na tela de apoio. O app não calcula nem avalia isso. |
| Exclusão em cascata | Excluir item do mapa apaga o histórico dele e desvincula evidências/experiências (que ficam). Excluir experiência ou missão mantém os registros ligados, sem vínculo pendurado. |
| Importação | Prévia obrigatória; merge por id numa transação; registros existentes nunca são sobrescritos. |
| Rotas | Com `#` (HashRouter), para funcionar em qualquer hospedagem estática. |
| Fontes | Só fontes do sistema. |
| Dados de terceiros | Nenhum campo pede nome ou informação de outra pessoa. |

## Backlog (não implementado)

1. Testar e ajustar no Safari/iOS real (instalação, offline, download e importação de arquivos).
2. Editar entradas do diário, experiências e evidências depois de salvas.
3. Campo opcional para a usuária anotar seus próprios contatos de apoio.
4. Aplicar o plano para obstáculos na própria missão (lembrar o plano quando marcar energia baixa).
5. Dividir o JavaScript em partes menores (carregamento sob demanda).
6. Testes em WebKit e Firefox; teste com leitor de tela real (VoiceOver).
7. Modo escuro.
8. Notificações agendadas, sincronização ou IA: **somente** com autorização explícita e revisão de segurança.
