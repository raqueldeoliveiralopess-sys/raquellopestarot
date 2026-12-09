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

/* Blocos reutilizados */
const it = (ex, sets, reps, rest, w) => ({ ex, sets, reps, rest, w: !!w });
const bikeWarm = { bike: true, title: 'Aquecimento na bike', segs: [['Pedal leve, cadência solta', 8, 'leve']] };

const coreBase = {
  title: 'Protocolo diástase', note: 'Todos os dias. Solte o ar no esforço e observe a barriga: sem "cone" no meio.',
  items: [
    it('Stomach_Vacuum', 3, '8 respirações (segure 5–10s)', 30),
    it('Pelvic_Tilt_Into_Bridge', 2, '12', 30),
    it('Dead_Bug', 2, '8 cada lado', 40),
  ],
};
const corePlus = {
  title: 'Protocolo diástase + cintura', note: 'Versão completa. A prancha lateral só entra se a barriga ficar plana durante o exercício.',
  items: [
    it('Stomach_Vacuum', 3, '10 respirações (segure 10s)', 30),
    it('Pelvic_Tilt_Into_Bridge', 3, '12', 30),
    it('Dead_Bug', 3, '8 cada lado', 40),
    it('Side_Bridge', 2, '20–30s cada lado', 30),
  ],
};
const hipBlock = {
  title: 'Fortalecimento do quadril', note: 'Sempre em amplitude sem dor. Dor aguda ou pontada = pare o exercício.',
  items: [
    it('Butt_Lift_Bridge', 3, '15 (segure 2s no topo)', 40),
    it('Side_Leg_Raises', 3, '15 cada lado', 30),
    it('Glute_Kickback', 2, '15 cada lado', 30),
    it('Hip_Circles_prone', 2, '8 círculos por sentido', 20),
  ],
};

