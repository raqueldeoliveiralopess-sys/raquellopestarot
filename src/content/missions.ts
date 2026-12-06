import type { DbtSkill, Level, LiveLetter, MissionTemplate, Pillar, Virtue } from '../domain/schemas';

// Biblioteca autoral de missões. Os textos são próprios deste app; nenhuma ficha protegida foi transcrita.
// IDs são estáveis: nunca renomear um id já publicado (os registros apontam para ele).

type Row = [
  id: string,
  title: string,
  description: string,
  firstStep: string,
  minutes: number,
  live: LiveLetter,
  virtue: Virtue,
  dbt: DbtSkill,
  pillars: Pillar[],
  energy: Level[],
  extra: Partial<Pick<MissionTemplate, 'place' | 'company' | 'interest' | 'demand' | 'question' | 'source' | 'tags'>> & {
    minimal: string;
    rest?: string;
  },
];

const ALL: Level[] = ['baixa', 'media', 'alta'];
const MID: Level[] = ['media', 'alta'];
const REST = 'Descansar agora e deixar esta missão para outro dia.';

const rows: Row[] = [
  // ───────── L — Localizar: experimentar e notar ─────────
  ['l-musica-2min', 'Uma música só sua', 'Ouça uma música escolhida por você, sem precisar compartilhar com ninguém.', 'Escolha a primeira música que vier à cabeça.', 2, 'L', 'temperanca', 'mindfulness', ['prazer', 'descoberta'], ALL,
    { interest: 'música', minimal: 'Ouvir só o primeiro minuto.', question: 'Foi agradável?' }],
  ['l-duas-paginas', 'Duas páginas', 'Leia duas páginas de qualquer coisa e note se dá vontade de continuar.', 'Pegue o livro ou texto mais próximo.', 5, 'L', 'prudencia', 'experiencias-positivas', ['descoberta', 'prazer'], ALL,
    { interest: 'literatura/estudos', minimal: 'Ler um único parágrafo.', question: 'Deu vontade de continuar?' }],
  ['l-roupa-confortavel', 'Roupa pelo gosto de hoje', 'Escolha uma roupa confortável pelo seu gosto de hoje, sem julgar a aparência.', 'Abra o armário e pegue a peça que parecer mais gostosa de vestir.', 5, 'L', 'justica', 'experiencias-positivas', ['descoberta', 'autoestima'], ALL,
    { interest: 'estética/maquiagem/moda', place: 'casa', minimal: 'Escolher só uma peça: meia, blusa ou acessório.', tags: ['aparencia'] }],
  ['l-natureza-3min', 'Três minutos de natureza', 'Observe algo da natureza por três minutos, de um local seguro.', 'Vá até uma janela, quintal ou planta.', 3, 'L', 'fortaleza', 'mindfulness', ['prazer', 'descoberta'], ALL,
    { interest: 'natureza', minimal: 'Olhar o céu por um minuto.', question: 'O que você notou?' }],
  ['l-cena-filme', 'Uma cena', 'Reveja uma cena curta de um filme ou série, só porque sim.', 'Lembre de uma cena e procure por ela.', 5, 'L', 'temperanca', 'experiencias-positivas', ['prazer', 'descoberta'], ALL,
    { interest: 'cinema', minimal: 'Ver só o trailer ou uma imagem do filme.', question: 'Foi agradável?' }],
  ['l-rabisco', 'Rabisco sem plateia', 'Rabisque num papel por alguns minutos, sem mostrar a ninguém e sem precisar ficar bom.', 'Pegue qualquer papel e caneta.', 5, 'L', 'fortaleza', 'experiencias-positivas', ['descoberta', 'prazer', 'autoestima'], ALL,
    { interest: 'arte', minimal: 'Fazer três traços e parar.', question: 'Como foi fazer sem mostrar?' }],
  ['l-danca-uma-musica', 'Mexer o corpo por uma música', 'Mova-se do jeito que quiser durante uma música, sem coreografia.', 'Coloque uma música com ritmo.', 4, 'L', 'temperanca', 'experiencias-positivas', ['prazer', 'descoberta'], MID,
    { interest: 'dança', place: 'casa', minimal: 'Mexer só os ombros ou os pés, sentada.', tags: ['movimento'], question: 'Foi agradável?' }],
  ['l-bebida-quente', 'Uma bebida com atenção', 'Prepare ou pegue uma bebida e tome os primeiros goles prestando atenção no sabor.', 'Escolha a bebida.', 5, 'L', 'temperanca', 'mindfulness', ['prazer'], ALL,
    { minimal: 'Um copo de água, bebido devagar.', source: 'original' }],
  ['l-cheiro-bom', 'Um cheiro bom', 'Encontre um cheiro agradável em casa: sabonete, café, tempero, creme.', 'Pense no cheiro mais gostoso que há por perto.', 2, 'L', 'temperanca', 'autoconforto', ['prazer'], ALL,
    { place: 'casa', minimal: 'Sentir o cheiro do que estiver mais à mão.', source: 'original' }],
  ['l-playlist-3', 'Três músicas na fila', 'Separe três músicas que combinam com o seu gosto de hoje.', 'Abra seu aplicativo de música.', 10, 'L', 'prudencia', 'experiencias-positivas', ['descoberta', 'identidade'], MID,
    { interest: 'música', minimal: 'Separar uma só.' }],
  ['l-maquiagem-por-gosto', 'Um detalhe por gosto', 'Use um detalhe estético de que você gosta — um batom, um esmalte, um penteado — sem depender de alguém ver.', 'Escolha o detalhe.', 10, 'L', 'justica', 'experiencias-positivas', ['descoberta', 'autoestima', 'prazer'], MID,
    { interest: 'estética/maquiagem/moda', place: 'casa', minimal: 'Só separar o item e olhar para ele.', tags: ['aparencia'], question: 'Você faria de novo só para você?' }],
  ['l-caminhada-curta', 'Dez minutos lá fora', 'Dê uma volta curta e note uma coisa que chame sua atenção.', 'Calce um sapato confortável.', 10, 'L', 'fortaleza', 'experiencias-positivas', ['descoberta', 'prazer'], MID,
    { interest: 'natureza', place: 'fora', minimal: 'Ficar dois minutos na porta ou na janela.', tags: ['fora', 'movimento'] }],
  ['l-estudo-curiosidade', 'Curiosidade de dez minutos', 'Leia ou assista algo sobre um assunto que desperta sua curiosidade, sem meta e sem anotar.', 'Escolha o assunto.', 10, 'L', 'temperanca', 'experiencias-positivas', ['descoberta'], MID,
    { interest: 'literatura/estudos', minimal: 'Ler só o primeiro parágrafo.', question: 'Deu vontade de continuar outro dia?' }],
  ['l-arrumar-cantinho', 'Um cantinho do seu jeito', 'Arrume um espaço pequeno — uma prateleira, a mesa de cabeceira — do jeito que agrada a você.', 'Escolha o espaço.', 10, 'L', 'justica', 'competencia', ['descoberta', 'identidade'], MID,
    { place: 'casa', minimal: 'Mudar um único objeto de lugar.', source: 'original' }],

  // ───────── I — Identificar: notar o que se repete ─────────
  ['i-revisitar-agradavel', 'De novo, para ver', 'Repita uma atividade que foi agradável antes e veja se o efeito se repete.', 'Lembre de algo que você marcou como agradável.', 10, 'I', 'prudencia', 'experiencias-positivas', ['descoberta', 'identidade'], MID,
    { minimal: 'Fazer a versão de dois minutos.', question: 'O efeito se repetiu?' }],
  ['i-escolha-e-valor', 'Uma escolha, um valor', 'Pegue uma escolha concreta de hoje e ligue a um valor que você escolheu.', 'Pense em algo que você escolheu hoje, por menor que seja.', 5, 'I', 'justica', 'mente-sabia', ['identidade', 'autonomia-emocional'], MID,
    { demand: 'leve', minimal: 'Só nomear a escolha, sem ligar a nada.', question: 'Que valor aparece nessa escolha?' }],
  ['i-tres-ocasioes', 'O que voltou', 'Olhe seus registros e veja se alguma coisa apareceu mais de uma vez.', 'Abra o Diário.', 5, 'I', 'prudencia', 'mindfulness', ['identidade', 'descoberta'], MID,
    { minimal: 'Lembrar de uma única coisa boa desta semana.' }],
  ['i-mesmo-em-outro-contexto', 'A mesma coisa, outro contexto', 'Repita algo de que gostou em outro horário ou lugar. O gosto pode mudar — e tudo bem.', 'Escolha a atividade e o novo contexto.', 10, 'I', 'temperanca', 'experiencias-positivas', ['descoberta', 'identidade'], MID,
    { minimal: 'Só imaginar onde e quando seria.', question: 'Foi parecido ou diferente?' }],
  ['i-gosto-sem-rotulo', 'Gosto sem rótulo', 'Registre algo de que gostou como um fato de hoje — “hoje gostei de…” — sem transformar em definição sobre você.', 'Complete: “Hoje gostei de…”.', 2, 'I', 'prudencia', 'mindfulness', ['identidade', 'autoestima'], ALL,
    { minimal: 'Pensar a frase, sem escrever.' }],
  ['i-continua-importante', 'O que continua', 'Escolha um item do seu mapa e veja se ele ainda faz sentido hoje. Você pode mudar de ideia.', 'Abra Minha identidade.', 5, 'I', 'prudencia', 'mente-sabia', ['identidade'], MID,
    { demand: 'leve', minimal: 'Só ler um item, sem decidir nada.' }],
  ['i-pequena-evidencia', 'Uma evidência pequena', 'Anote uma coisa que você fez por vontade própria.', 'Pense em algo que ninguém pediu.', 3, 'I', 'justica', 'mindfulness', ['identidade', 'autoestima'], ALL,
    { minimal: 'Lembrar, sem anotar.' }],
  ['i-interesse-como-hobby', 'Só um hobby', 'Faça um pouco de algo que te interessa e deixe ser só isso: um passatempo, sem plano maior.', 'Escolha o interesse.', 10, 'I', 'temperanca', 'experiencias-positivas', ['descoberta', 'identidade', 'tolerancia'], MID,
    { minimal: 'Cinco minutos e parar no meio, de propósito.' }],
  ['i-o-que-combina', 'Combina comigo hoje', 'Entre duas opções simples — dois cafés, duas músicas, dois caminhos — escolha a que combina com você hoje.', 'Encontre as duas opções.', 2, 'I', 'prudencia', 'mente-sabia', ['descoberta', 'autonomia-emocional'], ALL,
    { minimal: 'Escolher sem pensar muito.' }],
  ['i-admirar-sem-imitar', 'Admirar sem imitar', 'Note algo que admira em alguém e deixe ser dela. Depois, note uma coisa que já é sua.', 'Pense em alguém que você admira.', 5, 'I', 'justica', 'mindfulness', ['identidade', 'autoestima'], MID,
    { demand: 'leve', minimal: 'Só notar a coisa que já é sua.' }],

  // ───────── V — Validar: reconhecer por dentro ─────────
  ['v-preferencia-so-minha', 'Preferência só minha', 'Reconheça uma preferência sua mesmo que ninguém compartilhe dela.', 'Complete: “Eu gosto de…, e isso basta.”', 2, 'V', 'justica', 'autovalidacao', ['autoestima', 'identidade'], ALL,
    { minimal: 'Pensar a frase uma vez.', source: 'original' }],
  ['v-dizer-preferencia', 'Dizer uma preferência pequena', 'Se quiser, diga uma preferência pequena a alguém seguro: um sabor, um filme, um horário.', 'Escolha a preferência e a pessoa.', 5, 'V', 'fortaleza', 'fast', ['autoestima', 'limites'], MID,
    { company: 'acompanhada', minimal: 'Dizer em voz alta só para você.', tags: ['social'] }],
  ['v-descanso-sem-premio', 'Descanso sem prêmio', 'Descanse sem transformar o descanso em prêmio por ter feito algo.', 'Escolha onde descansar.', 10, 'V', 'temperanca', 'autovalidacao', ['autoestima', 'prazer'], ALL,
    { minimal: 'Fechar os olhos por um minuto.', tags: ['descanso'] }],
  ['v-sinto-x', 'Sinto, reconheço, escolho', '“Sinto isso. Posso reconhecer sem me julgar. Posso escolher o próximo passo.”', 'Leia a frase devagar.', 2, 'V', 'justica', 'autovalidacao', ['autonomia-emocional', 'autoestima'], ALL,
    { minimal: 'Ler só a primeira parte.', source: 'original' }],
  ['v-fez-sentido', 'Fez sentido para mim', 'Lembre de algo que você fez hoje e que fez sentido para você, com ou sem aprovação de alguém.', 'Volte ao começo do dia.', 3, 'V', 'justica', 'autovalidacao', ['autoestima', 'identidade'], ALL,
    { minimal: 'Uma coisa, por menor que seja.' }],
  ['v-pausa-legitima', 'Pausa legítima', 'Faça uma pausa de cinco minutos sem se justificar para ninguém — nem para você.', 'Pare o que estiver fazendo.', 5, 'V', 'temperanca', 'autovalidacao', ['autoestima', 'limites'], ALL,
    { minimal: 'Três respirações longas.', tags: ['descanso'] }],
  ['v-necessidade-basica', 'Uma necessidade básica', 'Atenda uma necessidade simples do corpo: água, comida, banheiro, agasalho.', 'Note o que o corpo está pedindo.', 3, 'V', 'justica', 'autoconforto', ['autoestima', 'autonomia-emocional'], ALL,
    { minimal: 'Um gole de água.', tags: ['descanso'], source: 'original' }],
  ['v-fazer-sem-mostrar', 'Fazer sem mostrar', 'Faça algo de que gosta e não mostre a ninguém — nem foto, nem mensagem.', 'Escolha a atividade.', 10, 'V', 'temperanca', 'experiencias-positivas', ['autoestima', 'prazer', 'autonomia-afetiva'], MID,
    { minimal: 'Dois minutos da atividade.', question: 'Como foi guardar só para você?' }],
  ['v-apoio-respeitoso', 'Apoio de quem respeita', 'Se quiser, conte algo de que gosta a uma pessoa que costuma te respeitar.', 'Pense em quem te ouve sem diminuir.', 5, 'V', 'justica', 'give', ['autoestima', 'autonomia-afetiva'], MID,
    { company: 'acompanhada', minimal: 'Só lembrar quem são essas pessoas.', tags: ['social'] }],
  ['v-imperfeito-e-meu', 'Imperfeito e meu', 'Deixe uma coisa pequena imperfeita de propósito e note que ela continua sendo sua.', 'Escolha algo sem importância.', 2, 'V', 'fortaleza', 'aceitacao', ['autoestima', 'tolerancia'], ALL,
    { minimal: 'Só notar algo imperfeito que já existe por perto.' }],
  ['v-deitar-sem-culpa', 'Deitar um pouco', 'Deite por alguns minutos. Descansar também é uma escolha.', 'Vá até um lugar confortável.', 5, 'V', 'prudencia', 'autovalidacao', ['autoestima'], ['baixa', 'media'],
    { place: 'casa', minimal: 'Sentar e apoiar as costas.', tags: ['descanso'] }],

  // ───────── E — Antecipar: preparar o caminho ─────────
  ['e-plano-cansada', 'Plano para o cansaço', 'Deixe combinado com você: “se eu estiver cansada, faço a versão de 2 minutos ou descanso”.', 'Leia a frase e veja se serve.', 2, 'E', 'prudencia', 'cope-ahead', ['tolerancia', 'autonomia-emocional'], ALL,
    { minimal: 'Só ler.', source: 'original' }],
  ['e-celular-de-lado', 'Celular de lado por 2 minutos', 'Antes de agir por impulso, deixe o celular de lado por dois minutos.', 'Coloque o celular com a tela para baixo.', 2, 'E', 'fortaleza', 'stop', ['tolerancia', 'autonomia-afetiva'], ALL,
    { minimal: 'Trinta segundos.', source: 'original' }],
  ['e-limite-simples', 'Um limite simples', 'Escolha um limite simples e comunique-o com clareza, sem punição e sem estratégia.', 'Escolha o limite. Ex.: “hoje não consigo”.', 5, 'E', 'justica', 'fast', ['limites', 'autonomia-afetiva'], MID,
    { company: 'acompanhada', demand: 'leve', minimal: 'Escrever o limite só para você.', tags: ['social'], source: 'original' }],
  ['e-adiar-compra', 'Compra para depois', 'Adie uma compra não essencial até reavaliar com calma.', 'Anote o item e feche a loja ou o aplicativo.', 2, 'E', 'temperanca', 'stop', ['tolerancia', 'identidade'], ALL,
    { minimal: 'Só fechar a aba.' }],
  ['e-obstaculo-provavel', 'O obstáculo mais provável', 'Pense no que mais costuma atrapalhar um momento seu e escolha uma resposta simples.', 'Abra Ferramentas › Plano para obstáculos.', 5, 'E', 'prudencia', 'cope-ahead', ['tolerancia', 'limites'], MID,
    { demand: 'leve', minimal: 'Só nomear o obstáculo.', source: 'original' }],
  ['e-tempo-proprio', 'Tempo próprio', 'Reserve dez minutos para algo seu, independentemente de mensagens.', 'Escolha o horário e silencie as notificações.', 10, 'E', 'fortaleza', 'fast', ['autonomia-afetiva', 'limites'], MID,
    { minimal: 'Dois minutos com as notificações silenciadas.' }],
  ['e-responder-quando-pronta', 'Responder quando estiver pronta', 'Responda uma mensagem quando estiver disponível e tranquila — nem antes, nem calculando o tempo.', 'Note se você está disponível agora.', 2, 'E', 'justica', 'fast', ['autonomia-afetiva', 'limites', 'tolerancia'], ALL,
    { minimal: 'Só notar: estou pronta agora ou não?', tags: ['social'] }],
  ['e-nao-sem-explicar', 'Um “não” curto', 'Diga não a um pedido pequeno, de forma gentil e sem longa explicação.', 'Escolha o pedido.', 5, 'E', 'fortaleza', 'fast', ['limites', 'autoestima'], MID,
    { company: 'acompanhada', demand: 'leve', minimal: 'Ensaiar a frase sozinha.', tags: ['social'], source: 'original' }],
  ['e-kit-conforto', 'Kit de conforto', 'Separe dois ou três itens que acalmam os sentidos, para ter por perto num dia difícil.', 'Pense em um item para cada sentido.', 10, 'E', 'prudencia', 'autoconforto', ['tolerancia', 'autonomia-emocional'], MID,
    { place: 'casa', minimal: 'Escolher um único item.', source: 'original' }],
  ['e-esperar-emocao-baixar', 'Decidir depois', 'Se houver uma decisão relevante e a emoção estiver intensa, combine com você decidir amanhã.', 'Anote a decisão num papel.', 2, 'E', 'prudencia', 'mente-sabia', ['tolerancia', 'autonomia-emocional'], ALL,
    { minimal: 'Só dizer: “posso decidir depois”.' }],
  ['e-sem-desculpa-por-sentir', 'Sem desculpa por sentir', 'Hoje, note um momento em que você pediria desculpas por sentir algo — e não peça.', 'Leia: “não preciso me desculpar por sentir”.', 2, 'E', 'justica', 'fast', ['limites', 'autoestima', 'autonomia-afetiva'], ALL,
    { minimal: 'Só ler a frase.', source: 'original' }],
  ['e-preparar-noite', 'Preparar a noite', 'Deixe uma coisa pronta para descansar melhor: luz mais baixa, tela longe, água por perto.', 'Escolha uma das três.', 5, 'E', 'temperanca', 'cope-ahead', ['autonomia-emocional', 'prazer'], ALL,
    { place: 'casa', minimal: 'Só baixar o brilho da tela.', tags: ['descanso'] }],
  ['e-fatos-antes-de-agir', 'Fato ou interpretação', 'Diante de algo que incomodou, separe em uma linha: o que aconteceu e o que eu concluí.', 'Abra Ferramentas › Verificar os fatos.', 5, 'E', 'prudencia', 'verificar-fatos', ['autonomia-emocional', 'tolerancia'], MID,
    { demand: 'leve', minimal: 'Só a primeira linha: o que aconteceu.', source: 'original' }],
  ['e-vida-propria', 'Uma coisa da minha vida', 'Faça uma coisa pequena que é só da sua vida — sua planta, seu livro, seu estudo — antes de olhar as mensagens.', 'Escolha a coisa.', 5, 'E', 'temperanca', 'experiencias-positivas', ['autonomia-afetiva', 'identidade'], ALL,
    { minimal: 'Um minuto dela.' }],
  ['e-pedir-ajuda', 'Pedir uma ajuda pequena', 'Se fizer sentido, peça uma ajuda pequena e concreta a alguém de confiança.', 'Escolha o pedido e a pessoa.', 5, 'E', 'fortaleza', 'give', ['autonomia-emocional', 'limites'], MID,
    { company: 'acompanhada', minimal: 'Só escrever o pedido, sem enviar.', tags: ['social'] }],
  ['e-retomar-sem-compensar', 'Retomar sem compensar', 'Retome algo que ficou parado fazendo só o pedaço de hoje, sem compensar os dias anteriores.', 'Escolha o pedaço.', 5, 'E', 'fortaleza', 'competencia', ['tolerancia', 'identidade'], MID,
    { minimal: 'Só abrir ou separar o material.', source: 'original' }],
  // ───────── Práticas diretas do treinamento de habilidades (acrescentadas na auditoria com os manuais) ─────────
  ['l-observar-sons', 'Um minuto de sons', 'Por um minuto, só note os sons do ambiente, sem dar nome e sem avaliar.', 'Pare onde está e escute o som mais distante.', 2, 'L', 'temperanca', 'mindfulness', ['descoberta', 'autonomia-emocional'], ALL,
    { minimal: 'Notar três sons e seguir o dia.', source: 'original' }],
  ['l-participar-inteira', 'Por inteiro', 'Escolha uma atividade que já ia fazer e entre nela por inteiro, sem se assistir de fora.', 'Escolha a atividade: louça, banho, música, brincadeira.', 5, 'L', 'fortaleza', 'mindfulness', ['prazer', 'identidade'], ALL,
    { minimal: 'Um minuto só dessa atividade.', source: 'original', question: 'Como foi estar por inteiro?' }],
  ['l-respiracao-compassada', 'Soltar o ar devagar', 'Respire pela barriga soltando o ar por mais tempo do que puxa, por dois minutos.', 'Conte 4 para dentro e 6 para fora.', 2, 'L', 'temperanca', 'tip', ['tolerancia', 'autonomia-emocional'], ALL,
    { minimal: 'Três respirações assim.', source: 'original' }],
  ['l-meio-sorriso', 'Meio sorriso', 'Relaxe o rosto, deixe os cantos da boca subirem um pouquinho e abra as mãos por três respirações.', 'Solte a testa e o queixo.', 2, 'L', 'temperanca', 'aceitacao', ['tolerancia', 'autonomia-emocional'], ALL,
    { minimal: 'Só abrir as mãos.', source: 'original' }],
  ['i-descrever-sem-adjetivo', 'Legenda sem adjetivo', 'Descreva um momento do dia como legenda de foto: o que aconteceu, sem “bom” nem “ruim”.', 'Escolha o momento.', 5, 'I', 'prudencia', 'mindfulness', ['identidade', 'autonomia-emocional'], MID,
    { demand: 'leve', minimal: 'Uma frase só.', source: 'original' }],
  ['i-um-cuidado-corpo', 'Um cuidado com o corpo', 'Escolha um cuidado simples para hoje: uma refeição em horário razoável, água, uma caminhada curta ou deitar mais cedo.', 'Escolha um dos quatro.', 5, 'I', 'temperanca', 'saber', ['autonomia-emocional', 'autoestima'], ALL,
    { minimal: 'Beber um copo de água.', source: 'original' }],
  ['v-as-duas-coisas', 'As duas coisas', 'Escreva uma frase sobre o seu dia juntando dois lados com “e”, em vez de “mas”.', 'Comece por: “Hoje eu… e também…”.', 5, 'V', 'justica', 'dialetica', ['identidade', 'autoestima'], MID,
    { demand: 'leve', minimal: 'Só pensar na frase.', source: 'original' }],
  ['v-coisa-um-pouco-dificil', 'Um pouco difícil, mas possível', 'Faça uma coisa pequena que dê sensação de capacidade: uma tarefa adiada, um trecho de estudo, um canto organizado.', 'Escolha a coisa e corte pela metade.', 10, 'V', 'fortaleza', 'competencia', ['autoestima', 'identidade'], MID,
    { minimal: 'Só o primeiro passo dela.', source: 'original' }],
  ['v-ouvir-ate-o-fim', 'Ouvir até o fim', 'Em uma conversa de hoje, ouça até o fim e diga com as suas palavras o que entendeu.', 'Escolha a conversa.', 5, 'V', 'justica', 'give', ['limites', 'autonomia-afetiva'], MID,
    { company: 'acompanhada', minimal: 'Só ouvir sem interromper uma vez.', tags: ['social'], source: 'original' }],
  ['e-pedido-por-escrito', 'Um pedido preparado', 'Escreva um pedido pequeno em três linhas: o fato, como você se sente e o que quer. Enviar é opcional.', 'Abra Ferramentas › DEAR MAN.', 10, 'E', 'justica', 'dear-man', ['limites', 'autoestima'], MID,
    { demand: 'leve', minimal: 'Escrever só a linha do pedido.', source: 'original' }],
  ['e-pros-contras-calma', 'Prós e contras num dia calmo', 'Com calma, liste o que você ganha e o que perde ao agir num impulso que costuma aparecer.', 'Abra Ferramentas › Prós e contras.', 10, 'E', 'prudencia', 'pros-contras', ['tolerancia', 'autonomia-emocional'], MID,
    { demand: 'leve', minimal: 'Um pró e um contra.', source: 'original' }],
  ['e-contrario-leve', 'Um pouco ao contrário', 'Se uma emoção leve pedir algo que não ajuda — adiar, se esconder, responder atravessado —, faça um pouco do contrário.', 'Note o que a emoção está pedindo.', 5, 'E', 'fortaleza', 'acao-oposta', ['autonomia-emocional', 'tolerancia'], MID,
    { demand: 'leve', minimal: 'Só notar o impulso e esperar um minuto.', source: 'original' }],
];

