# Agenda 2027

A agenda de trabalho da Raquel Lopes para 2027: os passos de cada mês, os dias do GPS da Carreira e os números contra a meta.

## Como é feito

- `public/`: o app (telas, letras, ícones). Não tem nenhum passo nem número dentro: é só a casca.
- `dados/`: os passos do plano, o calendário do GPS e os marcos. Só saem pelo servidor, depois da senha.
- `netlify/functions/`: quatro funções. `entrar` e `sair` cuidam da senha; `dados` entrega o plano; `estado` guarda e junta o que a Raquel faz.
- O que a Raquel faz (marcações, observações, datas trocadas, passos dela, números) fica no Netlify Blobs, à parte do plano. Atualizar `dados/agenda-2027.json` não apaga nada, desde que os ids dos passos não mudem.

## Senha

A agenda está aberta: quem tem o endereço entra e pode mexer. Para voltar a ter senha, crie a variável
`AGENDA_SENHA`. A senha fica na variável de ambiente `AGENDA_SENHA`, no painel da Netlify (Project configuration > Environment variables). Nunca em arquivo.
Depois de criar ou trocar a variável, é preciso publicar de novo (Deploys > Trigger deploy).

## Testes

- `npm test`: contas de data, dados do plano, junção entre aparelhos e arquivos de calendário.
- `node testes/ponta-a-ponta.cjs <endereço> <senha de teste> <pasta>`: o app inteiro, num celular e num computador simulados (precisa do Playwright e de `netlify dev` rodando com uma senha de teste).
