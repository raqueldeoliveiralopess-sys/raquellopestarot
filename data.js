/* Dados do plano: exercícios, planilha semanal e guia. */

const EX = {
  // ---------- COSTAS ----------
  'Bent_Over_Two-Dumbbell_Row': {
    n: 'Remada curvada com halteres', g: 'Costas',
    how: ['Em pé, joelhos levemente flexionados, incline o tronco à frente com a coluna reta.',
      'Puxe os halteres em direção à cintura, cotovelos rentes ao corpo, apertando as escápulas.',
      'Desça devagar até estender os braços.'],
    tip: 'Solte o ar ao puxar e mantenha o abdômen "abraçando" a coluna. Não arredonde as costas.' },
  'One-Arm_Dumbbell_Row': {
    n: 'Remada unilateral (serrote)', g: 'Costas',
    how: ['Apoie uma mão e o joelho do mesmo lado em uma cadeira firme ou no sofá.',
      'Com o outro braço, puxe o halter até a lateral da cintura, cotovelo apontando para o teto.',
      'Desça controlando. Faça todas as repetições e troque de lado.'],
    tip: 'Tronco paralelo ao chão, sem girar o quadril.' },
  'Reverse_Flyes': {
    n: 'Crucifixo invertido', g: 'Costas / Ombro posterior',
    how: ['Incline o tronco à frente (em pé ou sentada na ponta da cadeira), halteres pendurados.',
      'Abra os braços para os lados até a altura dos ombros, cotovelos levemente flexionados.',
      'Volte devagar, sem balançar.'],
    tip: 'Use carga leve. Pense em afastar as mãos, não em subir os ombros.' },

  // ---------- BÍCEPS ----------
  'Dumbbell_Bicep_Curl': {
    n: 'Rosca direta com halteres', g: 'Bíceps',
    how: ['Em pé, halteres ao lado do corpo, palmas para a frente.',
      'Flexione os cotovelos levando os halteres até os ombros.',
      'Desça em 2–3 segundos até estender quase totalmente.'],
    tip: 'Cotovelos colados no tronco. Se precisar balançar o corpo, a carga está alta.' },
  'Hammer_Curls': {
    n: 'Rosca martelo', g: 'Bíceps / Antebraço',
    how: ['Em pé, halteres ao lado do corpo, palmas viradas uma para a outra.',
      'Suba os halteres mantendo essa pegada neutra.',
      'Desça controlando.'],
    tip: 'Dá volume ao braço e fortalece o antebraço.' },
  'Concentration_Curls': {
    n: 'Rosca concentrada', g: 'Bíceps',
    how: ['Sentada, apoie o cotovelo na parte interna da coxa.',
      'Flexione o cotovelo levando o halter em direção ao ombro e aperte o bíceps no topo.',
      'Desça devagar. Complete e troque de braço.'],
    tip: 'Movimento lento: é aqui que o bíceps "desenha".' },

  // ---------- OMBROS ----------
  'Seated_Dumbbell_Press': {
    n: 'Desenvolvimento sentada', g: 'Ombros',
    how: ['Sentada com as costas apoiadas, halteres na altura das orelhas, palmas para a frente.',
      'Empurre os halteres para cima até quase estender os cotovelos.',
      'Desça até os cotovelos ficarem na linha dos ombros.'],
    tip: 'Solte o ar ao empurrar e não deixe as costelas "abrirem" — protege a diástase.' },
  'Side_Lateral_Raise': {
    n: 'Elevação lateral', g: 'Ombros',
    how: ['Em pé, halteres ao lado do corpo.',
      'Eleve os braços para os lados até a altura dos ombros, cotovelos levemente flexionados.',
      'Desça devagar.'],
    tip: 'É o exercício que mais "abre" o ombro e afina visualmente a cintura. Carga leve, técnica perfeita.' },
  'Front_Dumbbell_Raise': {
    n: 'Elevação frontal', g: 'Ombros',
    how: ['Em pé, halteres à frente das coxas.',
      'Eleve um braço (ou os dois) à frente até a altura dos ombros.',
      'Desça controlando e alterne.'],
    tip: 'Não jogue o tronco para trás.' },
  'Seated_Bent-Over_Rear_Delt_Raise': {
    n: 'Elevação posterior sentada', g: 'Ombros (posterior)',
    how: ['Sentada na ponta da cadeira, tronco inclinado sobre as coxas, halteres atrás das panturrilhas.',
      'Abra os braços para os lados até a linha dos ombros.',
      'Volte devagar.'],
    tip: 'Melhora a postura de quem amamenta e carrega bebê.' },

  // ---------- TRÍCEPS / PEITO ----------
  'Standing_Dumbbell_Triceps_Extension': {
    n: 'Tríceps francês', g: 'Tríceps',
    how: ['Segure um halter com as duas mãos acima da cabeça (em pé ou sentada).',
      'Flexione os cotovelos descendo o halter atrás da cabeça.',
      'Estenda os braços de volta ao topo.'],
    tip: 'Cotovelos apontando para a frente, perto das orelhas. Costelas fechadas.' },
  'Tricep_Dumbbell_Kickback': {
    n: 'Tríceps coice', g: 'Tríceps',
    how: ['Tronco inclinado, uma mão apoiada na cadeira, cotovelo colado na cintura a 90°.',
      'Estenda o braço para trás até ficar reto.',
      'Volte aos 90° sem mexer o cotovelo. Troque de lado.'],
    tip: 'Segure 1 segundo com o braço estendido.' },
  'Lying_Dumbbell_Tricep_Extension': {
    n: 'Tríceps testa (deitada no chão)', g: 'Tríceps',
    how: ['Deitada de costas no chão, joelhos dobrados, braços estendidos acima do peito.',
      'Dobre apenas os cotovelos, descendo os halteres ao lado da cabeça.',
      'Estenda de volta.'],
    tip: 'Na foto é feito no banco; no chão funciona igual. Para deitar e levantar, vire de lado primeiro.' },
  'Incline_Push-Up': {
    n: 'Flexão inclinada', g: 'Peito / Tríceps',
    how: ['Apoie as mãos no sofá, cama ou bancada firme, corpo reto dos calcanhares à cabeça.',
      'Dobre os cotovelos aproximando o peito do apoio.',
      'Empurre de volta soltando o ar.'],
    tip: 'Se a barriga formar um "cone" no meio, use um apoio mais alto (parede). Só avance quando não houver abaulamento.' },

  // ---------- PERNAS ----------
  'Dumbbell_Squat': {
    n: 'Agachamento com halteres', g: 'Coxas / Glúteos',
    how: ['Pés na largura dos ombros, halteres ao lado do corpo.',
      'Desça como se fosse sentar em uma cadeira, joelhos na direção dos pés.',
      'Suba empurrando o chão e soltando o ar.'],
    tip: 'Desça só até onde o quadril não doer. Peso nos calcanhares e no meio do pé.' },
  'Plie_Dumbbell_Squat': {
    n: 'Agachamento sumô', g: 'Coxas (interno) / Glúteos',
    how: ['Pés bem afastados, pontas viradas para fora, um halter seguro com as duas mãos.',
      'Desça com o tronco ereto, joelhos abrindo na direção dos pés.',
      'Suba apertando os glúteos.'],
    tip: 'Se houver dor na virilha ou no púbis, diminua a abertura das pernas.' },
  'Dumbbell_Rear_Lunge': {
    n: 'Afundo recuado', g: 'Coxas / Glúteos',
    how: ['Em pé, halteres ao lado do corpo.',
      'Dê um passo para trás e desça até os dois joelhos formarem cerca de 90°.',
      'Empurre o chão com a perna da frente para voltar. Alterne ou complete um lado.'],
    tip: 'Se o quadril reclamar, faça sem peso e com passo menor, ou troque por mais uma série de agachamento.' },
  'Dumbbell_Step_Ups': {
    n: 'Subida no degrau', g: 'Coxas / Glúteos',
    how: ['De frente para um degrau ou banco baixo e firme, halteres ao lado do corpo.',
      'Suba com um pé apoiado inteiro e estenda a perna.',
      'Desça devagar com a mesma perna controlando. Troque de lado.'],
    tip: 'Não dê impulso com a perna de baixo. Degrau da escada serve.' },
  'Split_Squat_with_Dumbbells': {
    n: 'Agachamento búlgaro / afundo fixo', g: 'Coxas / Glúteos',
    how: ['Um pé à frente e o outro atrás (no chão ou apoiado no sofá).',
      'Desça na vertical até o joelho de trás quase tocar o chão.',
      'Suba empurrando com o calcanhar da frente. Troque de lado.'],
    tip: 'Comece com o pé de trás no chão. Elevar o pé é a progressão.' },
  'Stiff-Legged_Dumbbell_Deadlift': {
    n: 'Stiff com halteres', g: 'Posterior de coxa / Glúteos',
    how: ['Em pé, halteres à frente das coxas, joelhos levemente flexionados.',
      'Empurre o quadril para trás descendo os halteres rente às pernas, coluna reta.',
      'Suba contraindo glúteos e posterior.'],
    tip: 'Desça até sentir alongar atrás da coxa — não precisa tocar o chão.' },
  'Standing_Dumbbell_Calf_Raise': {
    n: 'Panturrilha em pé', g: 'Panturrilha',
    how: ['Em pé, halteres ao lado do corpo (ou uma mão na parede para equilíbrio).',
      'Suba na ponta dos pés o máximo possível e segure 1 segundo.',
      'Desça devagar.'],
    tip: 'Para mais amplitude, faça na beira de um degrau.' },
  'Dumbbell_Seated_One-Leg_Calf_Raise': {
    n: 'Panturrilha sentada', g: 'Panturrilha',
    how: ['Sentada, apoie um halter sobre o joelho, ponta do pé em um degrau ou livro grosso.',
      'Eleve o calcanhar o máximo possível.',
      'Desça alongando. Troque de perna.'],
    tip: 'Trabalha o sóleo, que dá o desenho de baixo da panturrilha.' },

  // ---------- GLÚTEOS / QUADRIL ----------
  'Butt_Lift_Bridge': {
    n: 'Ponte de glúteo', g: 'Glúteos / Quadril',
    how: ['Deitada de costas, joelhos dobrados, pés no chão na largura do quadril.',
      'Solte o ar, encaixe o quadril e eleve até alinhar joelhos, quadril e ombros.',
      'Segure 2 segundos apertando os glúteos e desça devagar.'],
    tip: 'Para evoluir, apoie um halter sobre o quadril.' },
  'Single_Leg_Glute_Bridge': {
    n: 'Ponte unilateral', g: 'Glúteos / Quadril',
    how: ['Na posição da ponte, estenda uma perna.',
      'Eleve o quadril empurrando com o calcanhar que está no chão.',
      'Desça controlando. Complete e troque.'],
    tip: 'Mantenha o quadril nivelado. Se doer, volte para a ponte com as duas pernas.' },
  'Glute_Kickback': {
    n: 'Coice de glúteo (4 apoios)', g: 'Glúteos',
    how: ['Em quatro apoios, mãos sob os ombros e joelhos sob o quadril.',
      'Eleve uma perna com o joelho dobrado, empurrando a sola do pé para o teto.',
      'Desça sem encostar o joelho. Troque de lado.'],
    tip: 'Não arqueie a lombar: barriga suavemente recolhida.' },
  'Side_Leg_Raises': {
    n: 'Abdução de quadril em pé', g: 'Quadril (glúteo médio)',
    how: ['Em pé, segurando no encosto de uma cadeira.',
      'Eleve uma perna para o lado, sem inclinar o tronco.',
      'Desça devagar. Complete e troque.'],
    tip: 'Fortalece o glúteo médio, que estabiliza a bacia — essencial para a dor no quadril.' },
  'Hip_Circles_prone': {
    n: 'Círculos de quadril (4 apoios)', g: 'Quadril (mobilidade)',
    how: ['Em quatro apoios, eleve um joelho para o lado.',
      'Desenhe círculos amplos e lentos com o joelho.',
      'Faça nos dois sentidos e troque de perna.'],
    tip: 'Amplitude sem dor. É mobilidade, não força.' },
  'Standing_Hip_Circles': {
    n: 'Círculos de quadril em pé', g: 'Quadril (mobilidade)',
    how: ['Em pé, mãos na cintura (segure em algo se precisar).',
      'Eleve um joelho e gire a perna para fora, desenhando um círculo.',
      'Repita no outro sentido e troque de perna.'],
    tip: 'Ótimo aquecimento antes do treino de pernas.' },

  // ---------- CORE / DIÁSTASE ----------
  'Stomach_Vacuum': {
    n: 'Ativação do transverso (respiração)', g: 'Core profundo / Diástase',
    how: ['Em pé, sentada ou deitada, inspire pelo nariz enchendo as costelas para os lados.',
      'Solte todo o ar pela boca e leve o umbigo suavemente em direção à coluna, como se fechasse um zíper de calça apertada.',
      'Segure 5–10 segundos respirando curto e relaxe.'],
    tip: 'É a base para fechar a diástase. Não prenda a respiração nem empurre a barriga para fora.' },
  'Pelvic_Tilt_Into_Bridge': {
    n: 'Inclinação pélvica + ponte', g: 'Core profundo / Diástase',
    how: ['Deitada de costas, joelhos dobrados.',
      'Solte o ar, ative o transverso e "cole" a lombar no chão (báscula).',
      'Suba a coluna vértebra por vértebra até a ponte e desça do mesmo jeito.'],
    tip: 'Movimento lento e consciente, sempre soltando o ar na subida.' },
  'Dead_Bug': {
    n: 'Dead bug (inseto morto)', g: 'Core profundo / Diástase',
    how: ['Deitada de costas, braços para o teto, joelhos e quadril a 90°.',
      'Solte o ar e desça um braço e a perna oposta devagar, sem tirar a lombar do chão.',
      'Volte e alterne os lados.'],
    tip: 'Versão inicial: só toque o calcanhar no chão com o joelho dobrado. Se a barriga abaular, reduza a amplitude.' },
  'Side_Bridge': {
    n: 'Prancha lateral (com joelhos)', g: 'Oblíquos / Cintura',
    how: ['Deitada de lado, cotovelo sob o ombro e joelhos dobrados apoiados no chão.',
      'Eleve o quadril formando uma linha reta do joelho à cabeça.',
      'Segure respirando. Troque de lado.'],
    tip: 'Fase 2: só inclua quando conseguir manter a barriga plana, sem "cone". Pernas estendidas (como na foto) é a evolução.' },

  'Plank': {
    n: 'Prancha frontal', g: 'Core / Abdômen',
    how: ['Apoie os antebraços no chão, cotovelos sob os ombros.',
      'Estenda as pernas (ou apoie os joelhos) e alinhe cabeça, quadril e calcanhares.',
      'Segure respirando, com a barriga recolhida e os glúteos contraídos.'],
    tip: 'Fase 2: com os joelhos no chão ou as mãos no sofá. Fase 3: como na foto. Se a barriga abaular ou a lombar afundar, termine a série.' },
  'Reverse_Crunch': {
    n: 'Abdominal reverso', g: 'Core / Abdômen inferior',
    how: ['Deitada de costas, braços ao lado do corpo, joelhos dobrados sobre o quadril.',
      'Solte o ar e enrole o quadril, tirando o cóccix do chão sem dar impulso.',
      'Desça devagar até a posição inicial.'],
    tip: 'Só na fase 3. Movimento pequeno e controlado — não precisa subir tanto quanto na foto.' },

  // ---------- VARIAÇÕES (entram nos ciclos pares) ----------
  'Bent_Over_Two-Dumbbell_Row_With_Palms_In': {
    n: 'Remada curvada pegada neutra', g: 'Costas',
    how: ['Tronco inclinado, coluna reta, halteres pendurados com as palmas viradas uma para a outra.',
      'Puxe os cotovelos para trás, rente às costelas.',
      'Desça controlando.'],
    tip: 'A pegada neutra pega mais o meio das costas e é mais confortável para o ombro.' },
  'Dumbbell_Alternate_Bicep_Curl': {
    n: 'Rosca alternada', g: 'Bíceps',
    how: ['Em pé, halteres ao lado do corpo.',
      'Suba um halter girando a palma para cima e aperte o bíceps no topo.',
      'Desça devagar e repita com o outro braço.'],
    tip: 'Conte as repetições por braço.' },
  'Zottman_Curl': {
    n: 'Rosca Zottman', g: 'Bíceps / Antebraço',
    how: ['Suba os halteres com as palmas para cima, como na rosca direta.',
      'No topo, gire as palmas para baixo.',
      'Desça bem devagar com as palmas para baixo e gire de volta embaixo.'],
    tip: 'A descida lenta define o antebraço. Use a mesma carga da rosca martelo ou um pouco menos.' },
  'Arnold_Dumbbell_Press': {
    n: 'Desenvolvimento Arnold', g: 'Ombros',
    how: ['Sentada, halteres à frente do rosto com as palmas viradas para você.',
      'Empurre para cima girando as palmas para a frente.',
      'Desça fazendo o giro inverso.'],
    tip: 'Pega o ombro inteiro. Comece com 2 kg a menos que no desenvolvimento normal.' },
  'Dumbbell_Lunges': {
    n: 'Afundo à frente', g: 'Coxas / Glúteos',
    how: ['Em pé, halteres ao lado do corpo.',
      'Dê um passo à frente e desça até os dois joelhos formarem cerca de 90°.',
      'Empurre o chão com a perna da frente para voltar. Troque de perna.'],
    tip: 'Passo mais longo pega mais glúteo. Se o quadril incomodar, volte para o afundo fixo.' },

  // ---------- MOBILIDADE ----------
  'Cat_Stretch': {
    n: 'Gato', g: 'Mobilidade (coluna)',
    how: ['Em quatro apoios.', 'Solte o ar arredondando as costas para o teto.', 'Inspire voltando à posição neutra.'],
    tip: 'Devagar, acompanhando a respiração.' },
  'Childs_Pose': {
    n: 'Postura da criança', g: 'Mobilidade (lombar)',
    how: ['Ajoelhada, sente sobre os calcanhares.', 'Leve o tronco à frente e os braços estendidos no chão.', 'Respire fundo e relaxe.'],
    tip: 'Afaste os joelhos se for mais confortável para o quadril.' },
  'Kneeling_Hip_Flexor': {
    n: 'Alongamento do flexor do quadril', g: 'Mobilidade (quadril)',
    how: ['Um joelho no chão e o outro pé à frente.', 'Encaixe o quadril e leve o peso para a frente até sentir alongar a frente do quadril de trás.', 'Segure e troque de lado.'],
    tip: 'Flexores encurtados puxam a lombar e pioram a dor no quadril.' },
  'Ankle_On_The_Knee': {
    n: 'Alongamento de glúteo (figura 4)', g: 'Mobilidade (quadril)',
    how: ['Deitada de costas, cruze um tornozelo sobre o joelho oposto.', 'Abrace a coxa de baixo e puxe em direção ao peito.', 'Segure e troque.'],
    tip: 'Alivia tensão no glúteo e no piriforme.' },
  'Knee_Across_The_Body': {
    n: 'Torção deitada', g: 'Mobilidade (quadril / lombar)',
    how: ['Deitada de costas, braços abertos.', 'Leve um joelho dobrado por cima do corpo para o lado oposto.', 'Segure com os ombros no chão e troque.'],
    tip: 'Suave: sem forçar a torção.' },
  'Hug_Knees_To_Chest': {
    n: 'Abraçar os joelhos', g: 'Mobilidade (lombar)',
    how: ['Deitada de costas.', 'Traga os dois joelhos ao peito e abrace.', 'Balance levemente de um lado para o outro.'],
    tip: 'Relaxa a lombar depois dos treinos de perna.' },
  'Hamstring_Stretch': {
    n: 'Alongamento posterior de coxa', g: 'Mobilidade (pernas)',
    how: ['Deitada de costas, eleve uma perna estendida.', 'Segure atrás da coxa (ou use uma toalha no pé) e traga a perna para perto.', 'Segure e troque.'],
    tip: 'Joelho pode ficar levemente dobrado.' },
  'Standing_Gastrocnemius_Calf_Stretch': {
    n: 'Alongamento de panturrilha', g: 'Mobilidade (pernas)',
    how: ['Apoie a ponta do pé em um degrau ou na parede, calcanhar no chão.', 'Incline o corpo à frente com o joelho estendido.', 'Segure e troque.'],
    tip: 'Importante depois da bike.' },
};

