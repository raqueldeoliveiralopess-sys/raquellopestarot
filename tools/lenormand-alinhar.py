# Alinha lenormand/cartas.js à escola europeia ensinada por Odete Lopes Mazza: polaridade, ritmo, tempo, outros nomes e algumas ênfases.
# As atribuições seguem a autora; a redação é do app. Lê e regrava o próprio cartas.js (uma ficha por linha, em JSON).
import json, re
import os
ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lenormand', 'cartas.js')
linhas = open(ARQ, encoding='utf-8').read().split('\n')
ini = linhas.index('window.LENORMAND_CARTAS=[')
cartas = [json.loads(l.rstrip(',')) for l in linhas[ini+1:] if l.startswith('{')]
assert [c['n'] for c in cartas] == list(range(1, 37))

AJUSTES = {
    5: {'palavras': ['Vitalidade', 'Raízes', 'Crescimento', 'Tempo longo', 'Firmeza'],
        'essencia': 'A Árvore fala da vida que se sustenta: a vitalidade, as condições em que a pessoa vive e o que cresce devagar e cria raízes. Na tradição europeia, é ela que mostra como anda o bem-estar do assunto que toca. Indica firmeza e paciência, e o que ela alcança tende a durar.'},
    7: {'palavras': ['Traição', 'Engano', 'Complicação', 'Rivalidade', 'Astúcia'],
        'essencia': 'A Serpente é um aviso: pede atenção a pessoas e situações. Na tradição, fala de traição, engano e manipulação, de alguém que age por interesse e nem sempre às claras. Indica também complicações e desvios no caminho, e a inteligência estratégica de quem sabe esperar.'},
    11: {'palavras': ['Conflito', 'Discussão', 'Repetição', 'Disciplina', 'Limpeza'],
         'essencia': 'O Chicote fala de atrito: discussões, cobranças e críticas que se repetem. Indica tensão acumulada, punição e regras impostas. Na escola europeia a carta se chama a Vassoura e o Chicote, e a vassoura lembra o outro lado: limpar, afastar e pôr ordem.'},
    12: {'palavras': ['Conversa', 'Agitação', 'Preocupações', 'Telefonemas', 'Encontros breves'],
         'essencia': 'Os Pássaros falam das pequenas preocupações do dia a dia e de tudo o que se diz em voz alta: conversas, telefonemas, recados, comentários. Indicam agitação e nervosismo passageiros, que só pesam quando há cartas difíceis por perto. Mostram onde há burburinho.'},
    15: {'palavras': ['Força', 'Proteção', 'Autoridade', 'Posses', 'Economias'],
         'essencia': 'O Urso traz força, presença e capacidade de sustentar. Fala de quem tem poder na situação e também do que a pessoa possui e guarda: bens, reservas e economias. Dependendo das cartas vizinhas, essa força ampara ou pesa, cuidando ou controlando.'},
    23: {'palavras': ['Desgaste', 'Perda', 'Roubo', 'Preocupação', 'Redução']},
}
ACRESCENTA = {
    14: {'trabalho': 'Na escola de Odete Lopes Mazza, é também a carta do trabalho extra, feito por necessidade além do emprego principal.'},
    23: {'essencia': 'Na tradição, é também a carta do roubo e do que some sem aviso.'},
}
POSITIVAS = {2, 9, 13, 16, 18, 24, 30, 31, 32}
NEGATIVAS = {6, 7, 8, 10, 11, 14, 21, 23, 36}
VELOZES = {1, 2, 6, 9, 10, 11, 12, 17, 27, 33, 34}
LENTAS = {3, 5, 13, 15, 16, 18, 26}
PARADAS = {4, 8, 19, 21, 30, 35, 36}
OUTROS = {9: 'O Ramo de Flores', 11: 'A Vassoura e o Chicote', 12: 'As Corujas', 17: 'As Cegonhas', 20: 'O Parque', 27: 'O Envelope'}
TEMPO = {
 1: 'Rápido: de um a dez dias. Indica também um fim de semana ou um passeio curto. Uma carta parada ao lado, como a Montanha ou a Âncora, empurra o prazo para a frente.',
 2: 'Curto e de surpresa: entre dois e quatro dias.',
 3: 'Longo: de três meses a três anos. Com o Trevo ao lado, a espera encurta. Também marca um período de férias.',
 4: 'Algo que dura muito tempo. No dia, é a hora da pausa e do descanso.',
 5: 'Muito longo: um ano ou mais, em crescimento lento.',
 6: 'Data incerta: contratempos atrasam o que estava marcado, mas a fase é passageira. Estação: outono, tempo de chuva.',
 7: 'Demorado: as complicações criadas por outras pessoas alongam o prazo.',
 8: 'Sem prazo: fala do que acabou de vez. Depois de uma carta de estação ou de parte do dia, marca o fim dela.',
 9: 'Curta duração. Pode apontar a data de uma celebração. Estação: primavera.',
 10: 'De repente, sem aviso. Também marca um prazo que vence. Estação: outono.',
 11: 'Muito rápido, e algo que se repete. Dobra o tempo da carta vizinha: com a Árvore, dois anos.',
 12: 'Breve e rápido. No dia, o crepúsculo e a noite. Como o Chicote, dobra o tempo da carta ao lado.',
 13: 'Agora, olhando para a frente. Marca o começo do dia, da semana, do mês, da estação ou do ano.',
 14: 'Dia ou hora errada: o momento ainda não é este. Pede espera e observação.',
 15: 'Longo: de semanas a muitos anos.',
 16: 'No futuro. No dia, a noite. Estação: outono ou inverno, tempo fresco.',
 17: 'Três, seis ou nove meses. Marca a virada de uma estação ou de um período.',
 18: 'Muito tempo: algo que dura.',
 19: 'Longo prazo.',
 20: 'Cerca de três meses. Pode marcar a data de um evento ou de um passeio. No dia, a hora do almoço.',
 21: 'Atraso ou adiamento: por enquanto, parado.',
 22: 'Ainda sem data: a questão está em avaliação e espera uma decisão.',
 23: 'Atraso e tempo perdido. Marca o meio do dia, da semana, do mês ou da estação, e encurta o prazo da carta que vem à sua frente.',
 24: 'Longo tempo.',
 25: 'Data fixa ou combinada, como a de um contrato, ou uma data comemorativa que se repete.',
 26: 'No futuro, em data ainda desconhecida.',
 27: 'Em breve: de um a quinze dias.',
 28: 'Sem tempo próprio. As cartas vizinhas mostram o que a pessoa faz pelo assunto: cartas de movimento indicam realização próxima; cartas lentas ou paradas, demora.',
 29: 'Sem tempo próprio. As cartas vizinhas mostram o que a pessoa faz pelo assunto: cartas de movimento indicam realização próxima; cartas lentas ou paradas, demora.',
 30: 'Muito tempo. Estação: inverno. Liga-se também às festas de fim de ano e à Páscoa.',
 31: 'Um dia inteiro ou um ano inteiro. No dia, do nascer do sol ao meio-dia. Estação: verão.',
 32: 'Um ciclo da Lua: 28 dias. No dia, o entardecer e a noite.',
 33: 'A data é de quem consulta: depende da sua decisão.',
 34: 'Sem prazo próprio. Liga-se à época das chuvas.',
 35: 'Longo período.',
 36: 'De duas a três semanas, às vezes bem mais, conforme o assunto e as cartas vizinhas.',
}
ORDEM = ['n', 'nome', 'outros', 'naipe', 'tipo', 'ritmo', 'palavras', 'essencia', 'nucleo', 'qualifica', 'amor', 'trabalho', 'dinheiro',
         'pessoa', 'tempo', 'conselho', 'atencao', 'combos', 'casa', 'simbolo', 'img']
