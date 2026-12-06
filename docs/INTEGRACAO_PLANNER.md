# Ligação entre o Âncora e o planner pessoal

## Por que a ligação é por arquivo

O Âncora e o planner são dois aplicativos em endereços diferentes. Navegadores não deixam um ler o
armazenamento do outro, e o Âncora não faz requisições de rede para fora do próprio endereço (regra de
privacidade do projeto e CSP). Por isso a rotina passa pelas mãos da usuária, sem servidor no meio.

O endereço e o conteúdo do planner são pessoais: **não entram neste repositório**. O link é digitado
pela usuária e fica só no aparelho.

## Como usar

1. No planner, baixar o calendário da rotina (arquivo `.ics`).
2. No Âncora: Configurações › Minha rotina e planner › escolher o arquivo › Receber rotina.
3. Opcional: colar o endereço do planner para ter o atalho “Abrir o planner” na tela Hoje.

Receber de novo troca os blocos que vieram do planner e mantém os digitados à mão. Como o planner muda
com o tempo, vale repetir quando a rotina mudar. No iPhone, um app instalado na Tela de Início tem
armazenamento separado do Safari: faça a importação dentro do Âncora instalado.

## O que o Âncora faz com a rotina

- Mostra na tela Hoje o bloco atual, o próximo e o próximo momento de cuidado.
- Ajusta o tamanho da missão sugerida quando não há tempo informado no check-in: 2 minutos no meio de um
  bloco de trabalho, casa ou família; o que restar do bloco quando é um momento de cuidado.
- Não cria tarefas, não cobra horários e não envia nada de volta ao planner.

O calendário não traz o tipo de cada bloco. O Âncora dá um palpite pelo título (palavras comuns como
“almoço” ou “descanso”) e a usuária pode trocar o tipo na lista.

## Formato alternativo: código `ancora-rotina`

Se o planner quiser mandar os tipos exatos, pode gerar este JSON (ou o mesmo em base64url, ou um link
terminado em `#/rotina?rotina=<base64url>`), que o Âncora aceita no campo de colar:

```json
{ "format": "ancora-rotina", "v": 1, "blocks": [
  { "s": "13:45", "e": "15:30", "t": "Título do bloco", "k": "cuidado", "d": [1, 2, 3, 4, 5] }
] }
```

`s` início, `e` fim (opcional), `t` título (até 120 caracteres), `k` um de `ancora`, `cuidado`, `casa`,
`familia`, `trabalho`, `outro`, `d` dias da semana com 0 = domingo (ausente = todos). Máximo de 400
blocos. Tudo é validado com Zod e mostrado como texto, nunca como HTML.

## Limites

- Não há sincronização automática nem em tempo real.
- O Âncora não escreve no planner.
- A importação foi testada com arquivos de exemplo no mesmo formato do calendário do planner; vale
  conferir a lista depois da primeira importação real.