export const MISSIONS: MissionTemplate[] = rows.map(
  ([id, title, description, firstStep, minutes, live, virtue, dbt, pillars, energy, x]) => ({
    id,
    title,
    description,
    firstStep,
    minutes,
    live,
    virtue,
    dbt,
    pillars,
    energy,
    place: x.place ?? 'qualquer',
    company: x.company ?? 'sozinha',
    interest: x.interest,
    demand: x.demand ?? 'nenhuma',
    minimal: x.minimal,
    rest: x.rest ?? REST,
    question: x.question,
    source: x.source ?? 'adaptacao',
    tags: x.tags ?? [],
  }),
);

export const MISSION_BY_ID = new Map(MISSIONS.map((m) => [m.id, m]));

/** Missão adequada a pouca energia: curta, sem exigência emocional e marcada para energia baixa. */
export function isLowEnergyMission(m: MissionTemplate): boolean {
  return m.energy.includes('baixa') && m.minutes <= 5 && m.demand === 'nenhuma';
}

export const LIVE_LABEL: Record<LiveLetter, { short: string; long: string }> = {
  L: { short: 'Localizar', long: 'experimentar algo e notar o efeito, mesmo discreto' },
  I: { short: 'Identificar', long: 'notar o que se repete nas suas experiências' },
  V: { short: 'Validar', long: 'reconhecer por dentro o que é seu' },
  E: { short: 'Antecipar', long: 'preparar-se para um obstáculo provável' },
};

