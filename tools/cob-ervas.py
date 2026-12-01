# Amplia a seção de ervas da Biblioteca do COB (cob/biblioteca.js): acrescenta fichas, o grupo de cada planta e o epíteto do Jardim de Hekate.
# Fontes de consulta das correspondências: Enciclopédia de Ervas Mágicas (Scott Cunningham) e Entering Hekate's Garden (Cyndi Brannen),
# ambos na Estante. Onde a fonte não dá planeta nem elemento, a ficha fica sem eles. A redação das fichas e os cuidados são do COB. Pode rodar mais de uma vez: regrava só o trecho "ervas:[ … ]".
import json, os, re, subprocess
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ARQ = os.path.join(RAIZ, 'cob', 'biblioteca.js')
txt = open(ARQ, encoding='utf-8').read()
atuais = json.loads(subprocess.run(['node', '-e', "const w={};require('vm').runInNewContext(require('fs').readFileSync(process.argv[1],'utf8'),{window:w});console.log(JSON.stringify(w.BIBLIOTECA.ervas))", ARQ], capture_output=True, text=True, check=True).stdout)

# grupo das 22 fichas que já existiam
GRUPO = {'rosa': 'flores', 'calendula': 'flores', 'jasmim': 'flores', 'eucalipto': 'arvores', 'mirra': 'resinas', 'olibano': 'resinas'}
# Epítetos de Hekate ligados a cada planta por Cyndi Brannen (nome | sentido dado pela autora)
HEKATE = {
 'manjericao': 'Basileia|Rainha', 'louro': 'Enodia|do Caminho', 'canela': 'Pyriboulos|Conselheira de Fogo', 'olibano': 'Amphiphaes|Iluminadora',
 'lavanda': 'Aregos|Auxiliadora', 'artemisia': 'Kleidoukhos|Guardiã das Chaves', 'mirra': 'Daeira|Conhecedora', 'hortela': 'Melinoe|Apaziguadora',
 'rosa': 'Anima Mundi|Alma do Mundo', 'alecrim': 'Ergatis|Energizadora', 'salvia': 'Lampadios|Guardiã',
}
E = 'ervas'; F = 'flores'; A = 'arvores'; R = 'resinas'; G = 'frutos'; V = 'venenosas'
def f(id, nome, cientifico, elemento, planeta, temas, usos, cuidado, grupo, hekate=None):
    d = {'id': id, 'nome': nome, 'cientifico': cientifico, 'elemento': elemento, 'planeta': planeta, 'temas': temas, 'usos': usos, 'cuidado': cuidado, 'grupo': grupo}
    if hekate: d['hekate'] = hekate
    if grupo == V: d['venenosa'] = True
    return d