/* Blocos reutilizados.
   it(exercício, séries, repetições, descanso em s, carga inicial sugerida em kg por halter, 'um' = usa um halter só) */
const it = (ex, sets, reps, rest, kg, mode) => ({ ex, sets, reps, rest, kg: kg || 0, one: mode === 'um', w: !!kg });
const bikeWarm = { bike: true, title: 'Aquecimento na bike', segs: [['Pedal leve, cadência solta', 5, 'leve']] };

/* Abdômen em 3 fases. A fase é escolhida na aba Progresso; o treino do dia usa a fase atual. */
const CORE = {
  1: { name: 'Fase 1 · fechar e ativar', when: 'Ponto de partida. Fique aqui enquanto a diástase tiver mais de 2 dedos ou a barriga abaular nos exercícios.',
    note: 'Solte o ar no esforço e observe a barriga: sem "cone" no meio.',
    base: [it('Stomach_Vacuum', 2, '8 respirações (segure 5–10s)', 20), it('Pelvic_Tilt_Into_Bridge', 2, '12', 20), it('Dead_Bug', 2, '8 cada lado (toque o calcanhar)', 30)],
    plus: [it('Stomach_Vacuum', 3, '10 respirações (segure 10s)', 20), it('Pelvic_Tilt_Into_Bridge', 2, '12', 20), it('Dead_Bug', 3, '8 cada lado (toque o calcanhar)', 30), it('Side_Bridge', 2, '20s cada lado (joelhos no chão)', 20)] },
  2: { name: 'Fase 2 · fortalecer', when: 'Quando a diástase estiver em 2 dedos ou menos e você fizer a fase 1 inteira sem abaulamento há pelo menos 4 semanas.',
    note: 'Pranchas com apoio de joelhos. Barriga abaulou? Termine a série e volte uma fase nesse exercício.',
    base: [it('Stomach_Vacuum', 2, '8 respirações (segure 10s)', 20), it('Dead_Bug', 3, '10 cada lado (perna estendida)', 30), it('Side_Bridge', 2, '25s cada lado (joelhos no chão)', 20)],
    plus: [it('Stomach_Vacuum', 2, '10 respirações (segure 10s)', 20), it('Dead_Bug', 3, '10 cada lado (perna estendida)', 30), it('Side_Bridge', 3, '25s cada lado (joelhos no chão)', 20), it('Plank', 3, '20–30s (joelhos no chão)', 30)] },
  3: { name: 'Fase 3 · definir', when: 'Quando a diástase estiver em 1 dedo ou menos, com a linha do meio firme ao toque, e a fase 2 estiver fácil e sem abaulamento.',
    note: 'Agora o abdômen trabalha de verdade. A regra continua: sem "cone" e soltando o ar no esforço.',
    base: [it('Plank', 3, '30–40s', 30), it('Side_Bridge', 2, '30s cada lado (pernas estendidas)', 20), it('Reverse_Crunch', 3, '10–12', 30)],
    plus: [it('Plank', 3, '40s', 30), it('Side_Bridge', 3, '30s cada lado (pernas estendidas)', 20), it('Reverse_Crunch', 3, '12', 30), it('Dead_Bug', 3, '10 cada lado (bem lento)', 30)] },
};
const coreBase = { core: 'base', title: 'Abdômen e diástase', items: CORE[1].base };
const corePlus = { core: 'plus', title: 'Abdômen, diástase e cintura', items: CORE[1].plus };

