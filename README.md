# Grimório Arcano

App de estudo das 78 cartas do tarot (fichas, flashcards com repetição espaçada, quiz e tiragens para leitura de padrão).

Os flashcards seguem o modelo do Anki (SM-2 simplificado): cada carta tem uma data de revisão; a aluna responde Errei, Difícil, Bom ou Fácil e o intervalo cresce ou volta ao começo. Limite de cartas novas por dia (5, 10 ou 20). Cada sessão fica registrada em "Meu histórico" na aba Flashcards, com as respostas carta a carta, as cartas mais erradas e os dias seguidos de estudo. Agendamento (`S.srs`) e histórico (`S.flashHistory`) entram no backup e na nuvem. PWA: pode ser adicionado à tela inicial do celular e funciona offline.

## Tema visual

> **Estética Y2K (desde 16/12/2026, pedido da Raquel).** Nostálgica como os computadores dos anos 2000, "dark feminine cyber witch". Há duas versões da mesma ideia:
> - **Apps (COB, Grimório Arcano e Grimório Lenormand): versão cinza, para não cansar a vista.** Área de trabalho escura em ameixa, **janelas cinza** com barra de título roxa e botões de janela, botões em relevo, **barra de tarefas cinza** no lugar do menu, barras de progresso em blocos e títulos cromados (Playfair Display itálico; rótulos em Pixelify Sans). Sem rosa e sem estrelas no fundo.
> - **Páginas de vendas (`curso/` e `vendas/`): versão rosa**, com as mesmas janelas e botões, em rosa e ameixa, também sem estrelas no fundo. Na página do COB as seções claras são janelas de largura inteira (`data-win` dá o nome que aparece na barra).
> - **Página do Atendimento Oráculo Radiônico** (`oraculo/`, publicada à mão no site `oraculo-radionico` da Netlify, https://oraculo-radionico.netlify.app): também na versão rosa desde 16/12/2026. Só o visual mudou; texto, valores e o link da Kiwify são os mesmos. A versão anterior, em preto e vermelho, está guardada em `oraculo/versao-anterior-preto-e-vermelho.html`. O `netlify.toml` redireciona `/oraculo` para o site dela.
> - **Página do Mercado Holístico** (site `mercadoholistico` da Netlify, https://mercadoholistico.netlify.app): também na versão rosa desde 16/12/2026. É um pacote de um arquivo só; o modelo editável e as instruções estão em `mercado/`.
> - É um desenho próprio: não usa logotipo, papel de parede nem ícones de nenhum sistema.
> - O tema fica num bloco no fim do `<style>` de cada arquivo, marcado `TEMA Y2K`. Fora das janelas a escrita é clara (variáveis de `:root`); dentro delas é escura (as mesmas variáveis são redefinidas na lista de janelas). Bloco novo de fundo claro precisa entrar nessa lista. No COB e no Lenormand, acerto e erro usam `--ok` e `--no`, que mudam conforme o fundo.
> - Este Y2K (área de trabalho ameixa) é a versão **noite** do tema; desde 16/12/2026 há também a versão dia e um segundo tema à escolha do membro (ver "Temas dos apps" abaixo). Os blocos antigos de modo escuro dos apps continuam desligados (`@media not all`).
> - Nos apps, um trecho no fim do script dá a cada janela um nome de arquivo na barra de título, tirado do rótulo dela ("carta-do-dia.exe"), e deixa sem cromado os títulos que têm emoji. É só enfeite.
> - Ícones e manifestos dos três apps em ameixa e prata; caches `tarot-estudo-v45`, `cob-v40` e `lenormand-v12`.
> - **A página `vendas/` (Grimório Arcano sozinho) continua fora do ar** (o `netlify.toml` redireciona `/vendas`): ela vende o Grimório por R$ 29,90 no checkout antigo, e desde 30/11/2026 o Grimório só é vendido dentro do Coven. O webhook não libera acesso para compra feita nesse checkout. Reativar é decisão da Raquel.
> - O texto abaixo descreve os temas anteriores (preto e branco, depois verde-musgo); a montagem por variáveis é a mesma.

Os três apps (COB, Grimório Arcano e Grimório Lenormand) usam a mesma paleta da página de vendas do Coven Physis (desde 12/12/2026, pedido da Raquel): **verde-musgo escuro (`#2C3A1F`) e branco, com a escrita em preto**, e títulos em Grenze Gotisch. O tema segue o modo do aparelho:

- **Modo claro:** fundo branco, escrita preta e os preenchimentos (faixas, botões principais, pílulas ativas) em musgo com texto branco.
- **Modo escuro:** fundo musgo, escrita branca e os botões principais em branco com texto preto.

A variável `--fill` é o preenchimento (musgo no claro, branco no escuro); `--plum` e `--night` também são musgo no claro. Texto nunca usa `--plum`: usa `--ink`. Os ícones e os manifestos (`theme_color`) também estão em musgo. Acerto e erro dos quizzes, avisos de perigo, as amostras de cor das velas e as imagens das cartas continuam nas cores próprias. Antes disso, de 10 a 12/12/2026, o tema era preto e branco; o texto abaixo descreve a montagem, que é a mesma.

Como está montado:

- As cores ficam nas variáveis de `:root` de cada `index.html` (`--paper`, `--card`, `--ink`, `--plum`...), com os valores do modo escuro em `@media (prefers-color-scheme:dark)`. Os nomes antigos foram mantidos para não mexer no resto do código; `--plum`, por exemplo, hoje é preto no claro e branco no escuro.
- Continuam coloridos, de propósito: acerto e erro (verde e vermelho), avisos de perigo, as amostras de cor das velas e as imagens das cartas.
- No Planner, os marcadores do calendário se distinguem pela forma: sabá (ponto cheio), feriado (ponto cinza), aula do Clube (quadrado), ritual do Coven (losango), eclipse (anel) e Lua escura (ponto escuro com contorno).
- O caderno de impressão do Planner é sempre em papel branco com tinta preta.
- Os ícones dos três apps são um arco ogival prateado sobre fundo preto, cada um com o seu símbolo: estrela (Arcano), lua (COB) e coração (Lenormand). Ficam em `icon-192.png`, `icon-512.png` e nos `icon.svg`.

## Página de vendas do COB (site próprio)

É publicada em **`https://cursodebruxaria.netlify.app/`**, um site separado na Netlify (projeto `cursodebruxaria`), para o endereço da plataforma não aparecer para quem ainda não assinou. O código-fonte fica aqui, em `curso/index.html` (HTML puro, com as imagens em `curso/img/`), mas este site **não** o serve: `/curso` e `/curso/*` redirecionam para o endereço novo (`netlify.toml`).

**Segunda página (estética Frutiger Aero):** `curso/natureza/index.html`, publicada em `https://cursodebruxaria.netlify.app/natureza/`. Mesma oferta, mesmo texto e mesmos checkouts da página principal, com céu, relva, vidro e bolhas no lugar do visual Y2K. As imagens de `curso/natureza/img/` são recortes da arte de referência enviada pela Raquel; os prints dos apps e o retrato vêm de `curso/img/`. O script do fim da página marca `utm_content=pagina-natureza` no checkout quando o link não traz outro, para a Kiwify distinguir as vendas desta página. O `canonical` aponta para a página principal.

**Para publicar uma mudança:** o site `cursodebruxaria` não está ligado ao repositório. Depois de editar `curso/`, é preciso enviar a pasta (o `index.html` e `img/` na raiz) como um deploy manual daquele site.

> **Coven Physis (desde 12/12/2026).** A pedido da Raquel, o Coven deixou de ser de tradição hekatina e passou a se chamar **Coven Physis**: bruxaria natural, **sem culto a divindades**, com a pharmakeia (o ofício das ervas) e as premissas da filosofia clássica e da teurgia. O que mudou:
> - **Programa (trilhas do app):** `bruxaria-natural` (8 leituras), `pharmakeia` (nova, 6 leituras) e `filosofia-teurgia` (nova, 4 leituras; cresce quando Platão, Plotino, Jâmblico e os Hermética entrarem na Estante). `deuses-gregos`, `hekate`, `wicca` e `umbanda` ("Umbanda e Candomblé: conhecer antes de visitar", nove leituras em três etapas, criada em 17/12/2026 com os livros que a Raquel pôs na Estante; `trilhas.js?v=9`, cache `cob-v41`) têm `opcional:true` e aparecem em **Estudos opcionais**; nada foi apagado e o progresso de quem já começou continua. A tela Hoje sugere primeiro as trilhas do programa (`trAtual`).
> - **Página de vendas:** reescrita com o nome novo e sem divindade. Na pilha de valores, a pharmakeia ocupa o lugar da bruxaria hekatina (R$ 298) e a filosofia clássica e teurgia mantém R$ 298; os totais não mudaram. Quem conduz aparece como "Raquel Lopes, Fundadora do Coven Physis". As linhas abaixo que citam "Coven Strix", "bruxaria hekatina" ou a trilha `deuses-gregos` como filosofia são o histórico da versão anterior.
> - **App:** "Coven Strix" virou "Coven Physis" nas telas; a Lua escura do Planner não cita mais o Deipnon; nos Preceitos (`cob/termos.js`, versão `2026-12-12-v4`) só o nome mudou, registrando o anterior. O grupo de ervas "Jardim de Hekate" da Biblioteca continua, como estudo do livro de Cyndi Brannen.
> - **Kiwify e e-mail:** `ehCoven` aceita o produto com o nome antigo ou o novo; o e-mail de boas-vindas sai como Coven Physis.
> - **Cores da página de vendas (12/12/2026, pedido da Raquel):** verde-musgo escuro (`#2C3A1F`) e branco, com a escrita em preto nas áreas brancas e em branco sobre o verde; a fonte gótica continua. As fotos em preto e branco são tingidas de musgo por CSS (`mix-blend-mode:screen` e `background-blend-mode:screen`). Os apps continuam em preto e branco.
> - **Lema proposto:** "Katà phýsin, segundo a natureza" (no lugar de "Flamma et Furor"). O fecho da página cita Heráclito: "A natureza ama esconder-se".
> - **Ainda com a identidade antiga (dependem da Raquel):** o nome do produto na Kiwify, os grupos de WhatsApp, o @ do Instagram, as páginas `covenstrix.netlify.app` e `covendehekate.netlify.app` e o ritual coletivo de Litha de 21/12/2026, cadastrado "com Hekate".

A página segue o tema gótico preto e branco e a estrutura de oferta do Hormozi: problema, solução, as três trilhas de estudo (bruxaria natural, filosofia clássica aplicada à bruxaria e bruxaria hekatina), quatro bônus (Grimório Arcano, Grimório Lenormand, comunidade do Coven Strix e rituais coletivos da Roda do Ano), a pilha de tudo o que entra com o valor de cada item, os dois planos, a garantia, para quem é, quem conduz, como entrar e dúvidas.

- **As "aulas" da oferta são as trilhas de estudo do app:** bruxaria natural é a trilha `bruxaria-natural` (8 leituras); filosofia clássica aplicada à bruxaria é a `deuses-gregos` (9 leituras); bruxaria hekatina é a `hekate` (8 leituras). Cada uma tem três etapas e três práticas. A trilha de Wicca aparece como extra.
- **Dois planos, do mesmo produto na Kiwify (Coven Strix):** anual por R$ 98 à vista ou 12x de R$ 10,14 no cartão, que é a parcela que o checkout mostra (se ela mudar na Kiwify, troque na página; a frase "menos de R$ 0,35 por dia" vale para as duas formas) (`https://pay.kiwify.com.br/hGoGdyA`) e mensal por R$ 20 (`https://pay.kiwify.com.br/gBIjxOd`, o de `checkoutCoven`). Os botões do topo, da abertura e do fecho levam à seção dos planos (`#oferta`).
- **Valores empilhados (definidos pela Raquel em 11/12/2026, preço de cada item se vendido separadamente, em pagamento único):** bruxaria natural R$ 198; filosofia clássica R$ 298; bruxaria hekatina R$ 298; Grimório Arcano R$ 128; Grimório Lenormand R$ 128; comunidade R$ 102; rituais coletivos R$ 288; o restante do app, mais de R$ 398. Bônus somam R$ 646; tudo, mais de R$ 1.838. Ao mudar um valor, refaça as duas somas na página.
- **Garantia "O risco é meu":** 7 dias, reembolso integral, nos dois planos (confirmada pela Raquel).
- **Origem das vendas (UTM):** além do Pixel, um script curto no fim do `index.html` copia os parâmetros `utm_*`, `src` e `sck` do endereço para os dois links de checkout, e a Kiwify registra a origem de cada venda. Links prontos: bio do Instagram `https://cursodebruxaria.netlify.app/?utm_source=instagram&utm_medium=bio&utm_campaign=cob`; bio do TikTok `https://cursodebruxaria.netlify.app/?utm_source=tiktok&utm_medium=bio&utm_campaign=cob`.
- **Webhook:** `ehCoven` em `netlify/functions/kiwify-webhook.mjs` reconhece a compra pelo id do produto, pelo código de um dos dois checkouts ou pelo nome "Coven Strix".
- **Pixel da Meta (desde 16/12/2026, a pedido da Raquel):** as duas páginas (`curso/` e `curso/natureza/`) carregam o Pixel `2279176922944295`, o mesmo do Mercado Holístico. Ele registra `PageView` ao abrir a página e `InitiateCheckout` no clique dos botões de plano (com o nome do plano e o valor, R$ 98 ou R$ 20). A compra em si acontece na Kiwify, fora da página: para contar `Purchase`, o Pixel precisa ser configurado também no produto da Kiwify. A página do Oráculo Radiônico (`oraculo/`) carrega o mesmo Pixel, com `PageView` e `InitiateCheckout` no clique dos dois botões de pagamento (R$ 97 ou R$ 297, conforme a opção).
- **Oráculo Radiônico (oferta desde 16/12/2026):** duas opções na mesma página. A leitura (R$ 97 à vista ou 12x de R$ 10,03, checkout `BcDE2F0`) é entregue pelo WhatsApp em fotos e áudios, em até 24 horas depois que a pessoa envia o tema; a página não cita duração nem videochamada. A leitura com a Harmonização (tratamento radiônico com velas; R$ 297 ou 12x de R$ 30,72, checkout `DUXlsMq`) aparece logo abaixo como melhor custo-benefício, com a referência de que a Harmonização individual feita à parte custa R$ 477. A página usa o nome "Harmonização", como o produto na Kiwify ("Consulta + Harmonização"). Nessa opção a pessoa pode trocar os áudios por 1 hora de atendimento preferencial (WhatsApp ou Google Meet) e recebe o relatório da consulta e da Harmonização em PDF; a duração só é citada aí, nunca na leitura de R$ 97. O checkout antigo (`lVIGqFl`) não é mais usado pela página.
- A página não tem depoimentos nem urgência falsa ("só hoje"), e não cita o endereço da plataforma.
- Quem conduz aparece como **Raquel Lopes** (pedido dela em 11/12/2026; nas páginas do Coven Strix e do Coven de Hekate continua "Sacerdotisa Strix"). A página não traz telefone escrito nem o endereço do app.
- As fotos de fundo foram geradas no Magnific para as artes do @covendehekate; as telas dos apps são capturas reais com conta de teste.

## Página de vendas

Fica em `vendas/index.html` e é publicada junto com o app em `https://covenstrixcob.netlify.app/vendas/`. É a página "Chave da Leitura Espelho" em HTML puro, com copy enxuta e diagramação de página de app (fundos claros em degradê, etiquetas em pílula, um recurso por bloco com o celular ao lado, botão de compra depois de cada bloco, cartões de bônus e um cartão escuro de preço), nas cores e fontes do Grimório. As animações são em CSS (três celulares que mostram o app funcionando, leque de cartas, barra de vagas que enche ao aparecer na tela, blocos que surgem ao rolar) e desligam para quem pede movimento reduzido. As cartas vêm de `img/`; a foto da Raquel e o selo de garantia ficam em `vendas/img/`. As imagens abaixo da primeira dobra carregam sob demanda, então a abertura baixa cerca de 130 KB.

O Pixel da Meta (id 2279176922944295) está no fim do `<head>`, com o evento PageView; o código original está em `tools/vendas/pixel.html`. Todos os botões levam ao checkout da Kiwify. No celular, a barra fixa de compra só aparece depois que a pessoa passa do topo.


## Temas dos apps (Y2K, Frutiger Aero e Clássico, dia e noite)

Nos três apps (COB, Grimório Arcano e Grimório Lenormand) o membro escolhe entre três temas, e cada tema tem versão dia e noite, que acompanha o modo claro ou escuro do aparelho:

| | Aparelho no claro | Aparelho no escuro |
|---|---|---|
| **Y2K** (padrão) | área de trabalho lilás-prateada, janelas cinza | área de trabalho ameixa, janelas cinza (o visual de antes) |
| **Frutiger Aero** | céu azul com nuvens, relva e bolhas, janelas de vidro claro | céu noturno com brilho verde no horizonte, janelas de vidro azul-escuro |
| **Clássico** (o neutro) | fundo de papel claro, blocos brancos de borda fina, escrita grafite | fundo grafite, blocos um tom acima, escrita clara |

- **Onde se escolhe:** no COB, no rodapé da tela Hoje (junto de "Termos e privacidade" e "Sair"); no Lenormand, na tela da conta; no Arcano, em Meu perfil → Editar perfil. O seletor é o mesmo nos três (`temaApp.seletor()`).
- **Onde fica guardado:** `localStorage['tema-app']` (`y2k`, `aero` ou `classico`). Como os três apps estão no mesmo endereço, a escolha feita em um vale nos outros dois, **neste aparelho**. Não vai para a conta: em outro celular a pessoa escolhe de novo.
- **Como funciona:** logo depois da folha de estilo principal de cada `index.html`, entre os marcadores `<!-- TEMAS: início -->` e `<!-- TEMAS: fim -->`, há cinco blocos `<style>` (`tema-y2k-dia`, `tema-aero`, `tema-aero-noite`, `tema-classico`, `tema-classico-noite`) e um script curto. O script liga e desliga os blocos pelo atributo `media`, carrega as fontes de cada tema só quando ele é escolhido (Lora e Open Sans no Aero, Cormorant Garamond no Clássico) e acerta a cor da barra do navegador. O Y2K da folha principal é a base (versão noite); cada bloco entra por cima dela, e cada bloco de noite por cima do bloco de dia do mesmo tema. O Clássico esconde as barras de título das janelas (os nomes "….exe" continuam no HTML, só não aparecem).
- **Regra das cores:** em cada bloco, a "lista de janelas" (os elementos de fundo próprio) redefine as variáveis de escrita. No Y2K as janelas são claras nas duas versões; no Aero dia tudo é claro com escrita escura; no Aero noite e no Clássico noite tudo é escuro com escrita clara, menos os avisos e etiquetas do COB que têm fundo claro escrito direto no estilo (lista "claros"). Bloco novo de fundo claro precisa entrar na lista de janelas do Y2K; os outros blocos repetem a mesma lista.
- **O que não muda com o tema:** o ícone do app instalado e a tela de abertura (continuam em ameixa e prata), as imagens das cartas, as amostras de cor das velas e as páginas impressas do Planner.
- Desenho próprio nos três temas: sem logotipo, papel de parede ou ícones de nenhum sistema.

## App do COB (Curso Online de Bruxaria)

Fica em `cob/` e é publicado em `https://covenstrixcob.netlify.app/cob/`. É um app separado do Grimório (PWA próprio, com service worker de escopo `/cob/`), sem login por enquanto: o progresso e as anotações ficam no aparelho (`localStorage`, chave `cob`). Quatro abas:

**Endereço `cob-aero/`:** era a cópia de teste do tema Frutiger Aero. O tema virou opção dentro dos apps, então a pasta guarda só uma página que marca o tema Aero no aparelho, desliga o service worker do teste e abre o COB. Pode ser apagada quando ninguém mais usar o link.

- **Hoje:** Lua do dia (fase, % iluminada e próxima fase), próximo sabá, "Continue seus estudos" (aula do Clube do Livro), correspondência do dia da semana e erva do dia.
- **Aulas · 📚 Clube do Livro:** cada livro estudado tem sua lista de aulas; cada aula tem página própria com número, título, data, autores, páginas da leitura, descrição, o vídeo do YouTube tocando dentro do app (player oficial de incorporação, 16:9, sem autoplay, com botão "Abrir no YouTube"), 📖 Material de leitura (abre o PDF da Estante, na página da leitura), ✍️ Para o seu grimório (perguntas, botão de copiar e anotações guardadas no aparelho), aviso da próxima aula e navegação entre aulas. Os dados ficam no Supabase (`cob_clube_livros` e `cob_clube_aulas`, seção 8 do `supabase/cob.sql`) e a admin cadastra e edita tudo pelo app, sem mexer no código: no livro, "+ Nova aula"; na aula, "Editar esta aula"; na aba Aulas, "+ Cadastrar outro livro". Situações: rascunho (só a admin vê), publicada, programada (aparece sozinha na data e hora escolhidas, horário de Brasília). Links aceitos: `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, `/live/` ou só o ID. Enquanto a seção 8 do SQL não for rodada, o app mostra a Aula 01 guardada em `cob/aulas.js`. Os módulos antigos de `cob/aulas.js` só aparecem se tiverem aula com vídeo.
- **💬 Dúvidas e comentários (embaixo do vídeo de cada aula do Clube):** membros publicam comentários (podendo marcar "É uma dúvida para a Raquel") e respondem uns aos outros; a resposta da admin aparece em destaque ("Professora") e marca a dúvida como respondida. O nome exibido é montado pelo banco (primeiro nome + inicial do sobrenome). Cada pessoa apaga os próprios comentários; a admin apaga qualquer um. Limite de 8 comentários a cada 10 minutos por pessoa (a admin não tem limite). A admin vê as dúvidas sem resposta na aba Aulas e nos cards das aulas. Tabela `cob_clube_comentarios`, seção 9 do `supabase/cob.sql`. Comentar ou carregar comentários não recarrega o vídeo.
- **Biblioteca:** ervas (com cuidados e toxicidade), cristais, fases da Lua e Roda do Ano (cada uma com três práticas sugeridas), ferramentas do altar (com o que usar no lugar), glossário em sanfona, dias da semana, elementos e cores. A busca procura em todas as seções ao mesmo tempo, sem acento. Conteúdo em `cob/biblioteca.js`.
- **Lua:** calendário do mês com as quatro fases principais e os sabás, hemisfério sul (padrão) ou norte.
- **Cadastro e entrada:** o app só abre com conta. "Criar conta" pede nome completo, CPF, e-mail, WhatsApp, data de nascimento e o aceite das Regras, Termos de uso e Política de privacidade (textos em `cob/termos.js`; as lacunas entre colchetes ficam em `DADOS` no topo do arquivo e, ao mudar qualquer texto, sobe-se `VERSAO`). Menores de 16 não entram; 16 e 17 anos preenchem também os dados e a declaração do responsável (Documento 4). O acesso é por link mágico no e-mail (sem senha), com o código de 6 dígitos como alternativa quando o app está instalado na tela inicial. O cadastro preenchido fica no aparelho até o link ser aberto e então vai para `cob_membros`; o banco valida CPF, idade e responsável e grava data, hora, IP e navegador do aceite. Cada abertura do app registra um acesso em `cob_acessos` (no máximo a cada 30 min; apagados depois de 7 meses). Cada toque em Ler (no máximo um a cada 30 min por livro) e em baixar fica em `cob_leituras` (quem, qual livro, data, IP e aparelho; título copiado na hora; apagados depois de 7 meses). A admin não precisa de cadastro e vê "Membros cadastrados" (busca, detalhes com as leituras e downloads de cada pessoa, aba "Leituras e downloads" por livro e planilhas CSV de membros e de leituras) no fim da aba Hoje e no painel da Estante. Enquanto o SQL não foi rodado, o app segue aberto como antes. No Supabase: Authentication → URL Configuration → Redirect URLs precisa ter `https://covenstrixcob.netlify.app/cob/**`, e os modelos de e-mail "Magic Link" e "Confirm signup" precisam ter o link (`{{ .ConfirmationURL }}`) e o código (`{{ .Token }}`).
- **Vídeo e apostilas das aulas:** dentro de cada aula, a admin vê um painel para enviar o vídeo gravado (MP4 ou MOV, até 500 MB, em partes e retomável) ou colar um link (YouTube não listado, Vimeo, Panda), e para enviar apostilas (PDF, Word, PowerPoint ou imagem, várias de uma vez). Ficam na tabela `cob_aula_midia` e no bucket privado `cob-aulas`; só membros cadastrados e a admin assistem e baixam, por links assinados de 6 horas. O vídeo enviado tem prioridade sobre o campo `video` de `cob/aulas.js`. Nas aulas do Clube do Livro, o mesmo envio de apostilas fica em "Só para a admin · apostilas extras desta aula", dentro do 📖 Material de leitura.
- **Planner 2027 (`#/planner`, atalho na tela Hoje e em Benefícios › Para imprimir):** o ano de 2027 no horário de Brasília, em três visões (ano, mês e dia), com as fases exatas da Lua e os sabás calculados pelo `lua.js`, feriados nacionais (os móveis saem da Páscoa; Carnaval e Corpus Christi como ponto facultativo) e as aulas do Clube do Livro já liberadas. Cada pessoa escreve as intenções do ano e de cada mês, uma resposta por fase da Lua e anotações por dia; tudo é salvo sozinho (espera ~0,8 s depois da última tecla) em `cob_planner`, uma linha por campo, visível só para a própria pessoa e só com o acesso liberado. Sem internet, ou antes de o SQL rodar, as anotações ficam no aparelho (`S.planner`, separadas por conta) e sobem depois. "Imprimir ou salvar em PDF" (`#/planner/imprimir`) monta um caderno A4 de 28 páginas (capa, ano, os oito sabás, calendário + página das Luas de cada mês), em branco ou com as anotações. Seção 12 do `supabase/cob.sql` (ou `supabase/planner.sql`). **Desde dezembro de 2026 o Planner tem sete abas** (`plAbas`): **Semana** (`#/planner/semana[/data]`, a tela de abertura durante 2027: sete dias com a fase, os eventos e as práticas para marcar), **Mês**, **Lunação** (`#/planner/lua[/n]`: as 13 lunações do ano, da Lua nova à véspera da seguinte; o que foi escrito na nova reaparece nas outras fases, o "fio da lunação"), **Roda do Ano** (`#/planner/roda[/sabá]`: página de cada sabá com três perguntas; nos dois equinócios e nos dois solstícios, também a revisão das metas), **Ano e metas** (três metas do ano, cada uma com o próximo passo), **Balanço** (`#/planner/balanco`: reúne metas, práticas, Luas novas, sabás, rituais registrados e leituras) e **Imprimir**. O mês ganhou metas marcáveis (podem ser ligadas a uma meta do ano), a leitura do mês (um livro da Estante; a sugestão é o próximo não lido da trilha em andamento), os livros abertos no mês neste aparelho e o quadro de práticas. O dia ganhou as práticas (`PL_PRAT`: meditação, oferenda, estudo, diário de sonhos, carta do dia e a prática da Lua sugerida) e o registro de ritual (quatro campos). O calendário marca também a Lua escura na véspera de cada Lua nova (Deipnon de Hekate, "para quem observa"), os quatro eclipses de 2027 (`PL_ECLIPSES`, do catálogo da NASA, presos à Lua nova ou cheia mais próxima) e os rituais do Coven cadastrados em Rituais da Roda. Agosto de 2027 tem duas Luas novas: a segunda tem resposta própria (`2027-08-nova-2`). Nada disso pediu SQL novo: tudo usa a mesma tabela, com chaves novas (`meta-2027-N[-passo]`, `2027-MM-metas`, `2027-MM-pr`, `2027-MM-livro`, `2027-MM-DD-ri|ru|rs|rd`, `saba-2027-<id>-N`, `rev-2027-<id>-a|t|p`, `retro-2027`); metas do mês e práticas são JSON dentro do texto. O caderno para imprimir continua com 28 páginas e ganhou as três metas na página do ano e o quadro de práticas em cada mês.
- **Rituais da Roda do Ano** (Biblioteca, pílula "Rituais da Roda"; cartão na tela Hoje; atalho na ficha do sabá): os rituais coletivos do Coven são trabalhos fechados, e o site publica tudo o que está neste repositório. Por isso **o conteúdo de um ritual nunca entra aqui**: ele fica no bucket privado `cob-livros`, em `rituais/indice.json` (`{rituais:[…]}`), que só abre para membro logado, e o app guarda a última cópia no aparelho (`cob-rituais`, apagada ao sair da conta). Campos de cada ritual: `id`, `saba`, `selo`, `titulo`, `epitetos`, `inicio` (ISO com fuso), `resumo`, `como`, `apostila{arquivo,texto}` (ou `apostilas[{titulo,arquivo,texto}]`, quando o ritual tem mais de uma; o campo antigo fica no índice para quem ainda está com a versão anterior do app em cache), `datas[{quando,oque}]`, `playlist{titulo,texto,url}`, `avisos[]`, `sigilo`, `duvidas`, `saudacao`; nos textos, `*assim*` vira negrito. A apostila é um livro comum da Estante com `categoria='rituais'` (categoria "Rituais da Roda do Ano"), ligado ao ritual pelo caminho do arquivo. O bucket só aceita PDF e imagem, então o índice é enviado com o rótulo `application/pdf`; o app lê o conteúdo como JSON. A contagem ("Em 16 dias") usa o calendário de Brasília; seis horas depois do início o ritual passa para "Já realizados". As datas marcadas como feitas ficam no aparelho (`S.rituais`).
- **Trilhas de leitura:** `cob/trilhas.js` traz quatro, **todas abertas** (desde 11/12/2026, a pedido da Raquel): nenhuma usa mais `requer`, e a segunda e a terceira mostram no cartão a ordem só como sugestão (`convite`). O bloqueio por `requer` continua no código do app, caso volte a ser usado. A quarta, "Wicca: do zero ao primeiro ritual" (oito leituras em três etapas), é **aberta**: não tem `requer` e usa `convite` para o texto do cartão ("Aberta: comece quando quiser"). Fica por último na lista para não tomar o lugar da trilha inicial no atalho da tela Hoje. As outras três: A terceira, "Hekate: a tocha, a chave e a encruzilhada" (oito leituras em Fundamentos, Aprofundamento e Prática), tem `requer:['bruxaria-natural','deuses-gregos']`: `requer` aceita um id ou uma lista, e a trilha só abre com todas as exigidas concluídas; a tela fechada mostra o que falta em cada uma e leva à próxima a fazer. Ficaram fora dela, de propósito, dois títulos da Estante que têm Hécate no nome mas não tratam da Deusa ("O Grimório de Hécate", uma fanfic de Percy Jackson, e "Os 3 Caminhos de Hécate", crônicas espíritas) e o Circle for Hekate, já lido na segunda. As duas primeiras: "Bruxaria natural com ervas, Lua e velas" é a inicial. "Deuses gregos: do mito à devoção" (nove leituras em três etapas, cada uma com uma prática) tem `requer:'bruxaria-natural'`: para os membros fica com cadeado, mostra só a prévia das etapas e dos títulos e diz o que falta, e só abre quando todos os livros e práticas da inicial estão marcados; a admin vê sempre, com um aviso. O atalho do Hoje mostra a trilha do momento (a primeira aberta e não concluída). Os livros são ligados aos da Estante pelo título (`achar`, `fora`, `prefere`), então basta subir os PDFs pela aba Estante com o título do arquivo. As notas de cada livro e as práticas são texto do COB.
- **Biblioteca · ervas:** `cob/biblioteca.js` traz 134 plantas (eram 22), cada uma com nome científico, elemento, planeta, três temas, como usar e um cuidado. O campo `grupo` separa em ervas e temperos, flores, árvores, resinas e incensos, frutos e grãos e venenosas; a tela filtra por grupo (`#/biblioteca/ervas/<grupo>`). As correspondências foram conferidas na *Enciclopédia de Ervas Mágicas* (Scott Cunningham), em *Bruxa Natural* (Arin Murphy-Hiscock) e em *Entering Hekate's Garden* (Cyndi Brannen), que estão na Estante e aparecem como fontes no fim da lista; a redação e os cuidados são do COB, e onde a fonte não dá planeta nem elemento a ficha fica sem eles. As 39 plantas do livro de Cyndi Brannen levam o campo `hekate` (epíteto|sentido), mostrado na ficha com o crédito à autora, e formam o filtro "Jardim de Hekate". Boldo, alfavaca e comigo-ninguém-pode entraram a pedido da Raquel, pela tradição popular brasileira (não estão nos três livros). `toxica:true` (comigo-ninguém-pode) mantém o "Como usar", mas põe o aviso em vermelho no alto. As onze `venenosa:true` são fichas de estudo: aviso em vermelho no alto, nenhuma instrução de uso e a marca "Venenosa · só para estudo" na lista. `tools/cob-ervas.py` regrava o trecho `ervas:[…]`; ao mudar, suba o `?v=` do `biblioteca.js` e o `CACHE` do `cob/sw.js`.
- **Estante:** livros em PDF com capa, só para membros cadastrados (e a admin). Fica no Supabase do Grimório: tabela `cob_livros` e bucket **privado** `cob-livros`, ambos liberados por `e_membro()` ou `e_admin()`. Capas e downloads usam links assinados de 6 horas, pedidos de uma vez ao abrir a estante (`assinar()`); o leitor lê o PDF pelo endpoint autenticado do Storage com a sessão de quem está logado (SQL em `supabase/cob.sql`; configuração em `cob/config.js`). Para enviar ou remover livros, a Raquel toca em "Sou a administradora" no fim da aba, recebe um código por e-mail e entra; só funciona para e-mails da tabela `admins` (`insert into public.admins (email) values ('…')`). O formulário de admin tem duas abas: **Vários de uma vez** (seleciona vários PDFs; o título vem do nome do arquivo e pode ser corrigido na lista; autoria e link de compra valem para o lote; a capa é a 1ª página de cada PDF, desenhada no aparelho com o pdf.js; os envios são em sequência e, se algum falhar, um novo toque envia só os que faltaram) e **Um livro, com capa própria**. Cada livro pode ter um **link de compra** do físico (coluna `link_compra`), que aparece como "Comprar o livro físico"; no modo admin, cada cartão tem Editar (título, autoria, descrição, link) e Remover. O limite por PDF é `limiteMB` em `cob/config.js` (500 MB, plano Pro) e precisa bater com o `file_size_limit` do bucket e com o limite geral em Storage → Settings. PDFs acima de 6 MB sobem pelo upload retomável do Supabase (TUS, blocos de 6 MB): o progresso aparece em porcentagem e, se a conexão cair, o envio continua de onde parou. A capa de um PDF grande é desenhada lendo só os pedaços necessários do arquivo, sem carregar tudo na memória. No topo da aba ficam a **busca** (título, autoria e descrição, sem diferenciar acentos) e as **categorias** em pílulas com a contagem de cada uma (Tarot, Oráculos, Astrologia, Hoodoo e vodu, Umbanda e afro, Grimórios, Cristais, Ervas, História, Feitiços e velas, Espiritualidade, Ocultismo e Jung, Bruxaria, Outros; a lista fica em `CATS` no `cob/index.html`). A categoria vem da coluna `categoria` quando a admin escolhe uma (no envio ou em Editar); vazia, o app deduz pelo título com as palavras-chave de `CATS`. Para a admin, o formulário de envio aparece no topo, antes dos livros. Cada livro tem **Ler** (abre dentro do app) e a seta de baixar (`?download=`, para o navegador salvar o arquivo). O leitor usa o pdf.js da Mozilla, hospedado no próprio site (`cob/vendor/pdfjs-4.10.38`) e carregado só quando um livro é aberto; ele baixa o PDF por partes (requisições Range), então um livro grande abre baixando só as páginas vistas: as páginas são desenhadas em canvas conforme entram na tela (e descartadas quando saem, para não estourar a memória do celular), com zoom em seis níveis e a última página lida guardada por livro em `S.leitura`. Sem internet o leitor não funciona; o aviso manda baixar o PDF.

A tela Hoje combina a fase da Lua com o dia da semana numa sugestão de prática. Trocar de seção na biblioteca, de mês ou de dia no calendário usa `location.replace`, para o botão Voltar do celular não ter que desfazer cada toque; o Voltar das fichas leva à seção de origem.

`cob/lua.js` calcula as fases da Lua e os equinócios e solstícios com os algoritmos de Jean Meeus (conferidos ao minuto com datas publicadas). No hemisfério sul a Roda do Ano gira ao contrário: Samhain em 30 de abril, Yule no solstício de junho, Beltane em 31 de outubro, Litha no solstício de dezembro. Ao mudar `lua.js`, `biblioteca.js` ou `aulas.js`, suba o `?v=` no `cob/index.html` e o `CACHE` em `cob/sw.js`.

## Layout no computador

A partir de 1024 px de largura, o app deixa de ser uma coluna de celular: a barra de abas vira um menu lateral fixo à esquerda e o conteúdo ocupa o resto da tela (até 1200 px). O Início fica em duas colunas (carta do dia, metas e progresso à esquerda; Jornada, conquistas e backup à direita), a biblioteca e a lista de tiragens viram grade, a ficha da carta deixa a imagem e o resumo fixos à esquerda com a leitura à direita, e a prática da tiragem põe o tabuleiro à esquerda e a escrita e a Ofélia à direita. Flashcards, quiz, Comunidade e perfil ficam numa coluna de leitura de 820 px. As regras estão no fim do CSS do `index.html` (`@media (min-width:1024px)`), e a tela atual vai em `main[data-screen]`. No celular nada muda: os blocos novos (`.hgrid`, `.fgrid`, `.prgrid`) empilham na mesma ordem de antes.

## Consumo de banda (créditos da Netlify)

A Netlify cobra por bytes servidos, então o app é montado para baixar o mínimo:

- `index.html`, `config.js` e o manifest são "rede primeiro" com revalidação: o navegador pergunta se mudou e recebe 304 sem corpo quando não mudou.
- `cards.js`, `tiragens.js`, `diario.js`, `auth.js` e `comunidade.js` são pedidos pelo `index.html` com `?v=N` e servidos com cache de um ano. **Quando mudar um deles, suba o `?v=` nas cinco tags do `index.html` e o `CACHE` do `sw.js` para o mesmo número.** Sem isso a aluna continua com a cópia antiga.
- As cartas são WebP (metade do tamanho dos JPEG) e entram no cache do aparelho só quando são vistas; o service worker não pré-baixa as 78 na instalação. Os JPEG ficam no repositório para o e-mail do lembrete e para a imagem de compartilhamento da página de vendas.
- Acompanhe em Netlify > Usage (Bandwidth). Cada versão nova publicada custa uma revalidação por aparelho, não um download inteiro.

## Como atualizar

1. Edite os arquivos (`index.html`, `cards.js` com as fichas, `tiragens.js` com as tiragens, imagens em `img/`).
2. Faça o deploy na Netlify (arraste a pasta ou conecte este repositório ao site da Netlify para o deploy ser automático a cada `git push`).
3. Pronto. No celular, basta abrir o app: ele busca a versão nova sozinho e recarrega. Não precisa remover e adicionar à tela de novo.

Não é necessário trocar o número `CACHE` em `sw.js` a cada atualização. Troque só se quiser forçar a limpeza completa do cache antigo.

## Como funciona

- `sw.js`: `index.html`, `cards.js`, `tiragens.js` e o manifest são buscados sempre da rede (cache só como reserva offline). Imagens e ícones ficam em cache permanente.
- `index.html`: quando um service worker novo assume, a página recarrega uma vez; ao voltar para o app, ele verifica se há atualização.
- `_headers`: impede a Netlify e o navegador de guardarem em cache os arquivos que mudam.

## Ritual diário, conquistas e modo escuro

- **Carta do dia**: no Início, uma carta sorteada pela data (a mesma para todas as alunas), com uma pergunta de reflexão. Dá para responder uma pergunta de quiz sobre ela ou escrever uma reflexão (vira post na Comunidade com tema Reflexão, ou anotação na ficha para quem não está logada).
- **Hoje**: quatro metas (carta do dia, flashcards, uma carta nova, um quiz) e a sequência de dias de estudo. Qualquer atividade conta o dia.
- **Conquistas**: marcos pessoais (naipes completos, baralho completo, quiz sem erro, dias seguidos, cartas dominadas, primeira tiragem, primeiro post…). Ficam no Início e no próprio perfil, sincronizam com a nuvem e só a própria aluna vê. Ao ganhar uma, aparece um aviso com confete e uma vibração curta.
- **Modo escuro**: segue a preferência do aparelho, sem botão.
- Nos históricos de quiz e flashcards, "Cartas que mais erro" tem um botão que abre uma sessão de flashcards só com elas.

## Cartas irmãs e flashcards por área

- Na ficha de cada carta, a seção **Cartas irmãs** mostra o mesmo número nos outros naipes (menores) ou as cartas de mesma raiz numerológica entre os Maiores (Mago, Roda e Sol; Sacerdotisa, Força e Julgamento…; o Louco conversa com o Mundo e o Mago). Tocar abre a tela **Lado a lado**: imagem, palavras-chave, polaridade, luz, sombra, significado geral e invertida das duas, com atalho para trocar a segunda carta.
- Nos **Flashcards**, o seletor **Área** (Geral, Amor, Financeiro, Espiritualidade, Invertida) troca o texto do verso pelo da área escolhida. O agendamento da repetição espaçada continua um por carta; o histórico registra a área de cada sessão.

## Lembrete diário por e-mail

A aluna liga e desliga em **Editar perfil** ("Lembrete diário por e-mail"). Todo dia às 8h de Brasília, a função agendada `netlify/functions/lembrete-diario.mjs` envia pela Brevo um e-mail curto com a carta do dia (a mesma que o app mostra), a pergunta de reflexão, quantas cartas esperam revisão nos flashcards e a sequência de dias. O rodapé tem o link "Parar de receber", assinado, que chama `lembrete-sair.mjs` e desliga o lembrete no perfil.

Para ligar:
1. Rode `supabase/lembretes.sql` no SQL Editor (coluna `perfis.lembrete` e função `lembretes_pendentes`, que só a chave de serviço pode chamar). Enquanto não rodar, o interruptor aparece no app, mas o perfil salva sem ele e avisa que o lembrete ainda não está disponível.
2. Na Netlify, as variáveis `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `BREVO_API_KEY` já existem por causa do webhook. Opcional: `LEMBRETE_SECRET` (um texto longo qualquer) para assinar o link de descadastro; sem ele, a chave de serviço é usada para isso.
3. O horário fica em `config.schedule` dentro da função (`0 11 * * *`, em UTC). O arquivo `netlify.toml` inclui `cards.js` e `diario.js` no pacote da função, e `diario.js` é o único lugar onde ficam as perguntas e o sorteio da carta do dia, usado pelo app e pelo e-mail.

## Grimório Lenormand

Fica em `lenormand/` e é publicado em `https://covenstrixcob.netlify.app/lenormand/`. É um terceiro app do mesmo endereço (PWA próprio, service worker de escopo `/lenormand/`), com o **mesmo login** do COB e do Grimório Arcano (sessão em `cob-sessao`, acesso conferido por `e_assinante()`); quem não tem o acesso do Coven vê "Falta a assinatura" com o botão do checkout. O COB tem um atalho para ele no Hoje e na Biblioteca, ao lado do atalho do Grimório Arcano.

- **Conteúdo:** `lenormand/cartas.js` traz as 36 fichas (palavras, essência, amor, trabalho, dinheiro, pessoa, tempo, conselho, atenção, três combinações, a casa da carta na Mesa Real e a imagem). A redação é **própria**; não reproduz nem parafraseia nenhum livro. Leitura oracular tradicional, sem promessa de resultado e sem orientação de saúde.
- **Escola seguida:** a pedido da Raquel, o app segue a escola europeia como ensinada por Odete Lopes Mazza (*O Livro Completo do Baralho Petit Lenormand*, Alfabeto). Do livro o app adota as **atribuições**, sempre com palavras do app e com o crédito à autora na tela: a polaridade (9 positivas, 9 negativas, 18 neutras, campo `tipo`), o ritmo das cartas na contagem do tempo (`ritmo`: veloz, lenta, parada), o tempo de cada carta (`tempo`), os outros nomes das cartas (`outros`: Ramo de Flores, Vassoura e Chicote, Corujas, Cegonhas, Parque, Envelope; a busca acha por eles) e as cartas-tema (Coração e Anel, Âncora, Peixes). O guia "O tempo nas cartas" (aba Estudar, rota `tempo`) resume a contagem. O livro continua sendo a leitura indicada; o link (`../cob/#/livro/biblia+lenormand/lenormand`) abre-o direto no leitor do COB, achando-o na Estante pelo título (rota `livro/` do COB), e o botão de voltar do leitor devolve ao Grimório Lenormand. Ficaram de fora, de propósito: os textos e exemplos do livro, os "Códigos Lopes Mazza", os temas de saúde e morte e o método para identificar magia. `tools/lenormand-alinhar.py` regrava esses campos no `cartas.js`.
- **Tiragens:** `lenormand/tiragens.js` traz dez: a carta do dia, a energia do dia, o método das três cartas, "Devo confiar?", a linha de cinco, o quadrado de nove, o Método dos Três ampliado (relacionamento; trabalho ou dinheiro), o Método da Vovó e a Mesa Real de 36. As de Odete Lopes Mazza levam o campo `autoria`, mostrado na lista e no guia, com a nota de que o passo a passo completo está no livro. `grupos` e `linhas` descrevem tiragens lidas em grupos; `temas` define a carta-tema que entra no monte antes do sorteio (Método da Vovó).
- **Telas:** Hoje (carta do dia, metas, dias seguidos), Cartas (busca, filtro e ficha com anotações), Estudar (flashcards com repetição espaçada, quiz de dez perguntas e treino de combinações: a primeira carta dá o assunto, a segunda diz como ele vem), Tiragens (guia de cada uma e prática com sorteio, espiada na carta e registro da leitura) e Jornada (seis capítulos que agrupam as 36 cartas por assunto).
- **Imagens:** desde 17/12/2026 as cartas são as do **Destiny.exe**, o baralho Lenormand criado pela Raquel (arte dela, enviada na conversa; uso exclusivo do app). Ficam em `lenormand/img/destiny/NN.webp` (640 px, ficha, flashcards e ampliação) e `lenormand/img/destiny/p/NN.webp` (300 px, grades e tiragens), ligadas pelo campo `img` de cada ficha; `verso.webp` é o verso, usado na carta virada das tiragens. A primeira frase de `simbolo` descreve a imagem deste baralho. As 36 cartas têm arte (Os Lírios e O Sol chegaram por último, no mesmo dia); uma ficha sem `img` aparece em face tipográfica. O Homem e a Mulher têm duas versões, e as quatro estão no app (pedido da Raquel): a ficha 28 e a 29 levam `img` (moreno, morena) e `img2` (`28-loiro.webp`, `29-loira.webp`), com os nomes em `versoes`. A grade de cartas mostra as duas (38 imagens para 36 fichas); na ficha, a pessoa escolhe a versão dela, que fica em `S.versao` (segue a conta) e é a que aparece em tiragens, flashcards, quiz e ampliação (`imgDe`). A carta 7 passou a se chamar **A Cobra**, como está na arte ("A Serpente" ficou em `outros`). O crédito aparece nas telas Cartas e Conta. As imagens do Jogo da Esperança (1799), usadas antes, saíram do repositório (seguem no histórico do git). Ao trocar de baralho, use uma pasta nova em `img/` (as imagens ficam em cache longo). `cartas.js?v=8`, cache `lenormand-v16`. **Proteção da arte (pedido da Raquel, contra pirataria):** (1) no app, as imagens das cartas não respondem ao toque (`pointer-events:none`), não abrem o menu de segurar o dedo ou do botão direito, não podem ser arrastadas nem selecionadas e somem na impressão; (2) o service worker recusa abrir o endereço de uma imagem direto no navegador; (3) no servidor, `netlify/edge-functions/protege-cartas.js` só entrega `lenormand/img/destiny/*` a pedidos do próprio app (`Sec-Fetch-Dest`/`Sec-Fetch-Site`, com `Referer` para navegadores antigos) e responde 403 ao endereço aberto direto e a outros sites. O repositório guarda só as versões reduzidas (640 px e 300 px), não os originais. Captura de tela não pode ser impedida por um app web. O Old Style Lenormand que a Raquel usa nas leituras não entrou no app por ser um baralho publicado, com direitos da editora.
- **Progresso:** fica no aparelho (`localStorage`, chave `gl`) e, depois de rodar `supabase/lenormand.sql` (seção 15 do `cob.sql`), também na tabela `progresso_lenormand`, uma linha por pessoa, protegida por RLS. Sem a tabela o app funciona igual, só não sincroniza entre aparelhos.
- **Ao mudar** `cartas.js`, `tiragens.js` ou `auth.js`: suba o `?v=` no `lenormand/index.html` e o `CACHE` no `lenormand/sw.js`.

## Ofélia, a coruja do Grimório (chat de dúvidas)

Dentro de uma prática de tiragem (depois do box "Minha interpretação") e na ficha de cada carta, a aluna tem a caixa **Perguntar à Ofélia**. Ofélia é uma coruja-da-igreja (suindara) que "mora na torre do Grimório": o personagem está no prompt do sistema e no ícone em SVG da caixa; ela fala pouco, com humor seco, e nunca se apresenta como vidente. A função `netlify/functions/ofelia.mjs` recebe só os ids da tiragem (ou da carta), a pergunta registrada, a síntese e a interpretação da aluna, monta o contexto com as fichas oficiais de `cards.js` e `tiragens.js` e chama a API da Anthropic (modelo `claude-opus-5-5`, resposta em streaming). O prompt do sistema carrega as regras da marca: perspectiva junguiana e não divinatória, nunca sim ou não sobre fatos (gravidez, volta de alguém, dinheiro), nunca ler quem não está na mesa, nunca prometer resultado, resposta curta que termina com uma pergunta de reflexão ou uma reformulação. Tudo o que a aluna escreve entra como texto dela, nunca como instrução.

A conversa fica salva com a prática (`chat` em cada item de `readings`) ou com a carta (`chatCarta`), sincroniza com o resto do progresso e aparece de novo ao reabrir. Só aparece logada. Erros viram avisos curtos (sem sessão, limite do dia, serviço fora).

Para ligar:
1. Crie uma conta em console.anthropic.com, gere uma chave de API e defina um limite de gasto mensal lá.
2. Na Netlify, em Site configuration → Environment variables, crie `ANTHROPIC_API_KEY` com essa chave. Nunca a cole no app nem em conversas. Opcionais: `OFELIA_LIMITE_DIA` (perguntas por pessoa por dia; padrão 5) e `OFELIA_MODELO`.
3. Rode `supabase/ofelia.sql` no SQL Editor: cria `ofelia_uso` (mensagens e tokens por aluna e por dia, só a chave de serviço escreve) e `ofelia_registrar`. O arquivo termina com a consulta que mostra o gasto por dia.
4. O `package.json` da raiz declara `@anthropic-ai/sdk`; a Netlify instala na build. O site continua estático, sem comando de build.

Custo de referência (Opus 5.5): cerca de US$ 0,012 por mensagem, com o prompt do sistema em cache. Cem alunas com dez mensagens por mês ficam em torno de US$ 12. Se a chave não estiver configurada, a função responde 503 e o app mostra "A Ofélia ainda não foi ligada neste app".

## Jornada

No Início, a lista de módulos virou a **Jornada**: sete capítulos em trilha (três setenários dos Arcanos Maiores: Formar o eu, Encontrar a sombra, Individuação; e as quatro casas de naipe). Um capítulo fecha quando todas as cartas dele estão estudadas e o quiz do capítulo tem 70% ou mais. O capítulo atual aparece em destaque com os botões Estudar (abre Cartas na primeira carta pendente) e Quiz do capítulo (setenários: todas as cartas do capítulo; naipes: o quiz clássico do naipe). Nada trava: qualquer capítulo pode ser aberto. Concluir os setenários e a Jornada inteira dá conquistas.

## Tiragens como diário e desafio da semana

- Na prática de uma tiragem há dois campos: **Minha pergunta** (antes de sortear) e **O padrão em uma frase** (depois). Os dois ficam gravados na prática salva e aparecem na lista "Minhas práticas". Editar a frase depois de salvar atualiza a prática.
- Abaixo da síntese, a caixa **Minha interpretação** (texto livre, até 3.000 caracteres) fica gravada na prática e pode ser editada depois de salva. Na tela Tiragens, **Minhas práticas** lista todas as práticas salvas, de qualquer tiragem, com contadores (total, neste mês, com escrita); tocar reabre a prática com as cartas e os textos. Ficam guardadas as 100 mais recentes, sincronizadas na nuvem.
- Logada, o botão **Compartilhar na roda** abre a tela Escrever com o tema Tiragem e o texto já montado (tiragem, pergunta, cartas por posição, síntese e interpretação). Se já havia um rascunho, o texto é anexado ao fim.
- **Desafio da semana**: a Raquel escreve um post começando com "Desafio da semana:" (a primeira linha vira o título) e fixa nos três pontos do post. Ele aparece no Início de todas as assinantes, com a contagem de respostas e o botão Participar, que abre os comentários desse post. Um post fixado que não comece com "Desafio" aparece como "Aviso fixado". Só o post fixado mais recente é mostrado.

## Quiz: quatro modos

- **Clássico**: 10 perguntas sorteadas das fichas, sem o nome da carta na pergunta.
- **Relâmpago**: 60 segundos; a próxima pergunta vem sozinha e o quiz não acaba antes do relógio.
- **Só as que errei**: monta o quiz com as cartas mais erradas no quiz e nos flashcards.
- **Luz ou sombra?**: a carta é nomeada e a aluna diz de que lado dela vem a frase.
- **Dificuldade** (Clássico e Relâmpago): no nível Difícil, as opções erradas são do mesmo naipe ou do mesmo número da carta certa.
- O feedback de erro mostra também as palavras-chave da carta escolhida, para a diferença ficar clara. O histórico guarda o modo de cada quiz; "melhor nota" conta só o Clássico.

## Login, perfil e acesso só para assinantes

**Benefícios do Coven (aba Benefícios, atalho na tela Hoje):** tempo de casa contado de `cob_membros.assinante_desde` (o dia em que a admin liberou a pessoa; editável em Membros), selos de 1, 3, 6 e 12 meses, materiais em `cob_beneficios` (kit de boas-vindas, material do mês, para imprimir, acesso antecipado, presentes de fidelidade que só abrem com N meses), arquivos no bucket privado `cob-beneficios` (cada arquivo só abre para quem pode ver o material), código de indicação por membro (campo opcional no cadastro; a admin vê quem indicou quem e marca o mês grátis entregue). A admin adiciona, edita e apaga materiais pela própria aba. Seção 11 do `supabase/cob.sql` (ou `supabase/beneficios.sql`).

**Trilhas de leitura (`#/trilha/<id>`, atalho na tela Hoje e no topo da Estante):** caminhos pelos livros da Estante, em etapas, cada uma fechada por uma prática. Ficam em `cob/trilhas.js` (`window.TRILHAS`): a primeira é "Bruxaria natural com ervas, Lua e velas", a trilha inicial do Coven, com oito livros em três etapas (Fundamentos, Aprofundamento, Prática). Cada livro da trilha é ligado ao da Estante pelo título, sem depender do id (`achar`: trechos que precisam aparecer no título, sem acento; `fora`: trechos que não podem; entre parecidos, vale o de tamanho mais próximo). "Ler" abre o leitor do app e o voltar retorna para a trilha. "Marcar como lido" e "Marcar a prática como feita" ficam no aparelho (`S.trilhas`, no `localStorage`), como o progresso das aulas; a etapa só fica concluída com os livros lidos e a prática feita. Livro não encontrado na Estante aparece sem o botão Ler ("chega em breve"), e a admin vê um aviso para conferir o título. Ao mudar `trilhas.js`, suba o `?v=` no `cob/index.html` e o `CACHE` no `cob/sw.js`.

**Grimório só dentro do Coven (desde 30/11/2026):** o Grimório deixou de ser vendido sozinho. O webhook da Kiwify que atendia o Grimório passou a ser o do produto Coven Strix (mesmo token, `KIWIFY_TOKEN`), então avisos do checkout antigo do Grimório não chegam mais ao app. Por isso `/vendas` e `/vendas/*` redirecionam (302, em `netlify.toml`) para a página do Coven, `https://covenstrix.netlify.app/`. A página continua em `vendas/`; para reativar, apague os dois blocos `[[redirects]]` e crie na Kiwify um webhook para o Grimório.

**Assinatura do Coven pela Kiwify (desde 29/11/2026):** o checkout do produto Coven Strix (`https://pay.kiwify.com.br/gBIjxOd`, em `checkoutCoven` no `cob/config.js`) libera e pausa o cadastro do COB sozinho, pelo e-mail da compra. A function `kiwify-webhook` reconhece o aviso do Coven pelo id do produto (`KIWIFY_COVEN_PRODUCT_ID`, opcional), pelo código do checkout (`KIWIFY_COVEN_CHECKOUT`, padrão `gBIjxOd`) ou pelo nome "Coven Strix", e chama `coven_aplicar_assinatura` (seção 14 do `supabase/cob.sql`, ou `supabase/coven-kiwify.sql`), que grava em `coven_assinantes` e ajusta `cob_membros.acesso` só quando a situação muda: passou a valer (compra, volta depois de cancelar) libera; deixou de valer (cancelamento, reembolso, chargeback) pausa, nunca uma admin; renovação e atraso não mexem. Assim a pausa ou a cortesia feita à mão pela admin não é desfeita pela renovação seguinte. Os avisos do Grimório continuam indo para `assinantes`, como antes. O webhook do Coven pode ser o mesmo do Grimório na Kiwify (mesmo token) ou um separado (`KIWIFY_TOKEN_COVEN`). **Cadastro novo** só entra liberado se o e-mail tiver assinatura ativa ou atrasada em `coven_assinantes` (ou for de uma admin); sem isso fica aguardando e vê "Falta a assinatura", com o botão "Assinar o Coven" e "Já assinei, conferir de novo". Quem já teve acesso e foi pausado vê "Acesso pausado", com "Renovar a assinatura". A admin continua liberando e pausando à mão em Membros (Pix, cortesia, indicação), onde cada pessoa mostra a situação da assinatura na Kiwify. Quem compra recebe o e-mail de boas-vindas do Coven pelo Brevo (remetente "Coven Strix", assinado "Sacerdotisa Strix"), com o endereço do app em `COB_URL` (padrão `APP_URL` + `/cob/`). Testes: `coven_aplicar_assinatura` e o gatilho no Postgres local; o webhook com avisos simulados; a tela e o painel no navegador.

**Acesso pela mensalidade do Coven (desde 23/11/2026):** cada cadastro do COB tem o acesso liberado ou pausado (`cob_membros.acesso`, seção 10 do `supabase/cob.sql` e `supabase/acesso-coven.sql`). Ao rodar a seção 10 pela primeira vez, todos os cadastros existentes ficam pausados (menos as admins); cadastros novos entram liberados. A admin libera e pausa cada pessoa no COB, em Membros. Pausado vê "Acesso pausado" no COB e "Acesso não liberado" no Grimório; os dados continuam guardados. Antes disso: **Desde novembro de 2026 o Grimório é gratuito para quem tem cadastro no COB.** O acesso é conferido pela função `e_assinante()` do banco (`supabase/grimorio-gratis.sql`): cadastro completo no COB (`cob_membros`) **ou** assinatura ativa na Kiwify. A mesma função protege a comunidade e define quem recebe o lembrete diário. O login é um só para os dois apps (mesmo endereço, sessão guardada na chave `cob-sessao`): quem entra no COB abre o Grimório já logada(o), e vice-versa. Quem entra sem cadastro vê "Falta o seu cadastro" com o botão para `/cob/`. O COB tem um atalho para o Grimório no Hoje e na Biblioteca. O texto abaixo descreve a montagem original, com assinatura.

O app tem login por código enviado ao e-mail, perfil com foto e progresso salvo na nuvem. O acesso pode ser liberado só para quem tem assinatura ativa na Kiwify.

**Situação atual:** ligado em `modo: 'assinantes'` (`config.js`), com Supabase em São Paulo, e-mail pelo Brevo (`nao-responda@raquellopestarot.com.br`) e webhook da Kiwify ativo. Para voltar ao app sem login, mude `modo` para `'desligado'`. Com `'assinantes'` ligado, os links de teste `?modo=` não afrouxam a conferência de assinatura.

### Arquivos

- `config.js`: modo de acesso, endereço e chave pública do Supabase, link de compra da Kiwify.
- `auth.js`: login, conferência da assinatura, sincronização do progresso e perfil.
- `vendor/supabase-2.117.2.js`: biblioteca oficial do Supabase, servida pelo próprio site para o app abrir sem internet.
- `supabase/schema.sql`: tabelas, regras de segurança e pasta de fotos.
- `netlify/functions/kiwify-webhook.mjs`: recebe os avisos da Kiwify e atualiza quem é assinante.

### 1. Supabase

1. Crie uma conta em supabase.com e um projeto novo (região São Paulo).
2. Em **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication → Sign In / Providers → Email**, deixe o e-mail ligado e o **Email OTP Length** em 6.
4. Em **Authentication → Emails → Templates**, edite os modelos **Magic Link** e **Confirm signup** para mostrar o código. Exemplo de corpo:

   ```html
   <h2>Seu código do Grimório Arcano</h2>
   <p>Digite este código no app:</p>
   <p style="font-size:28px;letter-spacing:6px"><b>{{ .Token }}</b></p>
   <p>Ele vale por alguns minutos. Se não foi você, ignore este e-mail.</p>
   ```

5. **Obrigatório para as alunas receberem o código:** em **Authentication → Emails → SMTP Settings**, configure um serviço de envio próprio (Brevo e Resend têm plano gratuito). O envio padrão do Supabase só entrega para os membros da sua equipe no Supabase e com limite baixo por hora, serve apenas para o seu teste.
6. Em **Project Settings → API**, copie o **Project URL** e a chave **anon public**. Elas vão no `config.js` (são públicas por natureza). A chave **service_role** é secreta e vai só na Netlify.
7. Para se liberar, rode no SQL Editor (com o seu e-mail):

   ```sql
   insert into public.assinantes (email, status, nome) values ('seu-email@exemplo.com', 'ativa', 'Raquel')
     on conflict (email) do update set status = 'ativa';
   ```

### 2. Netlify

Em **Site configuration → Environment variables**, crie:

| Variável | Valor |
| --- | --- |
| `SUPABASE_URL` | o Project URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | a chave service_role do Supabase |
| `KIWIFY_TOKEN` | o token mostrado pela Kiwify ao criar o webhook |
| `KIWIFY_PRODUCT_ID` | opcional: id do produto Grimório, para ignorar vendas de outros produtos |
| `BREVO_API_KEY` | opcional: chave de API do Brevo (SMTP & API → Chaves de API). Com ela, quem compra recebe o e-mail de boas-vindas com o link do app |
| `EMAIL_RESPOSTA` | opcional: e-mail que recebe as respostas das alunas ao e-mail de boas-vindas |

Depois de criar as variáveis, faça um novo deploy (Deploys → Trigger deploy).

### 3. Kiwify

1. Em **Apps → Webhooks**, crie um webhook para o produto Grimório Arcano.
2. URL: `https://SEU-SITE.netlify.app/.netlify/functions/kiwify-webhook`
3. Eventos: compra aprovada, compra reembolsada, chargeback, assinatura cancelada, assinatura atrasada, assinatura renovada.
4. Copie o token gerado para a variável `KIWIFY_TOKEN` da Netlify.

Cada aviso recebido fica registrado na tabela `kiwify_eventos` do Supabase, com o resultado. É ali que se confere se a Kiwify está chegando.

### 4. Assinantes que já existem

A Kiwify só avisa vendas novas. Para liberar quem já assina: exporte da Kiwify a lista de assinaturas ativas em CSV, monte uma planilha com as colunas `email` e `status` (valor `ativa`), salve como CSV e importe em **Table Editor → assinantes → Insert → Import data from CSV**.

### 5. Ligar

Para testar sem afetar as alunas, abra o app com `?modo=login` no fim do endereço (por exemplo `https://SEU-SITE.netlify.app/?modo=login`). O modo de teste vale só naquele aparelho e continua ligado até você abrir o app com `?modo=desligado`. Também existe `?modo=assinantes`, para testar o bloqueio de quem não assina.


1. No `config.js`, preencha `supabaseUrl`, `supabaseAnonKey` e `linkAssinatura`, e mude `modo` para `'login'`. Teste com o seu e-mail: entrar, editar o perfil, estudar uma carta, abrir em outro aparelho.
2. Quando tudo estiver certo, mude `modo` para `'assinantes'`.

Status que liberam o acesso: `ativa` e `atrasada` (atraso de pagamento ainda não bloqueia). `cancelada`, `reembolsada` e `chargeback` bloqueiam. Sem internet, o app continua liberado por `diasOffline` dias depois da última conferência.

Ao sair da conta, o progresso continua na nuvem e é apagado do aparelho. Se outra pessoa entrar no mesmo aparelho, os dados não se misturam.

## Comunidade

Mural único com temas (Estudo de carta, Tiragem, Dúvida, Reflexão) para as assinantes, com comentários, curtidas e fotos. A aba **Comunidade** só aparece para quem está logada.

### Ligar

1. No Supabase, em **SQL Editor**, cole e rode `supabase/comunidade.sql` (depois do `schema.sql`). Até rodar, a aba mostra "A comunidade ainda está sendo preparada".
2. Torne-se administradora, trocando pelo seu e-mail:

   ```sql
   insert into public.admins (email) values ('seu-email@exemplo.com') on conflict do nothing;
   ```

3. Saia e entre de novo no app para o poder de administradora valer.

### Moderação

- Administradora vê o menu de três pontos em todo post: **Fixar no topo** (vira "Aviso"), **Apagar post** e **Bloquear esta aluna de postar**. Em comentários de qualquer pessoa aparece **Apagar**.
- Cada aluna apaga só os próprios posts e comentários.
- Aluna bloqueada continua lendo, mas não posta nem comenta. Para desbloquear, apague a linha dela em **Table Editor → bloqueadas**.
- As regras exibidas em "Combinados da roda" ficam em `index.html` (função `comunidadeView`).

### Perfil

A foto no canto superior de cada tela abre o próprio perfil, no estilo Instagram: foto, nome, bio, contadores de posts e curtidas recebidas, botão Editar perfil e os posts da pessoa (lista ou só os com foto, em grade). Tocar no nome ou na foto de quem postou ou comentou abre o perfil dela. O selo "Administradora" depende da função `admin_uids` do banco; se ela não existir, o app segue sem o selo. Para criar, rode no SQL Editor o bloco 10 de `supabase/comunidade.sql`.

Arquivos: `comunidade.js` (leitura e escrita), telas em `index.html`, banco em `supabase/comunidade.sql` (tabelas `posts`, `comentarios`, `curtidas`, `admins`, `bloqueadas`, bucket `comunidade`).

## Página de vendas do Planner Bruxa Natural 2027 (`planner-vendas/`)

- **No ar em** https://plannerbruxanatural2027.netlify.app (site Netlify `plannerbruxanatural2027`, id `c628a6a5-d406-4667-a4c7-2f3131ca0d86`, publicação manual da pasta `planner-vendas/` mais um `_headers` com cache de 7 dias para `/img/*`). Este repositório só guarda o código; `/planner-vendas` na plataforma redireciona para lá. Os sites `plannerbruxanatural` e `planner-rosa-2027` são os aplicativos do planner, não a página de vendas.
- **Origem:** arquivo "Página de vendas Planner 2027" enviado pela Raquel em 19/12/2026 (7 MB, com tudo embutido). A versão daqui tem 63 KB mais a imagem da capa em `img/` (`hero.webp`, `hero-640.webp`, `og.jpg`).
- **O que mudou em relação ao original:** saiu a seção "Anúncios prontos 3:4" (as cinco artes e os textos para o Gerenciador de Anúncios, que eram material de trabalho e não de venda); a oferta virou uma pilha com valor por item (planner R$ 97 + bônus R$ 27, R$ 27 e R$ 19 = R$ 170, por R$ 47); a garantia ganhou nome ("Garantia da Semana de Verdade"); o item opcional do checkout (+R$ 19,90) desceu para depois da oferta; entraram a seção "3 passos", um botão de compra depois da prévia e quatro perguntas novas no FAQ; no celular, as abas das 7 telas viraram uma fileira que desliza, com botões anterior/próxima, a barra de compra some na oferta e enquanto a pessoa escreve na prévia, e a roda não alarga mais a página.
- **Link de compra:** fica em uma linha só, `var CHECKOUT = "";`, no começo do script. Com o link da Kiwify ali, os seis botões `cta-checkout` passam a abrir o checkout e levam junto os `utm_*` da visita. **Enquanto estiver vazio, os botões só rolam até a oferta.**
- **Números e prazos que vieram do original e precisam continuar verdadeiros:** preço cheio de R$ 97, lote de fundadoras a R$ 47 até 31/12/2026 (a contagem regressiva some sozinha depois do prazo, mas os textos de preço precisam ser atualizados à mão), valores dos bônus e "R$ 67 a R$ 127 nos concorrentes". A página não tem depoimentos (é lançamento); quando houver, entram antes da oferta. Carrega o Pixel da Meta 2279176922944295 (o mesmo das outras páginas), com `PageView` e, no clique de um botão que já aponte para a Kiwify, `InitiateCheckout` de R$ 47; a compra concluída só é contada se o Pixel for cadastrado no produto dentro da Kiwify.

## Aplicativo Planner Bruxa Natural 2027 (`planner-app/`)

- **No ar em** https://plannerbruxanatural.netlify.app (site Netlify `plannerbruxanatural`, id `7073c863-96e5-485c-8229-ec598ba79152`, publicação manual da pasta `planner-app/`). É o produto vendido pela página de `planner-vendas/`. Este repositório guarda o código; `/planner-app` na plataforma redireciona para lá. O "Meu Planner" (`planner-rosa-2027`) é outro app, pessoal da Raquel.
- **De onde veio:** até 20/12/2026 o site era um protótipo clicável (data parada em 4/01/2027, nada era salvo, os botões "Salvar" só mostravam um aviso). A versão daqui é a reescrita pedida pela Raquel ("auditoria e melhorias de utilidade e de layout"), mantendo o desenho e as 7 telas. A versão antiga continua no histórico de publicações da Netlify.
- **Arquivos:** `index.html` (tudo em um arquivo: estilos, as 7 telas e o script, com `cob/lua.js` embutido para as fases da lua e os sabás), `sw.js` (funciona sem internet depois da primeira visita; cache `planner-bn-v2`, suba o número ao mudar imagens ou ícones), `manifest.webmanifest` e ícones (instala na tela inicial), `img/lua-rosa.webp` e `img/lua-verde.webp` (a arte da tela Hoje em cada tema).
- **Dados:** ficam só no aparelho, em `localStorage["pbn2027"]` (um objeto com `cfg`, `dias`, `semanas`, `lunas`, `sabas`, `metas`, `posts`, `ideias`, `links`, `grim`, `favs`, `tiragens`). Salva sozinho enquanto a pessoa escreve. Em Ajustes há **Baixar cópia** e **Abrir uma cópia** (arquivo `.json`) para trocar de aparelho, **Carregar exemplo** (preenche só o que estiver vazio; serve para demonstração) e **Apagar tudo**. `completar()` conserta arquivos antigos ou incompletos.
- **O que cada tela faz:** Hoje (data real, com setas para outros dias; intenção, três prioridades editáveis, check rápido, rotina editável com o bloco "agora", prática do dia escolhida pela fase da lua, pendências de ontem); Semana (os 7 dias com lua e prioridades feitas, tema e foco de cada dia da semana editáveis, revisão de domingo por semana com histórico; a "única coisa" aparece na tela Hoje da semana seguinte); Metas (texto, próximo passo e progresso editáveis, metas novas, média, pergunta do dia com respostas anteriores); Conteúdo & Vendas (agendar, avançar status e apagar posts; ideias que viram post; links de afiliada reais por tema, com Abrir e Copiar; só aceita endereços http/https); Lua & Ciclo (qualquer mês, fases e horários exatos, registros por dia, dia do ciclo, média e previsão do próximo início, intenção e revisão por lunação); Roda do Ano (hemisfério sul ou norte, contagem real para o próximo sabá, equinócios e solstícios no momento astronômico, celebrações registradas por ano); Grimório (as 8 fichas do planner, anotações próprias com editar e apagar, busca, filtros, favoritos e registro de tiragens com data e fase da lua).
- **Temas:** "Verde natural" (padrão, a pedido da Raquel em 20/12/2026; é o tema original do planner) e "Rosa e preto" (opção em Ajustes), cada um com dia e noite conforme o aparelho. A escolha fica em `cfg.tema`, e só vale o rosa para quem escolheu (`cfg.temaEscolhido`). O ícone do app é verde com a lua dourada. **A página de vendas ainda descreve o planner como "preto e rosa"**: precisa ser ajustada para dizer que são dois temas.
- **Demonstração:** `?hoje=AAAA-MM-DD` abre o planner como se fosse outra data (ex.: `?hoje=2027-01-04`), para gravar vídeo ou tirar prints.
- **Não tem:** login nem trava de acesso (quem tiver o link usa), sincronização entre aparelhos e lembretes. Os textos das práticas do dia e das perguntas de planejamento foram escritos para o app; práticas com ervas trazem aviso de uso externo.