saida = []
for c in cartas:
    n = c['n']
    c.update(AJUSTES.get(n, {}))
    for campo, frase in ACRESCENTA.get(n, {}).items():
        if frase not in c[campo]: c[campo] = c[campo].rstrip() + ' ' + frase
    c['tipo'] = 'favorável' if n in POSITIVAS else 'desafiadora' if n in NEGATIVAS else 'neutra'
    c['tempo'] = TEMPO[n]
    c['ritmo'] = 'veloz' if n in VELOZES else 'lenta' if n in LENTAS else 'parada' if n in PARADAS else ''
    c['outros'] = OUTROS.get(n, '')
    assert len(c['palavras']) == 5 and len(c['combos']) == 3
    saida.append({k: c[k] for k in ORDEM})
cab = [l for l in linhas[:ini] if 'tipo (polaridade)' not in l]
pos = next(i for i, l in enumerate(cab) if l.startswith('// combos:'))
cab.insert(pos, '// tipo (polaridade), ritmo (veloz, lenta, parada), tempo e outros (nomes da escola europeia) seguem Odete Lopes Mazza; a redação é do app.')
txt = '\n'.join(cab + ['window.LENORMAND_CARTAS=['] + [json.dumps(c, ensure_ascii=False, separators=(',', ':')) + (',' if i < 35 else '') for i, c in enumerate(saida)] + ['];']) + '\n'
open(ARQ, 'w', encoding='utf-8').write(txt)
print('ok', len(txt))