/* Variações: nos ciclos pares (semanas 9–16, 25–32…) estes exercícios trocam, para variar o estímulo e não enjoar. */
const ALT = {
  'Bent_Over_Two-Dumbbell_Row': 'Bent_Over_Two-Dumbbell_Row_With_Palms_In',
  'Dumbbell_Bicep_Curl': 'Dumbbell_Alternate_Bicep_Curl',
  'Hammer_Curls': 'Zottman_Curl',
  'Seated_Dumbbell_Press': 'Arnold_Dumbbell_Press',
  'Standing_Dumbbell_Triceps_Extension': 'Lying_Dumbbell_Tricep_Extension',
  'Dumbbell_Rear_Lunge': 'Dumbbell_Step_Ups',
  'Split_Squat_with_Dumbbells': 'Dumbbell_Lunges',
};
const hipBlock = {
  title: 'Glúteos e quadril', note: 'Segunda dose de glúteo da semana. Sempre em amplitude sem dor: pontada = pare o exercício.',
  items: [
    it('Butt_Lift_Bridge', 3, '15 (halter no quadril, segure 2s no topo)', 40, 8, 'um'),
    it('Side_Leg_Raises', 3, '15 cada lado', 20),
    it('Glute_Kickback', 3, '15 cada lado', 20),
    it('Hip_Circles_prone', 1, '8 círculos por sentido, cada perna', 0),
  ],
};

