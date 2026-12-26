// Grimório Arcano — carta do dia e pergunta do dia (leitura divinatória: o que a carta avisa e aconselha).
// Compartilhado entre o app (index.html) e a função de lembrete por e-mail (netlify/functions/lembrete-diario.mjs),
// para os dois sortearem sempre a mesma carta e a mesma pergunta no mesmo dia.
(function(root){
  const PERGUNTAS_DIA=[
    'O que esta carta avisa sobre o seu dia? Anote agora e confira à noite.',
    'Que acontecimento do dia esta carta pode estar anunciando?',
    'Se esta carta fosse a resposta para a sua pergunta de hoje, qual seria a resposta?',
    'Que pessoa do seu dia esta carta descreve?',
    'Que conselho esta carta dá para hoje?',
    'Em que área esta carta fala mais alto hoje: amor, dinheiro ou espiritualidade?',
    'O que esta carta pede que você evite hoje?',
    'O que esta carta favorece hoje?',
    'Direita ou invertida: qual dos dois sentidos combina mais com o seu momento?',
    'Que notícia ou encontro esta carta pode trazer?',
    'Esta carta fala de algo que chega, de algo que fica ou de algo que vai embora?',
    'Qual palavra-chave desta carta você quer conferir no fim do dia?',
    'Se uma consulente tirasse esta carta hoje, o que você diria a ela?',
    'O que esta carta mostra sobre a semana que vem pela frente?'
  ];
  // FNV-1a de 32 bits: estável em qualquer máquina
  function hashDia(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
  // dia no formato AAAA-MM-DD; totalCartas = 78
  const indiceCarta = (dia,totalCartas) => hashDia('carta:'+dia)%totalCartas;
  const perguntaDoDia = dia => PERGUNTAS_DIA[hashDia('pergunta:'+dia)%PERGUNTAS_DIA.length];
  root.GA_DIARIO={PERGUNTAS_DIA,hashDia,indiceCarta,perguntaDoDia};
})(typeof window!=='undefined'?window:globalThis);