ESTUDO = 'Planta de estudo, sem uso em banho, chá, defumação ou unguento. No altar, use uma imagem, um desenho ou o nome escrito.'
NOVAS = [
 # ---------- ervas e temperos ----------
 f('alho', 'Alho', 'Allium sativum', 'Fogo', 'Marte', ['proteção', 'afastar', 'coragem'], 'Trança pendurada na cozinha, dente no bolso em dias difíceis, casca queimada para limpar o ambiente. É a oferenda clássica das ceias de Hekate na encruzilhada.', 'Seguro como alimento. Tóxico para cães e gatos. Evite deixar o alho cru em contato demorado com a pele.', E, 'Propolos|Guia'),
 f('cebola', 'Cebola', 'Allium cepa', 'Fogo', 'Marte', ['proteção', 'limpeza', 'sonhos'], 'Meia cebola em um pires no cômodo para absorver o que pesa, trocada todo dia; casca queimada para chamar dinheiro.', 'Segura como alimento. Tóxica para cães e gatos. Descarte a cebola usada na limpeza: não vai para a panela.', E),
 f('erva-doce', 'Erva-doce', 'Pimpinella anisum', 'Ar', 'Júpiter', ['proteção', 'sono sem pesadelos', 'purificação'], 'Sementes em um saquinho dentro da fronha, chá antes de dormir, punhado no banho de limpeza.', 'Segura como tempero e chá. Evite grandes quantidades na gravidez e em caso de alergia a anis, funcho ou aipo.', E),
 f('funcho', 'Funcho', 'Foeniculum vulgare', 'Fogo', 'Mercúrio', ['proteção', 'clareza', 'quebrar amarras'], 'Ramos pendurados na porta e na janela, sementes na carteira, chá para ganhar coragem antes de uma conversa difícil.', 'Seguro como tempero. Evite o óleo essencial e as grandes doses na gravidez.', E, 'Rixipyle|Quebradora de Correntes'),
 f('endro', 'Endro', 'Anethum graveolens', 'Fogo', 'Mercúrio', ['proteção', 'dinheiro', 'amor'], 'Raminho na porta de casa, sementes no sachê de prosperidade, folhas no banho antes de um encontro.', 'Seguro como tempero. A seiva fresca pode deixar a pele mais sensível ao sol.', E),
 f('coentro', 'Coentro', 'Coriandrum sativum', 'Fogo', 'Marte', ['amor', 'paz no lar', 'vitalidade'], 'Sementes em sachê de amor, folhas na comida feita com intenção, punhado pendurado em casa para manter a paz.', 'Seguro como alimento. Algumas pessoas têm alergia.', E),
 f('cominho', 'Cominho', 'Cuminum cyminum', 'Fogo', 'Marte', ['proteção', 'fidelidade', 'guardar a casa'], 'Sementes misturadas ao sal espalhado na soleira, pitada no sachê que protege objetos de valor.', 'Seguro como tempero.', E),
 f('cardamomo', 'Cardamomo', 'Elettaria cardamomum', 'Água', 'Vênus', ['amor', 'encanto', 'calor'], 'Sementes moídas no café ou no vinho quente servido a quem se ama, vagens no sachê de atração.', 'Seguro como tempero.', E),
 f('noz-moscada', 'Noz-moscada', 'Myristica fragrans', 'Fogo', 'Júpiter', ['sorte', 'dinheiro', 'fidelidade'], 'Uma noz inteira no bolso ou na carteira como amuleto, pitada ralada sobre a vela verde.', 'Como tempero, só uma pitada. Em dose alta é tóxica e causa mal-estar sério. Não use na gravidez além do que vai na comida.', E),
 f('pimenta-do-reino', 'Pimenta-do-reino', 'Piper nigrum', 'Fogo', 'Marte', ['proteção', 'afastar', 'firmeza'], 'Grãos misturados ao sal grosso nos cantos da casa, pitada no sachê para afastar inveja.', 'Segura como tempero. Irrita os olhos e o nariz: não sopre nem queime em lugar fechado.', E),
 f('pimenta', 'Pimenta', 'Capsicum spp.', 'Fogo', 'Marte', ['quebrar feitiço', 'paixão', 'proteção'], 'Vaso de pimenteira na entrada de casa, pimentas secas em um fio atrás da porta.', 'Irrita a pele, os olhos e as mucosas. Lave as mãos depois de mexer e não use em banho.', E),
 f('salsa', 'Salsa', 'Petroselinum crispum', 'Ar', 'Mercúrio', ['proteção', 'purificação', 'vigor'], 'Banho de limpeza com folhas frescas, raminho no prato para proteger a comida e a conversa à mesa.', 'Segura como tempero. Evite o chá forte e o óleo na gravidez.', E),
 f('manjerona', 'Manjerona e orégano', 'Origanum majorana, O. vulgare', 'Ar', 'Mercúrio', ['alegria', 'proteção do lar', 'amor'], 'Um pouco em cada cômodo, trocado todo mês; na comida, para adoçar o humor da casa; no banho contra a tristeza.', 'Seguros como tempero. Use o óleo essencial sempre diluído.', E),
 f('tomilho', 'Tomilho', 'Thymus vulgaris', 'Água', 'Vênus', ['coragem', 'purificação', 'sono tranquilo'], 'Defumação antes de um ritual, raminho debaixo do travesseiro contra pesadelos, banho para renovar o ânimo.', 'Seguro como tempero. O óleo essencial irrita a pele: dilua bem e evite na gravidez.', E, 'Agia|Sagrada'),
 f('poejo', 'Poejo', 'Mentha pulegium', 'Fogo', 'Marte', ['paz', 'proteção', 'força'], 'Raminho no bolso em viagens, folhas em um pires para acalmar discussões em casa.', 'O óleo essencial é venenoso. Abortivo: não use na gravidez. Evite o chá forte e o uso em crianças.', E),
 f('capim-limao', 'Capim-limão', 'Cymbopogon citratus', 'Ar', 'Mercúrio', ['abrir caminhos', 'clareza', 'intuição'], 'Chá antes de consultar o oráculo, banho para limpar e clarear as ideias, touceira plantada perto da casa.', 'Seguro como chá. As folhas cortam: cuidado ao colher. Evite o excesso na gravidez.', E),
 f('curcuma', 'Cúrcuma', 'Curcuma longa', '', '', ['purificação', 'proteção', 'vitalidade'], 'Pitada na água com sal para purificar um espaço, círculo riscado no chão para proteção.', 'Segura como tempero. Mancha tecidos, bancadas e a pele.', E),
 f('acafrao', 'Açafrão', 'Crocus sativus', 'Fogo', 'Sol', ['alegria', 'abundância', 'visão'], 'Alguns fios na infusão que lava as mãos antes do ritual, na comida das festas, no saquinho de prosperidade.', 'Seguro como tempero, em poucos fios. Em grande quantidade é tóxico. Evite doses altas na gravidez.', E, 'Chrysopis|Dourada'),
 f('baunilha', 'Baunilha', 'Vanilla planifolia', 'Água', 'Vênus', ['amor', 'doçura', 'mente desperta'], 'Fava no pote de açúcar usado nos doces de amor, uma gota de extrato no pulso, vagem no sachê.', 'Segura como alimento. O extrato puro pode irritar a pele sensível.', E),
 f('babosa', 'Babosa', 'Aloe vera', 'Água', 'Lua', ['proteção', 'sorte', 'cuidado'], 'Vaso na entrada ou na cozinha para guardar a casa de acidentes, folha pendurada atrás da porta.', 'Use só o gel, e só na pele. A parte amarela junto da casca é um laxante forte: não ingira. Evite na gravidez.', E),
 f('urtiga', 'Urtiga', 'Urtica dioica', 'Fogo', 'Marte', ['proteção', 'devolver', 'coragem'], 'Folhas secas no sachê de proteção, punhado seco espalhado em volta da casa.', 'Os pelos da planta fresca queimam a pele: colha de luvas. Evite na gravidez.', E),
 f('confrei', 'Confrei', 'Symphytum officinale', 'Água', 'Saturno', ['viagem segura', 'dinheiro', 'firmeza'], 'Folha seca na mala ou na bolsa em viagens, raiz no sachê de dinheiro.', 'Não ingerir: faz mal ao fígado. Não use em pele ferida.', E),
 f('bardana', 'Bardana', 'Arctium lappa', 'Água', 'Vênus', ['proteção', 'limpeza', 'firmeza'], 'Raiz seca em um fio como amuleto, folhas no banho de limpeza do pescoço para baixo.', 'A planta fresca pode irritar a pele. Evite na gravidez.', E),
 f('dente-de-leao', 'Dente-de-leão', 'Taraxacum officinale', 'Ar', 'Júpiter', ['desejos', 'mensagens', 'adivinhação'], 'Soprar as sementes com um pedido, chá da raiz torrada antes da leitura do oráculo.', 'Seguro como alimento. Colha longe de ruas e de áreas com veneno. Pode dar alergia a quem tem alergia a margaridas.', E, 'Nyssa|Iniciadora'),
 f('mil-folhas', 'Mil-folhas', 'Achillea millefolium', 'Água', 'Vênus', ['coragem', 'amor duradouro', 'limpeza emocional'], 'Raminho no altar, flores secas no sachê do casal, banho para encerrar uma briga.', 'Evite na gravidez. Pode dar alergia a quem tem alergia a margaridas e deixar a pele sensível ao sol.', E, 'Paionios|Curadora'),
 f('verbena', 'Verbena', 'Verbena officinalis', 'Terra', 'Vênus', ['proteção', 'purificação', 'paz'], 'Água de verbena para aspergir a casa e o altar, raminho na porta, sachê para o sono.', 'Evite na gravidez. Não confunda com a erva-cidreira nem com o capim-limão.', E, 'Alkimos|Forte'),
 f('valeriana', 'Valeriana', 'Valeriana officinalis', 'Água', 'Vênus', ['sono', 'paz', 'proteção'], 'Raiz no sachê do travesseiro, pedacinho pendurado em casa para acalmar os ânimos.', 'Dá sono: não misture com álcool nem com calmantes, e não dirija depois do chá. Evite na gravidez.', E),
 f('agrimonia', 'Agrimônia', 'Agrimonia eupatoria', 'Ar', 'Júpiter', ['devolver', 'quebrar feitiço', 'sono'], 'Erva seca no sachê de proteção, punhado debaixo do travesseiro para um sono pesado e tranquilo.', 'Evite na gravidez e na amamentação. Pode deixar a pele sensível ao sol.', E, 'Ambrotos|Eterna'),
 f('damiana', 'Damiana', 'Turnera diffusa', 'Fogo', 'Marte', ['amor', 'desejo', 'alegria'], 'Folhas no sachê de atração, infusão para banhar as velas de um trabalho de amor.', 'Evite na gravidez, na amamentação e em caso de diabetes.', E, 'Erototokos|Portadora do Amor'),
 f('losna', 'Losna', 'Artemisia absinthium', 'Fogo', 'Marte', ['proteção', 'visão', 'chamar os mortos'], 'Raminho seco no altar dos ancestrais, punhado no sachê de proteção em viagens.', 'Não ingerir: em dose alta é tóxica. Evite na gravidez, na amamentação e em caso de epilepsia.', E),
 f('erva-de-sao-joao', 'Erva-de-são-joão', 'Hypericum perforatum', 'Fogo', 'Sol', ['proteção', 'força', 'alegria'], 'Ramo pendurado na janela, flores colhidas no solstício de verão e guardadas como amuleto.', 'O chá e as cápsulas mexem com muitos remédios, inclusive anticoncepcional e antidepressivo: fale antes com um profissional de saúde. Deixa a pele sensível ao sol.', E),
 f('tabaco', 'Tabaco', 'Nicotiana tabacum', 'Fogo', 'Marte', ['oferenda', 'purificação', 'respeito'], 'Folhas ou fumo de corda como oferenda aos espíritos e aos ancestrais, punhado deixado na terra em agradecimento.', 'Venenoso se ingerido, e a fumaça faz mal. Use como oferenda, longe de crianças e de animais.', E),
 f('erva-mate', 'Erva-mate', 'Ilex paraguariensis', '', '', ['amizade', 'fidelidade', 'partilha'], 'Mate ou chimarrão dividido para selar amizade e acordo, punhado na oferenda à terra.', 'Tem cafeína. Não tome fervendo.', E),
 f('hibisco', 'Hibisco', 'Hibiscus sabdariffa', 'Água', 'Vênus', ['amor', 'desejo', 'adivinhação'], 'Chá vermelho nos ritos de amor, flores no banho de atração, pétalas em uma tigela com água para ler os sinais.', 'O chá baixa a pressão. Evite na gravidez.', E),
 f('maracuja', 'Maracujá', 'Passiflora spp.', 'Água', 'Vênus', ['paz', 'sono', 'amizade'], 'Flor ou folha em casa para acalmar os ânimos, folhas no sachê do travesseiro.', 'O chá das folhas dá sono: não misture com calmantes. Evite na gravidez.', E),
 f('patchouli', 'Patchouli', 'Pogostemon cablin', 'Terra', 'Saturno', ['dinheiro', 'fertilidade', 'desejo'], 'Folhas na carteira e no caixa, óleo diluído na vela verde, terra de patchouli nos trabalhos de prosperidade.', 'Use o óleo essencial sempre diluído.', E),
 f('samambaia', 'Samambaia', 'Pteridium aquilinum e outras', 'Ar', 'Mercúrio', ['proteção', 'chuva', 'sonhos'], 'Vaso na varanda para proteger a casa, folha seca debaixo do travesseiro para sonhar com respostas.', 'Não ingerir: o broto e as folhas são tóxicos.', E),
 f('hera', 'Hera', 'Hedera helix', 'Água', 'Saturno', ['proteção', 'fidelidade', 'laços'], 'Hera crescendo no muro para guardar a casa, raminho trançado em um trabalho de união.', 'As folhas e as bagas são tóxicas e a seiva irrita a pele. Não ingerir. Longe de crianças e de animais.', E),
 f('bambu', 'Bambu', 'Bambusa vulgaris', '', '', ['sorte', 'proteção', 'desejos'], 'Pedido gravado em um pedaço de bambu e enterrado em lugar quieto, touceira perto de casa, sino de vento de bambu.', 'As farpas cortam. O broto cru não é comestível.', E),
 f('musgo', 'Musgo', 'Sphagnum e outros', 'Terra', 'Júpiter', ['sorte', 'absorver', 'ancestralidade'], 'Forro do sachê e do boneco, para absorver e guardar a intenção das outras ervas; punhado no altar da terra.', 'Colha pouco e nunca de árvores vivas nem de áreas protegidas. Não ingerir.', E, 'Presbeia|Anciã'),
 f('algas', 'Algas marinhas', 'Fucus vesiculosus e outras', 'Água', 'Lua', ['abundância', 'proteção em viagens', 'firmeza'], 'Alga seca na oferenda ao mar, infusão para lavar o chão do comércio e chamar clientes.', 'Ricas em iodo: quem tem problema de tireoide não deve ingerir. Evite na gravidez.', E, 'Einalia|Rainha das Profundezas'),
 f('escutelaria', 'Escutelária', 'Scutellaria lateriflora', 'Água', 'Saturno', ['fidelidade', 'compromisso', 'paz'], 'Erva seca no sachê de um compromisso, nó de fita com a erva para firmar uma promessa.', 'Dá sono: não misture com calmantes. Evite na gravidez e na amamentação.', E, 'Arkyia|que Enreda'),
 f('cimicifuga', 'Cimicífuga', 'Actaea racemosa', 'Fogo', 'Marte', ['coragem', 'proteção', 'revelações'], 'Raiz seca no sachê de coragem, pedacinho no altar antes de um trabalho de visão.', 'Não use na gravidez nem na amamentação. Faz mal a quem tem problema de fígado.', E, 'Erannos|Amável'),
 f('dictamo', 'Dictamo-de-creta', 'Origanum dictamnus', 'Água', 'Vênus', ['viagem do espírito', 'manifestação', 'cura'], 'Erva seca no incenso de meditação e nos trabalhos de sonho.', 'Evite na gravidez. É planta rara de Creta: compre de cultivo, nunca de coleta.', E, 'Pandoteira|Doadora de Tudo'),
 # ---------- flores ----------
 f('girassol', 'Girassol', 'Helianthus annuus', 'Fogo', 'Sol', ['alegria', 'desejos', 'verdade'], 'Flor no altar do Sol, sementes comidas com um pedido, girassóis plantados para trazer sorte à casa.', 'Seguro. O pólen pode dar alergia.', F),
 f('violeta', 'Violeta', 'Viola odorata', 'Água', 'Vênus', ['paz', 'amor', 'proteção'], 'Flores no banho de amor, vaso na janela, folha no sapato como amuleto.', 'A violeta-africana dos vasos é outra planta. As raízes e as sementes da violeta verdadeira não se comem.', F),
 f('lirio', 'Lírio', 'Lilium spp.', 'Água', 'Lua', ['proteção', 'pureza', 'quebrar encanto'], 'Flor no altar, lírio plantado no jardim para guardar a casa.', 'Muito tóxico para gatos, até o pólen. Não ingerir.', F),
 f('lotus', 'Lótus', 'Nelumbo nucifera', 'Água', 'Lua', ['abertura', 'espiritualidade', 'proteção'], 'Imagem ou flor no altar de meditação, pétalas na tigela de água consagrada.', 'Sem cuidados especiais. Compre de cultivo.', F),
 f('gardenia', 'Gardênia', 'Gardenia jasminoides', 'Água', 'Lua', ['paz', 'amor', 'espiritualidade'], 'Flor fresca no altar e no quarto de quem precisa de sossego, pétalas no banho de paz.', 'Não ingerir. Os frutos são tóxicos para animais.', F),
 f('crisantemo', 'Crisântemo', 'Chrysanthemum spp.', 'Fogo', 'Sol', ['proteção', 'ancestrais', 'longevidade'], 'Flores no altar dos mortos e no jardim, para guardar a casa.', 'A planta pode irritar a pele. Tóxica para cães e gatos.', F),
 f('cravo', 'Cravo', 'Dianthus caryophyllus', 'Fogo', 'Sol', ['força', 'proteção', 'vitalidade'], 'Flor vermelha no altar para pedir força, pétalas no sachê de proteção.', 'Pode irritar a pele sensível. Não ingerir.', F),
 f('papoula', 'Papoula', 'Papaver rhoeas', 'Água', 'Lua', ['sonhos', 'ancestrais', 'renascimento'], 'Sementes culinárias na oferenda aos mortos e no pão das festas, flor seca ou imagem no altar dos sonhos.', 'Use só as sementes de cozinha ou a imagem da flor. A papoula-dormideira tem cultivo proibido no Brasil e seu látex é uma droga perigosa.', F, 'Aidonaea|Senhora do Submundo'),
 f('aster', 'Áster', 'Aster spp.', 'Água', 'Vênus', ['bênção', 'gentileza', 'amor revelado'], 'Flores na oferenda e no altar, ramo dado de presente para abençoar uma casa.', 'Sem cuidados especiais. O pólen pode dar alergia.', F, 'Pantrophos|Nutridora'),
 # ---------- árvores ----------
 f('cedro', 'Cedro', 'Cedrus spp.', 'Fogo', 'Sol', ['purificação', 'proteção', 'prosperidade'], 'Lasca de madeira na carteira, defumação para limpar a casa, raminho pendurado na porta.', 'Evite o óleo essencial e a defumação na gravidez.', A),
 f('cipreste', 'Cipreste', 'Cupressus sempervirens', 'Terra', 'Saturno', ['luto', 'conforto', 'longevidade'], 'Raminho no altar dos mortos e nas despedidas, madeira no amuleto de quem atravessa uma perda.', 'Use o óleo essencial diluído e evite na gravidez.', A),
 f('pinheiro', 'Pinheiro', 'Pinus spp.', 'Ar', 'Marte', ['recomeço', 'proteção', 'prosperidade'], 'Pinhas no altar e na porta, agulhas queimadas para limpar a casa no inverno, resina no incenso.', 'A resina pode irritar a pele. Evite a defumação se você tem asma.', A, 'Ekdotis|Doadora'),
 f('zimbro', 'Zimbro', 'Juniperus communis', 'Fogo', 'Sol', ['proteção', 'afastar o mal', 'coragem'], 'Bagas no sachê de proteção, raminho na porta, defumação para limpar a casa.', 'Evite na gravidez e em caso de problema nos rins. Não ingira as bagas por conta própria.', A, 'Triformis|Triforme'),
 f('carvalho', 'Carvalho', 'Quercus spp.', 'Fogo', 'Sol', ['força', 'sabedoria', 'ancestrais'], 'Bolota no bolso como amuleto de sorte e de proteção, folhas no altar, pedaço de madeira na varinha.', 'As bolotas cruas não se comem. A casca pode irritar a pele.', A, 'Kyria|Soberana'),
 f('oliveira', 'Oliveira', 'Olea europaea', 'Fogo', 'Sol', ['paz', 'consagração', 'prosperidade'], 'Azeite para ungir velas, ferramentas e a porta de casa, ramo no altar, folhas no banho de paz.', 'Segura. O azeite deixa a vela mais inflamável: use pouco.', A, 'Pasikratea|Rainha Universal'),
 f('sabugueiro', 'Sabugueiro', 'Sambucus nigra', 'Água', 'Vênus', ['proteção', 'prosperidade', 'sono'], 'Flores no sachê e no banho, galho na porta para guardar a casa.', 'As folhas, a casca e os frutos crus são tóxicos. Use só as flores.', A),
 f('salgueiro', 'Salgueiro', 'Salix alba', 'Água', 'Lua', ['intuição', 'amor', 'luto'], 'Galhos flexíveis para amarrar a vassoura e trançar coroas, varinha para os trabalhos da Lua.', 'A casca tem uma substância parente da aspirina: quem tem alergia a ela não deve tomar o chá.', A),
 f('betula', 'Bétula', 'Betula pendula', 'Água', 'Vênus', ['purificação', 'recomeço', 'firmeza'], 'Galhos na vassoura de limpeza ritual, casca para escrever um pedido.', 'Tire só a casca que já se soltou, nunca da árvore viva. O pólen dá alergia em muita gente.', A, 'Despoina|Senhora'),
 f('nogueira', 'Nogueira', 'Juglans regia', 'Fogo', 'Sol', ['mente clara', 'sabedoria', 'desejos'], 'Noz no altar antes de estudar, casca guardando um pedido escrito.', 'Quem tem alergia a nozes deve evitar. A casca verde mancha a pele.', A, 'Noeros|Sábia'),
 # ---------- resinas e incensos ----------
 f('benjoim', 'Benjoim', 'Styrax benzoin', 'Ar', 'Sol', ['purificação', 'prosperidade', 'encruzilhada'], 'Resina no carvão para limpar a casa e abrir os trabalhos; fixa e fortalece qualquer mistura de incenso.', 'Queime em lugar ventilado, pouco de cada vez. Pode incomodar quem tem asma.', R, 'Tetraoditis|Guardiã das Encruzilhadas'),
 f('canfora', 'Cânfora', 'Cinnamomum camphora', 'Água', 'Lua', ['limpeza', 'clareza', 'adivinhação'], 'Pedrinha em um pires com água nos cantos da casa, tablete no altar antes da leitura do oráculo.', 'Tóxica se ingerida, mesmo em pouca quantidade. Mantenha longe de crianças e de animais. Evite na gravidez.', R),
 f('copal', 'Copal', 'Bursera spp.', 'Fogo', 'Sol', ['purificação', 'amor', 'oferenda'], 'Resina no carvão para limpar o espaço e honrar os ancestrais.', 'Queime em lugar ventilado.', R),
 f('sangue-de-dragao', 'Sangue-de-dragão', 'Daemonorops draco', 'Fogo', 'Marte', ['proteção', 'força', 'potência'], 'Pitada no incenso para reforçar qualquer trabalho, tinta para selos e pedidos escritos.', 'Não ingerir. Mancha de vermelho. Queime em lugar ventilado.', R),
 f('sandalo', 'Sândalo', 'Santalum album', 'Água', 'Lua', ['espiritualidade', 'proteção', 'desejos'], 'Incenso de meditação, pó com um pedido escrito queimado no carvão.', 'A árvore está ameaçada: prefira o sândalo de cultivo. Use o óleo essencial diluído.', R),
 # ---------- frutos e grãos ----------
 f('limao', 'Limão', 'Citrus limon', 'Água', 'Lua', ['purificação', 'amizade', 'amor'], 'Suco na água que lava objetos e amuletos, cascas no banho de limpeza, limão com cravos como amuleto.', 'O suco na pele e depois o sol causam queimadura e mancha. Enxágue bem depois do banho.', G),
 f('laranja', 'Laranja', 'Citrus sinensis', 'Fogo', 'Sol', ['alegria', 'sorte', 'dinheiro'], 'Cascas secas no sachê de prosperidade e no incenso, flores no banho de amor.', 'Segura. O óleo da casca deixa a pele sensível ao sol.', G),
 f('maca', 'Maçã', 'Malus domestica', 'Água', 'Vênus', ['amor', 'cura', 'sabedoria'], 'Maçã cortada ao meio, com a estrela à mostra, no altar; oferenda de Samhain; partilhada com quem se ama.', 'Segura. As sementes não se comem.', G),
 f('coco', 'Coco', 'Cocos nucifera', 'Água', 'Lua', ['purificação', 'proteção', 'pureza'], 'Água de coco para lavar a cabeça e o altar, coco seco como oferenda.', 'Seguro como alimento.', G),
 f('cana-de-acucar', 'Cana-de-açúcar', 'Saccharum officinarum', 'Água', 'Vênus', ['amor', 'doçura', 'adoçar'], 'Açúcar e melado nos trabalhos de adoçar, pedaço de cana na oferenda.', 'Segura como alimento.', G),
 f('roma', 'Romã', 'Punica granatum', 'Fogo', 'Mercúrio', ['fertilidade', 'riqueza', 'submundo'], 'Sementes contadas com um desejo, casca seca no incenso de prosperidade, fruto no altar de Perséfone e de Hekate.', 'O fruto é seguro. Não ingira a casca do tronco nem a da raiz.', G, 'Persephone|Destruidora'),
 f('uva', 'Uva e videira', 'Vitis vinifera', 'Água', 'Lua', ['fartura', 'celebração', 'fertilidade'], 'Vinho ou suco de uva na libação, cacho no altar da colheita, folhas na magia do jardim.', 'Segura como alimento. Uvas e passas são tóxicas para cães.', G),
 f('figo', 'Figo', 'Ficus carica', 'Fogo', 'Júpiter', ['fertilidade', 'amor', 'adivinhação'], 'Figo fresco ou seco na oferenda, folha para escrever uma pergunta: se ela demora a secar, o sinal é bom.', 'O leite da figueira queima e mancha a pele exposta ao sol. Não use as folhas em banho.', G),
 f('trigo', 'Trigo', 'Triticum spp.', 'Terra', 'Vênus', ['fartura', 'dinheiro', 'colheita'], 'Ramo de espigas atrás da porta, grãos no altar da colheita, pão feito com intenção.', 'Seguro como alimento. Contém glúten.', G),
 f('arroz', 'Arroz', 'Oryza sativa', 'Ar', 'Sol', ['fartura', 'proteção', 'bênção'], 'Pote de arroz com uma moeda na cozinha, punhado jogado como bênção, grãos no sachê de dinheiro.', 'Seguro como alimento. Não coma cru.', G),
 f('milho', 'Milho', 'Zea mays', 'Terra', 'Vênus', ['fartura', 'proteção', 'sorte'], 'Espiga seca pendurada em casa, grãos no altar da colheita, pipoca como oferenda.', 'Seguro como alimento.', G, 'Pammetor|Mãe de Tudo'),
 # ---------- plantas venenosas: só para estudo ----------
 f('aconito', 'Acônito', 'Aconitum napellus', 'Água', 'Saturno', ['limiar', 'morte e vida', 'respeito'], ESTUDO + ' Na mitologia grega, nasceu da baba de Cérbero.', 'Mortal. O veneno passa pela pele: não toque, não cultive ao alcance de crianças e de animais.', V, 'Thanategos|Portadora da Morte'),
 f('mandragora', 'Mandrágora', 'Mandragora officinarum', 'Fogo', 'Mercúrio', ['proteção', 'bruxaria', 'raiz de poder'], ESTUDO + ' A raiz em forma de gente é o amuleto mais famoso da bruxaria europeia.', 'Venenosa em todas as partes. Não ingerir, não queimar, não passar na pele.', V, 'Borborophorba|Devoradora da Imundície'),
 f('beladona', 'Beladona', 'Atropa belladonna', 'Água', 'Saturno', ['visão', 'sombra', 'encanto'], ESTUDO + ' É uma das plantas dos antigos unguentos das bruxas.', 'Mortal. As bagas parecem frutinhas doces e são muito perigosas para crianças.', V),
 f('trombeta', 'Trombeta', 'Datura stramonium, Brugmansia spp.', 'Água', 'Saturno', ['quebrar feitiço', 'sono', 'delírio'], ESTUDO + ' Cresce em terrenos baldios e jardins do Brasil.', 'Venenosa em todas as partes. Causa delírio, e a intoxicação pode matar. Nunca use em chá nem em fumo.', V),
 f('cicuta', 'Cicuta', 'Conium maculatum', 'Água', 'Saturno', ['fim', 'silêncio', 'limite'], ESTUDO + ' Foi o veneno dado a Sócrates.', 'Mortal. Parece salsa e cenoura-brava: nunca colha plantas desse tipo na natureza para comer.', V),
 f('meimendro', 'Meimendro', 'Hyoscyamus niger', 'Água', 'Saturno', ['visão', 'oráculo', 'os mortos'], ESTUDO + ' Na Antiguidade, foi ligado aos oráculos e aos ritos dos mortos.', 'Venenoso em todas as partes. Não ingerir, não queimar.', V),
 f('dedaleira', 'Dedaleira', 'Digitalis purpurea', 'Água', 'Vênus', ['proteção', 'segredo', 'astúcia'], ESTUDO + ' No jardim, só para ser olhada: na tradição, guarda a casa.', 'Mortal: age no coração. Toda a planta é venenosa, inclusive a água do vaso.', V, 'Daidalos|Engenhosa'),
 f('teixo', 'Teixo', 'Taxus baccata', 'Água', 'Saturno', ['morte e renascimento', 'ancestrais', 'eternidade'], ESTUDO + ' É a árvore dos cemitérios antigos da Europa.', 'Mortal: folhas, casca e sementes são venenosas.', V),
 f('mamona', 'Mamona', 'Ricinus communis', '', '', ['proteção', 'afastar', 'limite'], ESTUDO + ' Na tradição, as sementes afastam o mau-olhado; é comum em terrenos e quintais do Brasil.', 'Mortal: poucas sementes mastigadas matam. Não use as sementes em colares nem em amuletos.', V),
 f('espirradeira', 'Espirradeira', 'Nerium oleander', 'Terra', 'Saturno', ['amor', 'perigo', 'limite'], ESTUDO + ' É muito plantada em jardins e calçadas.', 'Mortal em todas as partes, e a fumaça da queima também envenena. Não use em banho, chá nem defumação.', V),
]
ids = [e['id'] for e in atuais if e['id'] not in {n['id'] for n in NOVAS}]
base = []
for e in atuais:
    if e['id'] not in ids: continue          # ficha que este script acrescenta: vale a versão daqui
    e = {k: e[k] for k in ('id', 'nome', 'cientifico', 'elemento', 'planeta', 'temas', 'usos', 'cuidado')}
    e['grupo'] = GRUPO.get(e['id'], E)
    if e['id'] in HEKATE: e['hekate'] = HEKATE[e['id']]
    base.append(e)
todas = base + NOVAS
assert len({e['id'] for e in todas}) == len(todas), 'id repetido'
for e in NOVAS:
    assert len(e['temas']) == 3 and e['cuidado'] and e['usos'] and e['cientifico'], e['id']
def js(v):
    if isinstance(v, bool): return 'true'
    if isinstance(v, list): return '[' + ','.join(js(x) for x in v) + ']'
    return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
linhas = [' {' + ','.join(f'{k}:{js(v)}' for k, v in e.items()) + '}' for e in todas]
novo = 'ervas:[\n' + ',\n'.join(linhas) + '\n],'
ini = txt.index('ervas:['); fim = txt.index('cristais:[')
txt = txt[:ini] + novo + '\n\n' + txt[fim:]
open(ARQ, 'w', encoding='utf-8').write(txt)
from collections import Counter
print(len(todas), 'ervas', dict(Counter(e['grupo'] for e in todas)), 'com epíteto:', sum(1 for e in todas if e.get('hekate')))