/* Planilha semanal — índice 0 = segunda. Cada dia cabe em ~45 min.
   Nos dias de força os exercícios vão da carga mais pesada para a mais leve:
   assim você só tira anilhas, sem precisar remontar o halter. */
const PLAN = [
  { day: 'Segunda', short: 'Seg', title: 'Costas + Bíceps + Ombros', kind: 'Força · superiores', min: 45, color: 'a',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm] },
      { title: 'Costas — halteres pesados', note: 'Última repetição difícil, mas com técnica. Descida sempre lenta.', items: [
        it('Bent_Over_Two-Dumbbell_Row', 4, '10–12', 60, 8),
        it('One-Arm_Dumbbell_Row', 3, '10–12 cada lado', 30, 8, 'um') ] },
      { title: 'Bíceps — tire anilhas', items: [
        it('Dumbbell_Bicep_Curl', 3, '10–12', 45, 4),
        it('Hammer_Curls', 2, '10–12', 45, 4) ] },
      { title: 'Ombros — carga mínima', note: 'Ombro largo + costas abertas = cintura visualmente mais fina.', items: [
        it('Reverse_Flyes', 3, '12–15', 30, 2),
        it('Side_Lateral_Raise', 3, '12–15', 30, 2) ] },
      coreBase ] },
  { day: 'Terça', short: 'Ter', title: 'Coxas + Panturrilha', kind: 'Força · inferiores', min: 45, color: 'b',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm, it('Standing_Hip_Circles', 1, '8 por sentido, cada perna', 0)] },
      { title: 'Coxas — mesma montagem o treino todo', note: 'Se o quadril doer em algum exercício, reduza a amplitude ou faça sem peso.', items: [
        it('Dumbbell_Squat', 4, '12', 60, 8),
        it('Dumbbell_Rear_Lunge', 3, '10 cada perna', 45, 8),
        it('Plie_Dumbbell_Squat', 3, '12–15', 45, 8, 'um') ] },
      { title: 'Panturrilha e quadril', items: [
        it('Standing_Dumbbell_Calf_Raise', 4, '15–20', 30, 8),
        it('Side_Leg_Raises', 2, '15 cada lado', 20) ] },
      coreBase ] },
  { day: 'Quarta', short: 'Qua', title: 'Bike + Glúteos + Core', kind: 'Cardio + glúteos', min: 45, color: 'c',
    blocks: [
      { title: 'Bike — ritmo contínuo', note: 'Moderado = você consegue falar frases curtas, mas não cantar.', items: [
        { bike: true, title: 'Pedal contínuo 20 min', segs: [['Aquecimento leve', 3, 'leve'], ['Ritmo moderado e constante', 14, 'moderado'], ['Desaceleração', 3, 'leve']] } ] },
      hipBlock, corePlus ] },
  { day: 'Quinta', short: 'Qui', title: 'Ombros + Tríceps', kind: 'Força · superiores', min: 45, color: 'a',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm] },
      { title: 'Ombro e tríceps — carga média', note: 'Ombros definidos fazem a cintura parecer mais fina.', items: [
        it('Seated_Dumbbell_Press', 3, '10–12', 60, 6),
        it('Standing_Dumbbell_Triceps_Extension', 3, '10–12', 45, 6, 'um') ] },
      { title: 'Tríceps — tire anilhas', items: [
        it('Tricep_Dumbbell_Kickback', 3, '12–15 cada braço', 20, 4, 'um') ] },
      { title: 'Ombros — carga mínima', items: [
        it('Side_Lateral_Raise', 4, '12–15', 30, 2),
        it('Seated_Bent-Over_Rear_Delt_Raise', 3, '12–15', 40, 2),
        it('Incline_Push-Up', 2, '8–12', 45) ] },
      coreBase ] },
  { day: 'Sexta', short: 'Sex', title: 'Glúteos + Posterior + Panturrilha', kind: 'Força · inferiores', min: 45, color: 'b',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm, it('Standing_Hip_Circles', 1, '8 por sentido, cada perna', 0)] },
      { title: 'Glúteos e posterior — mesma montagem', note: 'O dia mais importante para o glúteo. Aqui a carga precisa subir com o tempo.', items: [
        it('Butt_Lift_Bridge', 4, '12–15 (halter no quadril, segure 2s no topo)', 45, 10, 'um'),
        it('Stiff-Legged_Dumbbell_Deadlift', 4, '10–12', 60, 10),
        it('Split_Squat_with_Dumbbells', 3, '10 cada perna', 45, 10),
        it('Standing_Dumbbell_Calf_Raise', 3, '15–20', 30, 10) ] },
      { title: 'Quadril — sem peso', items: [
        it('Glute_Kickback', 2, '15 cada lado', 20),
        it('Side_Leg_Raises', 2, '15 cada lado', 20) ] },
      coreBase ] },
  { day: 'Sábado', short: 'Sáb', title: 'Bike intervalada + Braços', kind: 'Cardio intenso + braços', min: 45, color: 'c',
    blocks: [
      { title: 'Bike — intervalos', note: 'Forte = respiração ofegante, só palavras soltas. Leve = recupera o fôlego. É o que mais ajuda a secar a cintura.', items: [
        { bike: true, title: 'Intervalado 22 min (5 tiros)', segs: [['Aquecimento leve', 4, 'leve'],
          ...Array.from({ length: 5 }, (_, i) => [[`Tiro ${i + 1}/5 — FORTE`, 1, 'forte'], ['Recuperação leve', 2, 'leve']]).flat(),
          ['Desaceleração', 3, 'leve']] } ] },
      { title: 'Braços e ombros — segunda dose', note: 'Descanso curto, movimento controlado. É o volume extra que define o braço.', items: [
        it('Dumbbell_Bicep_Curl', 3, '12–15', 30, 4),
        it('Tricep_Dumbbell_Kickback', 3, '12–15 cada braço', 20, 4, 'um'),
        it('Side_Lateral_Raise', 3, '15', 30, 2) ] },
      coreBase ] },
  { day: 'Domingo', short: 'Dom', title: 'Recuperação ativa', kind: 'Bike leve + mobilidade', min: 40, color: 'd',
    blocks: [
      { title: 'Bike leve', note: 'Dia de movimento sem cobrança: é aqui que o músculo se reconstrói.', items: [
        { bike: true, title: 'Giro leve 15 min', segs: [['Pedal leve e confortável', 15, 'leve']] } ] },
      { title: 'Mobilidade', note: 'Segure cada posição respirando fundo. Nada deve doer.', items: [
        it('Cat_Stretch', 1, '10 movimentos', 0),
        it('Childs_Pose', 1, '40s', 0),
        it('Kneeling_Hip_Flexor', 2, '30s cada lado', 0),
        it('Ankle_On_The_Knee', 2, '30s cada lado', 0),
        it('Knee_Across_The_Body', 1, '30s cada lado', 0),
        it('Hug_Knees_To_Chest', 1, '40s', 0),
        it('Hamstring_Stretch', 1, '30s cada perna', 0),
        it('Standing_Gastrocnemius_Calf_Stretch', 1, '30s cada perna', 0) ] },
      { title: 'Diástase — só ativação', items: [
        it('Stomach_Vacuum', 3, '10 respirações (segure 10s)', 20),
        it('Pelvic_Tilt_Into_Bridge', 2, '12', 20) ] } ] },
];