/* Planilha semanal — índice 0 = segunda */
const PLAN = [
  { day: 'Segunda', short: 'Seg', title: 'Costas + Bíceps', kind: 'Força · superiores', min: 50, color: 'a',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm] },
      { title: 'Costas', note: 'Última repetição difícil, mas com técnica. Descida sempre lenta.', items: [
        it('Bent_Over_Two-Dumbbell_Row', 4, '10–12', 60, 1),
        it('One-Arm_Dumbbell_Row', 3, '10–12 cada lado', 45, 1),
        it('Reverse_Flyes', 3, '12–15', 45, 1) ] },
      { title: 'Bíceps', items: [
        it('Dumbbell_Bicep_Curl', 3, '10–12', 45, 1),
        it('Hammer_Curls', 3, '10–12', 45, 1),
        it('Concentration_Curls', 2, '12 cada braço', 30, 1) ] },
      coreBase ] },
  { day: 'Terça', short: 'Ter', title: 'Coxas + Panturrilha', kind: 'Força · inferiores', min: 55, color: 'b',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm, it('Standing_Hip_Circles', 1, '8 por sentido, cada perna', 0)] },
      { title: 'Coxas', note: 'Se o quadril doer em algum exercício, reduza a amplitude ou a carga.', items: [
        it('Dumbbell_Squat', 4, '12', 75, 1),
        it('Plie_Dumbbell_Squat', 3, '12–15', 60, 1),
        it('Dumbbell_Rear_Lunge', 3, '10 cada perna', 60, 1),
        it('Dumbbell_Step_Ups', 3, '10 cada perna', 60, 1) ] },
      { title: 'Panturrilha', items: [
        it('Standing_Dumbbell_Calf_Raise', 4, '15–20', 40, 1),
        it('Dumbbell_Seated_One-Leg_Calf_Raise', 3, '15 cada perna', 30, 1) ] },
      { title: 'Quadril', items: [it('Side_Leg_Raises', 2, '15 cada lado', 30)] },
      coreBase ] },
  { day: 'Quarta', short: 'Qua', title: 'Bike + Core + Quadril', kind: 'Cardio moderado', min: 55, color: 'c',
    blocks: [
      { title: 'Bike — ritmo contínuo', note: 'Moderado = você consegue falar frases curtas, mas não cantar.', items: [
        { bike: true, title: 'Pedal contínuo 35 min', segs: [['Aquecimento leve', 5, 'leve'], ['Ritmo moderado e constante', 25, 'moderado'], ['Desaceleração', 5, 'leve']] } ] },
      hipBlock, corePlus ] },
  { day: 'Quinta', short: 'Qui', title: 'Ombros + Tríceps', kind: 'Força · superiores', min: 55, color: 'a',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm] },
      { title: 'Ombros', note: 'Ombros definidos fazem a cintura parecer mais fina.', items: [
        it('Seated_Dumbbell_Press', 4, '10–12', 60, 1),
        it('Side_Lateral_Raise', 4, '12–15', 45, 1),
        it('Front_Dumbbell_Raise', 3, '12', 45, 1),
        it('Seated_Bent-Over_Rear_Delt_Raise', 3, '12–15', 45, 1) ] },
      { title: 'Tríceps + Peito', items: [
        it('Standing_Dumbbell_Triceps_Extension', 3, '10–12', 45, 1),
        it('Tricep_Dumbbell_Kickback', 3, '12–15 cada braço', 30, 1),
        it('Lying_Dumbbell_Tricep_Extension', 3, '12', 45, 1),
        it('Incline_Push-Up', 3, '8–12', 60) ] },
      coreBase ] },
  { day: 'Sexta', short: 'Sex', title: 'Posterior + Glúteos + Panturrilha', kind: 'Força · inferiores', min: 55, color: 'b',
    blocks: [
      { title: 'Aquecimento', items: [bikeWarm, it('Standing_Hip_Circles', 1, '8 por sentido, cada perna', 0)] },
      { title: 'Posterior e glúteos', items: [
        it('Stiff-Legged_Dumbbell_Deadlift', 4, '10–12', 75, 1),
        it('Butt_Lift_Bridge', 4, '12–15 (halter no quadril)', 60, 1),
        it('Split_Squat_with_Dumbbells', 3, '10 cada perna', 60, 1),
        it('Single_Leg_Glute_Bridge', 3, '10 cada perna', 45),
        it('Glute_Kickback', 3, '15 cada lado', 30) ] },
      { title: 'Quadril e panturrilha', items: [
        it('Side_Leg_Raises', 3, '15 cada lado', 30),
        it('Standing_Dumbbell_Calf_Raise', 4, '15–20', 40, 1) ] },
      coreBase ] },
  { day: 'Sábado', short: 'Sáb', title: 'Bike intervalada + Core', kind: 'Cardio intenso', min: 50, color: 'c',
    blocks: [
      { title: 'Bike — intervalos', note: 'Forte = respiração ofegante, só palavras soltas. Leve = recupera o fôlego. Queima gordura e ajuda a afinar a cintura.', items: [
        { bike: true, title: 'Intervalado 34 min (8 tiros)', segs: [['Aquecimento leve', 5, 'leve'],
          ...Array.from({ length: 8 }, (_, i) => [[`Tiro ${i + 1}/8 — FORTE`, 1, 'forte'], ['Recuperação leve', 2, 'leve']]).flat(),
          ['Desaceleração', 5, 'leve']] } ] },
      corePlus ] },
  { day: 'Domingo', short: 'Dom', title: 'Recuperação ativa', kind: 'Bike leve + mobilidade', min: 40, color: 'd',
    blocks: [
      { title: 'Bike leve', note: 'Dia de movimento sem cobrança: é aqui que o músculo se reconstrói.', items: [
        { bike: true, title: 'Giro leve 20 min', segs: [['Pedal leve e confortável', 20, 'leve']] } ] },
      { title: 'Mobilidade', note: 'Segure cada posição respirando fundo. Nada deve doer.', items: [
        it('Cat_Stretch', 2, '10 movimentos', 0),
        it('Childs_Pose', 2, '30s', 0),
        it('Kneeling_Hip_Flexor', 2, '30s cada lado', 0),
        it('Ankle_On_The_Knee', 2, '30s cada lado', 0),
        it('Knee_Across_The_Body', 2, '30s cada lado', 0),
        it('Hug_Knees_To_Chest', 1, '40s', 0),
        it('Hamstring_Stretch', 2, '30s cada perna', 0),
        it('Standing_Gastrocnemius_Calf_Stretch', 2, '30s cada perna', 0) ] },
      { title: 'Diástase — só ativação', items: [
        it('Stomach_Vacuum', 3, '10 respirações (segure 10s)', 30),
        it('Pelvic_Tilt_Into_Bridge', 2, '12', 30) ] } ] },
];