export const VIRTUE_LABEL: Record<Virtue, { name: string; verb: string; text: string }> = {
  prudencia: { name: 'Prudência', verb: 'escolher', text: 'Verificar fatos, ponderar consequências, decidir no momento adequado.' },
  justica: { name: 'Justiça', verb: 'respeitar', text: 'Respeitar a própria dignidade e a dos outros: limites, responsabilidade, reparação sem humilhação.' },
  fortaleza: { name: 'Fortaleza', verb: 'sustentar', text: 'Agir com coragem diante do desconforto — inclusive pedir ajuda ou descansar quando necessário.' },
  temperanca: { name: 'Temperança', verb: 'moderar', text: 'Usar recursos e prazeres com equilíbrio, sem confundir autocontrole com repressão, privação ou vergonha.' },
};

export const DBT_LABEL: Record<DbtSkill, string> = {
  mindfulness: 'Mindfulness (observar, descrever, participar)',
  'experiencias-positivas': 'Acumular experiências positivas',
  competencia: 'Construir competência',
  'verificar-fatos': 'Verificar os fatos',
  stop: 'STOP',
  autoconforto: 'Autoconforto',
  aceitacao: 'Aceitação da realidade',
  fast: 'FAST',
  give: 'GIVE',
  'mente-sabia': 'Mente Sábia',
  'cope-ahead': 'Antecipar-se (Cope Ahead)',
  autovalidacao: 'Autovalidação',
  'acao-oposta': 'Ação oposta',
  saber: 'Cuidar do corpo (SABER)',
  'dear-man': 'DEAR MAN',
  tip: 'TIP (acalmar pelo corpo)',
  'pros-contras': 'Prós e contras',
  dialetica: 'Dialética (caminho do meio)',
};

export const PILLAR_LABEL: Record<Pillar, string> = {
  'autonomia-emocional': 'Autonomia emocional',
  autoestima: 'Autoestima menos dependente de aprovação',
  descoberta: 'Descoberta de preferências',
  prazer: 'Prazer cotidiano',
  limites: 'Limites e autorrespeito',
  tolerancia: 'Tolerância à frustração e impulsos',
  identidade: 'Identidade consistente',
  'autonomia-afetiva': 'Autonomia afetiva',
};

export const SUGGESTED_VALUES = ['Liberdade', 'Independência financeira', 'Segurança', 'Criatividade', 'Autenticidade', 'Paz', 'Dignidade', 'Autonomia emocional'];
export const SUGGESTED_INTERESTS = ['literatura/estudos', 'estética/maquiagem/moda', 'música', 'cinema', 'natureza', 'arte', 'dança'];
export const EXCLUDABLE_TAGS: { tag: string; label: string }[] = [
  { tag: 'social', label: 'Envolvem outra pessoa' },
  { tag: 'fora', label: 'Fora de casa' },
  { tag: 'aparencia', label: 'Roupa ou aparência' },
  { tag: 'movimento', label: 'Movimento do corpo' },
];