const GUIDE = `
<div class="card"><h3>Seu plano</h3>
<p>Montado para <b>45 minutos por dia</b>, com o seu kit ajustável de 40 kg e a bike, pensando em 1 ano de pós-parto com liberação médica. Mesmo com liberação, se puder, vale uma avaliação com fisioterapeuta pélvica para medir a diástase e orientar a evolução do abdômen.</p></div>

<div class="card"><h3>Rumo ao corpo-meta</h3>
<p>O visual da sua meta é <b>ombros e braços marcados, costas definidas, cintura fina e glúteos cheios</b>. O plano dá prioridade a isso:</p>
<ul><li><b>Ombros 3× por semana</b> (elevação lateral na seg, qui e sáb) — é o que mais muda a silhueta.</li>
<li><b>Glúteos 3× por semana</b> (ter, qua e sex), com a ponte com carga como exercício principal.</li>
<li><b>Braços 2×</b> e <b>costas 1× com volume alto</b>.</li></ul>
<p><b>O que faz diferença de verdade:</b> subir a carga sempre que der, comer proteína suficiente (cerca de 1,6 a 2 g por kg de peso por dia) e não cortar demais as calorias — músculo não cresce em dieta muito restrita.</p>
<p><b>Prazo realista:</b> mais firmeza e postura em 4–8 semanas, mudança visível em 3–4 meses, e um físico como o das fotos costuma levar de 1 a 2 anos de treino constante. Fotos de referência também têm pose, luz, "pump" de pós-treino e, às vezes, edição — use como direção, não como régua.</p></div>

<div class="card"><h3>Constância por 2 anos</h3>
<ul><li><b>Ciclos de 8 semanas:</b> 7 semanas subindo carga e 1 semana leve (menos séries, mesma carga). O app conta as semanas e avisa. A semana leve não é perda de tempo: é ela que evita estagnar e se machucar.</li>
<li><b>Quando subir a carga:</b> depois de 2 treinos completos com o mesmo peso, o app sugere o próximo. Só aceite se chegou ao topo das repetições com boa técnica.</li>
<li><b>Dia corrido:</b> use o botão da versão de 15 min. Um treino curto mantém o hábito; um dia pulado costuma virar dois.</li>
<li><b>Meta realista:</b> 7 treinos é o plano, mas 5 ou mais na semana já conta como semana cumprida. O que constrói o corpo é a média de dois anos, não a semana perfeita.</li>
<li><b>Horário fixo:</b> na aba Meta, escolha um horário e adicione o lembrete diário ao calendário do celular.</li>
<li><b>Variação:</b> a cada ciclo de 8 semanas, alguns exercícios trocam por uma variação parecida. As cargas de cada um ficam guardadas.</li>
<li><b>Sem internet:</b> depois de aberto uma vez, o app funciona offline.</li>
<li><b>Guarde seus dados:</b> adicione o app à tela inicial do celular e faça o backup na aba Progresso uma vez por mês.</li></ul></div>

<div class="card"><h3>Como usar o kit de 40 kg</h3>
<ul><li><b>Monte os dois halteres iguais</b>, com as mesmas anilhas dos dois lados de cada barra. Com anilhas de 1, 2 e 3 kg, as cargas sobem de 2 em 2 kg: 2, 4, 6, 8, 10… até 18 kg por halter (3 anilhas de cada lado).</li>
<li>O app mostra a <b>carga inicial sugerida</b> e quais anilhas colocar de cada lado. É só um ponto de partida: ajuste pelo esforço.</li>
<li>Os exercícios estão <b>na ordem da carga mais pesada para a mais leve</b>. Você só tira anilhas entre os blocos, sem remontar tudo.</li>
<li><b>Rosqueie a presilha até o fim</b> antes de cada exercício, principalmente nos que passam acima da cabeça ou do rosto.</li>
<li>Em "um halter só" (sumô, ponte, tríceps francês), deixe o outro halter montado no chão. No sumô você também pode usar a alça de kettlebell.</li>
<li>Quando 18 kg por halter ficar leve no stiff e no agachamento, <b>una as duas barras com o conector</b> e use como barra (até 36 kg).</li></ul></div>

<div class="card"><h3>Como a semana funciona (7 dias, sem folga)</h3>
<p>Você treina todos os dias, mas <b>cada músculo descansa pelo menos 48 h</b> antes de ser exigido de novo — é no descanso que ele cresce:</p>
<ul><li><b>Seg e Qui</b> — superiores (costas, bíceps, ombros, tríceps)</li>
<li><b>Ter e Sex</b> — inferiores (coxas, glúteos, posterior, panturrilha)</li>
<li><b>Qua</b> — bike + segunda dose de glúteos + core</li>
<li><b>Sáb</b> — bike intervalada + segunda dose de braços e ombros</li>
<li><b>Dom</b> — bike leve e mobilidade (recuperação ativa)</li></ul>
<p>O protocolo de diástase aparece em todos os dias: frequência é o que fecha a diástase.</p></div>

<div class="card"><h3>Diástase: o que fazer e o que evitar</h3>
<p><b>Faça:</b> ativação do transverso, inclinação pélvica, ponte, dead bug, e solte o ar em todo esforço (ao levantar o halter, o bebê, ao subir do agachamento).</p>
<p><b>Evite até a fase indicada:</b> abdominal tradicional (crunch), sit-up, prancha frontal completa, elevação das duas pernas deitada e qualquer exercício em que a barriga forme um <b>"cone" ou abaulamento</b> na linha do meio.</p>
<p><b>Autoteste:</b> deitada, joelhos dobrados, levante só a cabeça e sinta com os dedos acima do umbigo quantos dedos cabem entre os músculos. Anote em <i>Progresso</i> a cada 2 semanas.</p>
<p><b>Para levantar da cama ou do chão:</b> vire de lado e empurre com os braços, em vez de subir "de frente".</p>
<p><b>Três fases:</b> o abdômen evolui de ativar (fase 1) para fortalecer (fase 2) e definir (fase 3). Você muda de fase na aba Progresso, e cada uma diz quando avançar. Na dúvida, fique mais tempo na fase atual.</p></div>

<div class="card"><h3>Quadril no pós-parto</h3>
<p>Os exercícios de glúteo médio (abdução), ponte e coice estabilizam a bacia e costumam aliviar a dor. Regras:</p>
<ul><li>Desconforto muscular leve é normal; <b>dor aguda, pontada, ou dor que piora no dia seguinte não é</b> — reduza amplitude/carga ou pule o exercício.</li>
<li>Afundos e agachamento sumô são os que mais podem incomodar: comece sem peso.</li>
<li>Dor no púbis, na virilha ou que irradia pela perna merece avaliação.</li></ul></div>

<div class="card"><h3>Qual carga usar e como evoluir</h3>
<ul><li>Escolha um peso em que as <b>2 últimas repetições sejam difíceis</b>, mas ainda com boa técnica.</li>
<li>Quando fizer o número máximo de repetições em todas as séries por 2 treinos seguidos, <b>aumente a carga</b> (2 kg por halter: uma anilha de 1 kg de cada lado) ou acrescente 1 série.</li>
<li>Chegou no limite do kit? Desça em 3–4 segundos, faça pausa de 2 s embaixo ou reduza o descanso.</li>
<li>Anote o peso em cada exercício: o app lembra para o próximo treino.</li></ul></div>

<div class="card"><h3>Sinais para parar e procurar ajuda</h3>
<ul><li>Escape de urina, peso ou pressão na vagina durante o treino</li>
<li>Sangramento que volta ou aumenta</li>
<li>Tontura, dor no peito ou falta de ar fora do normal</li>
<li>Dor no quadril ou na lombar que não melhora em alguns dias</li></ul></div>

<div class="card"><h3>Para o resultado aparecer</h3>
<ul><li><b>Proteína</b> em todas as refeições (ovos, carnes, laticínios, leguminosas) — é o tijolo do músculo.</li>
<li><b>Água</b> e sono o quanto der. Se estiver amamentando, não faça dieta restritiva sem orientação.</li>
<li>Não dá para perder gordura só da cintura: ela afina com músculo nos ombros/costas, transverso forte e redução de gordura geral.</li>
<li>Tire medidas a cada 2 semanas em vez de se pesar todo dia.</li></ul></div>

<p class="credit">Fotos dos exercícios: free-exercise-db (domínio público).</p>`;

/* Mural da meta */
const GOALS = [
  ['Ombros largos e definidos', 'Seg · Qui · Sáb'],
  ['Costas desenhadas', 'Seg · Qui'],
  ['Bíceps e tríceps marcados', 'Seg · Qui · Sáb'],
  ['Cintura fina e abdômen firme', 'Core todo dia · bike qua e sáb'],
  ['Glúteos cheios', 'Ter · Qua · Sex'],
  ['Coxas torneadas', 'Ter · Sex'],
  ['Panturrilha definida', 'Ter · Sex'],
  ['Quadril forte e sem dor', 'Ter · Qua · Sex · Dom'],
];
const QUOTES = [
  'Você não precisa de motivação todo dia. Precisa aparecer todo dia.',
  'Cada série é um tijolo. O corpo que você quer está sendo construído agora.',
  'Forte é o novo você. Uma repetição de cada vez.',
  'Disciplina é lembrar do que você quer de verdade.',
  'O treino de hoje é o corpo de daqui a seis meses.',
  'Ninguém se arrepende do treino que fez.',
  '45 minutos seus. O resto do dia pode esperar.',
];