const GUIDE = `
<div class="card warn"><h3>Antes de começar</h3>
<p>Este plano é um guia geral de treino e <b>não substitui avaliação profissional</b>. Com diástase e dor no quadril no pós-parto, o ideal é ter liberação médica e, se possível, uma avaliação com fisioterapeuta pélvica — ela mede a diástase e confirma quais exercícios de abdômen você já pode fazer.</p></div>

<div class="card"><h3>Como a semana funciona (7 dias, sem folga)</h3>
<p>Você treina todos os dias, mas <b>cada músculo descansa pelo menos 48 h</b> antes de ser exigido de novo — é no descanso que ele cresce:</p>
<ul><li><b>Seg e Qui</b> — superiores (costas, bíceps, ombros, tríceps)</li>
<li><b>Ter e Sex</b> — inferiores (coxas, glúteos, panturrilha, quadril)</li>
<li><b>Qua e Sáb</b> — bike + core + quadril</li>
<li><b>Dom</b> — bike leve e mobilidade (recuperação ativa)</li></ul>
<p>O protocolo de diástase aparece em todos os dias: frequência é o que fecha a diástase.</p></div>

<div class="card"><h3>Diástase: o que fazer e o que evitar</h3>
<p><b>Faça:</b> ativação do transverso, inclinação pélvica, ponte, dead bug, e solte o ar em todo esforço (ao levantar o halter, o bebê, ao subir do agachamento).</p>
<p><b>Evite por enquanto:</b> abdominal tradicional (crunch), sit-up, prancha frontal completa, elevação das duas pernas deitada e qualquer exercício em que a barriga forme um <b>"cone" ou abaulamento</b> na linha do meio.</p>
<p><b>Autoteste:</b> deitada, joelhos dobrados, levante só a cabeça e sinta com os dedos acima do umbigo quantos dedos cabem entre os músculos. Anote em <i>Progresso</i> a cada 2 semanas.</p>
<p><b>Para levantar da cama ou do chão:</b> vire de lado e empurre com os braços, em vez de subir "de frente".</p>
<p>Abdômen definido vem depois: primeiro fechar e fortalecer por dentro, depois reduzir gordura (bike + alimentação).</p></div>

<div class="card"><h3>Quadril no pós-parto</h3>
<p>Os exercícios de glúteo médio (abdução), ponte e coice estabilizam a bacia e costumam aliviar a dor. Regras:</p>
<ul><li>Desconforto muscular leve é normal; <b>dor aguda, pontada, ou dor que piora no dia seguinte não é</b> — reduza amplitude/carga ou pule o exercício.</li>
<li>Afundos e agachamento sumô são os que mais podem incomodar: comece sem peso.</li>
<li>Dor no púbis, na virilha ou que irradia pela perna merece avaliação.</li></ul></div>

<div class="card"><h3>Qual carga usar e como evoluir</h3>
<ul><li>Escolha um peso em que as <b>2 últimas repetições sejam difíceis</b>, mas ainda com boa técnica.</li>
<li>Quando fizer o número máximo de repetições em todas as séries por 2 treinos seguidos, <b>aumente a carga</b> (1–2 kg) ou acrescente 1 série.</li>
<li>Sem halter mais pesado? Desça em 3–4 segundos, faça pausa de 2 s embaixo ou reduza o descanso.</li>
<li>Anote o peso em cada exercício: o app lembra para o próximo treino.</li></ul></div>

<div class="card"><h3>Sinais para parar e procurar ajuda</h3>
<ul><li>Escape de urina, peso ou pressão na vagina durante o treino</li>
<li>Sangramento que volta ou aumenta</li>
<li>Tontura, dor no peito ou falta de ar fora do normal</li>
<li>Dor no quadril ou na lombar que não melhora em alguns dias</li></ul></div>

<div class="card"><h3>Para o resultado aparecer</h3>
<ul><li><b>Proteína</b> em todas as refeições (ovos, carnes, laticínios, leguminosas) — é o tijolo do músculo.</li>
<li><b>Água</b> e sono o quanto der — se estiver amamentando, não faça dieta restritiva sem orientação.</li>
<li>Não dá para perder gordura só da cintura: ela afina com músculo nos ombros/costas, transverso forte e redução de gordura geral.</li>
<li>Tire medidas a cada 2 semanas em vez de se pesar todo dia.</li></ul></div>

<p class="credit">Fotos dos exercícios: free-exercise-db (domínio público).</p>`;
