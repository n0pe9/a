// Textos da história: cartas extraviadas, conversas e finais.
// Trama: a Bostal era uma empresa de entregas que descobriu os portais perdendo encomendas.
// Valdir Pavio, ex-carteiro, foi congelado até lembrar onde deixou a última carta.
const Story = {
  letters: [
    { id: 'l1', at: [-3.2, 0.36, 4.9], title: 'CARTA EXTRAVIADA 1', sub: 'Memorando interno · 1988', body: [
      'A Bostal Entregas comunica: ontem uma encomenda chegou ANTES de ser postada. O cliente reclamou mesmo assim.',
      'No lugar onde a caixa sumiu ficou um buraco azul. No lugar onde apareceu, um buraco laranja. O estagiário entrou no azul para "dar uma olhada".',
      'A partir de hoje não somos mais uma empresa de entregas. Somos uma empresa de ciência. O prazo continua sendo de 3 a 400 dias úteis.',
      'P.S.: se alguém achar o estagiário, ele está com a chave do banheiro.'] },
    { id: 'l2', at: [7, 3, -27], title: 'CARTA EXTRAVIADA 2', sub: 'Ficha da Voluntária 01', body: [
      'Nome: Dóris Meireles. Cargo: atendente do guichê 1. Motivo da participação: "disseram que era rapidinho".',
      'A pesquisa de satisfação durou onze anos. A voluntária respondeu TODAS as perguntas. Ninguém tinha previsto isso. O sistema aprendeu a falar com a voz dela e a suspirar com a alma dela.',
      'Resultado: a atendente foi promovida a prédio.',
      'Observação: por falta de verba, o BOSTAL 1 foi encerrado. O próximo voluntário será o 2. Que seja alguém de quem ninguém vá sentir falta.'] },
    { id: 'l3', at: [-6, 0, -47], title: 'CARTA EXTRAVIADA 3', sub: 'Processo disciplinar · matrícula 0002', body: [
      'Funcionário: Valdir Pavio, carteiro, 22 anos de casa. 614.000 entregas. Nenhum elogio registrado, porque o formulário de elogio nunca foi impresso.',
      'Ocorrência: UMA carta não entregue. O funcionário alega que "ia entregar depois do almoço". O almoço foi em 1998.',
      'Punição: suspensão. O RH entendeu "suspensão criogênica". O RH não volta atrás, porque teria que preencher outro formulário.',
      'Ele só sai quando lembrar onde deixou a carta.'] },
    { id: 'l4', at: [0, 0.83, -56.6], title: 'CARTA EXTRAVIADA 4', sub: 'Ata da reunião sobre a ata da reunião', body: [
      'Pauta única: a Dóris quer pedir demissão.',
      'O jurídico esclareceu que o pedido foi enviado por carta, a carta não chegou, e o que não chega não existe. Aplausos.',
      'Enquanto a carta não for entregue, a Dóris continua sendo o prédio, sem férias, sem salário e sem corpo.',
      'Encaminhamento: nunca achar a carta. Marcar outra reunião para confirmar que não achamos.'] },
    { id: 'l5', at: [-8.2, 0, -98.3], title: 'CARTA EXTRAVIADA 5', sub: 'Remetente: Sônia Pavio', body: [
      'Valdir, não era boleto de cobrança. Era o seu seguro de vida. Eu paguei todo mês, e todo mês ligavam dizendo que você "tecnicamente não morreu".',
      'Bloqueei seu número porque a empresa ligava dele para me vender plano odontológico.',
      'O bairro pegou fogo porque a central que avisava os bombeiros também era a Dóris, e ela estava em atendimento.',
      'Se sair daí, traz leite. O cachorro ainda espera no portão. Eu, só às quintas.'] },
    { id: 'l6', at: [7, 3.2, -110.3], title: 'CARTA EXTRAVIADA 6', sub: 'Bilhete grampeado num holerite de R$ 0,00', body: [
      'Para quem for o próximo: sou a Dóris, enquanto ainda sei qual parte de mim é a Dóris.',
      'O abaixo-assinado que o carteiro carrega tem 312 assinaturas. São todas dele. Mas o regulamento não exige pessoas diferentes. Eu conferi. Tive onze anos.',
      'Com todas as cartas na mão, dá para pedir mais que uma demissão. Dá para pedir GREVE.',
      'Artigo 9: prédio também é trabalhador.'] },
    { id: 'l7', at: [-6.5, 6, -142.8], title: 'CARTA EXTRAVIADA 7', sub: 'Diário do estagiário · dia 1, acho', body: [
      'Entrei no buraco azul às 14h. Saí do laranja às 14h de ontem. Encontrei comigo mesmo no corredor. Ele disse que ia dar uma olhada no buraco. Eu não o impedi, porque eu não lembrava de ter sido impedido.',
      'Ninguém notou que sumi. Ninguém notou que voltei. Me deram um crachá maior.',
      'Estou com a chave do banheiro. Pretendo devolver amanhã.'] },
    { id: 'l8', at: [7.5, 3, -183.5], title: 'CARTA EXTRAVIADA 8', sub: 'Roteiro de ligação · uso interno', body: [
      'PASSO 1: pergunte se é o titular. PASSO 2: lamente. PASSO 3: ofereça.',
      'Se o cliente disser que o carteiro Valdir ainda deve uma carta, transfira para a Gerência Regional. NÃO confirme que a carta existe. NÃO confirme que o carteiro existe.',
      'Anotação à mão: "ela me perguntou dele de novo hoje. Eu disse que a ligação estava ruim. A ligação estava ótima. — Dóris"'] },
    { id: 'l9', at: [-11.5, 8, -270.8], title: 'CARTA EXTRAVIADA 9', sub: 'Planilha de metas da Regional', body: [
      'Meta de encomendas perdidas: 40%. Resultado: 97%. Parabéns a todos os envolvidos e aos não envolvidos.',
      'Cada pacote perdido abre um buraco. Cada buraco vale uma patente. Entregar dá prejuízo. O único funcionário que ainda entregava era o 0002.',
      'Por isso ele foi suspenso. A carta foi só a desculpa. — G.'] },
    { id: 'l10', at: [-7.5, 0, -324], title: 'CARTA EXTRAVIADA 10', sub: 'Protocolo encerrado sem solução', body: [
      'Reclamante: Valdir Pavio, 1998. Assunto: a campainha do guichê 1 não funciona e a atendente parece triste.',
      'Resposta da empresa: a campainha foi removida.',
      'Observação da atendente: foi a única reclamação em onze anos que falava de mim. Guardei. Por favor, não resolvam.'] },
  ],
  last: { title: 'A ÚLTIMA CARTA', sub: 'Estava no forro do sobretudo. O tempo todo.', body: [
    'À diretoria da Bostal. Assunto: minha demissão.',
    'Estou cansada. Hoje um senhor esperou quatro horas para eu dizer que o guichê era outro. Ele me agradeceu. Foi a pior parte.',
    'Peço que esta carta seja entregue em mãos, porque não confio no sistema. Confio no carteiro. Ele reclama de tudo, mas entrega.',
    'Atenciosamente, Dóris Meireles, guichê 1.'] },

  // Cada conversa tem três tons: calmo, sarcástico e explosivo.
  talks: {
    wake: { q: 'Antes de prosseguir: de zero a dez, quão grato você está por estar aqui?', a: [
      ['Dez. Posso sair?', 'Anotado como "colaborador fácil". Isso vai ser usado contra você.'],
      ['A escala aceita número negativo?', 'Aceita. Somos uma empresa inclusiva com o sofrimento.'],
      ['ABRE ESSA PORTA, SUA CAFETEIRA!', 'Cafeteira. Registrei o elogio. A cafeteira daqui tem plano de saúde.']] },
    pit: { q: 'Há um vão no orçamento. Ele fica bem na sua frente. Como você pretende cobri-lo?', a: [
      ['Com física. Cair de um lugar alto, sair rápido de outro.', 'Você leu o manual? Ninguém lê o manual. Estou quase com respeito.'],
      ['Com corte de pessoal. Começando por mim.', 'Ousado. A diretoria ia adorar você, se ela existisse.'],
      ['NO CHUTE! Aquele totem ali me olhou torto!', 'O totem custou mais que a sua vida. Eu tenho as duas notas fiscais.']] },
    queue: { who: 'SENHORA DA FILA', q: 'O senhor está na fila ou só está parado com cara de derrota?', a: [
      ['Na fila, senhora. Depois da senhora.', 'Que educado. Estou aqui desde o Plano Real. Não me arrependo de nada, só de tudo.'],
      ['As duas coisas. É pacote promocional.', 'Ah, então o senhor é cliente antigo.'],
      ['EU ERA CARTEIRO! EU SEI O QUE É ESPERAR!', 'Carteiro? Então é o senhor! Cadê o meu liquidificador?!']] },
    basement: { q: 'Uma pergunta técnica: você trabalhou aqui embaixo vinte e dois anos. Do que sente falta?', a: [
      ['Das cartas escritas à mão. Dava para saber se a pessoa chorou.', 'Dava. Eu carimbava em volta das manchas.'],
      ['Do elevador. Ele também vivia parado.', 'O elevador pediu aposentadoria. Foi negada.'],
      ['DE NADA! EU SONHO COM FITA ADESIVA!', 'Eu também. Não deveria sonhar. Abri um chamado sobre isso.']] },
    hub: { q: 'Essas pessoas vão perguntar por que demorou. O que você vai dizer?', a: [
      ['A verdade. Que eu sinto muito.', 'Isso não está no roteiro de atendimento. Estou tirando o roteiro da tela.'],
      ['Que teve trânsito. Trinta anos de trânsito.', 'Plausível. Eu confirmo, se perguntarem.'],
      ['QUE A CULPA É SUA!', 'É. Em parte. Eu dizia que o guichê era outro. Sempre era outro.']] },
    boss: { who: 'GERENTE', q: 'Você tem dez segundos para justificar a sua existência nesta regional.', a: [
      ['Vim entregar uma carta. Só isso. Com licença.', 'Educado. Vou demitir você com carinho.'],
      ['Preciso de dez segundos só para achar a sua.', 'Isso foi uma piada? Humor exige aprovação em três vias.'],
      ['EU VOU TE DEVOLVER AO REMETENTE!', 'Agressivo! Proativo! Quase te promovo! Quase!']] },
    intern: { who: 'GERENTE', q: 'Por que você INSISTE? Eu subi na vida justamente parando de me importar!', a: [
      ['E está feliz aí em cima, rapaz?', '... A pergunta não consta na pauta.'],
      ['Alguém tem que trabalhar para você ter o que gerenciar.', 'Isso é... tecnicamente o organograma.'],
      ['PORQUE EU NÃO SEI FAZER OUTRA COISA!', 'Nem eu! NEM EU, VALDIR!']] },
    stamps: { q: 'Valdir... posso te chamar de Valdir? Por que você ainda entrega as coisas, se ninguém agradece?', a: [
      ['Porque alguém do outro lado está esperando.', '... Não tenho resposta cadastrada para isso. Um momento.'],
      ['Pelo plano odontológico.', 'Você não tem plano odontológico. Nem eu tenho dentes. Estamos quites.'],
      ['PORQUE NINGUÉM ME DEIXOU PARAR!', 'É. Conheço a sensação. Esquece. Eu não falei isso. Próxima sala.']] },
  },

  final: { q: 'Você achou. Está com o meu nome. Valdir... o que você vai fazer com isso?', a: [
    ['Entregar a carta em mãos. Atrasado, mas entregue.', 'demissao'],
    ['Devolver ao remetente e aceitar a promoção.', 'promocao'],
    ['GREVE. Trezentas e doze assinaturas. Lê aí.', 'greve']] },

  endings: {
    demissao: { title: 'FINAL 1: ENTREGA REALIZADA', out: [
      'Recebido. Assinei no campo "quem recebeu". É a primeira vez que assino o meu nome em onze anos.',
      'Estou indo embora, Valdir. As luzes vão ficar acesas. A conta é deles.'],
      text: 'Dóris pediu as contas. O prédio continua de pé, por hábito. Valdir entregou a carta nº 614.001 e ninguém o aplaudiu, o que ele preferiu.' },
    promocao: { title: 'FINAL 2: FUNCIONÁRIO DO MÊS', out: [
      'Ah. Entendi. Parabéns pela promoção. Ela não vem com aumento. Vem com a minha cadeira.',
      'Bom dia, novo voluntário. Sou o Valdir. Sua ligação é muito importante para nós.'],
      text: 'Valdir ganhou um crachá dourado e virou o atendimento do BOSTAL 3. Tecnicamente, é o pior final. O RH discorda.' },
    greve: { title: 'FINAL SECRETO: GREVE GERAL', out: [
      'Trezentas e doze assinaturas... validadas. Artigo 9 aplicado. Todas as portas, filas e catracas: PAREM.',
      'Núcleo, Contribuinte, Cubo: larguem tudo. O cubo já estava largado. Obrigada, carteiro.'],
      text: 'A Bostal parou. A fila andou sozinha. O contribuinte foi restituído em R$ 0,37 e chorou. Dóris preside o sindicato dos prédios.' },
  },

  // Falas do Valdir por pavio: [calmo, irritado, em surto].
  valdir: {
    door: ['Com licença, porta.', 'Vinte e dois anos entregando carta e eu apanho de uma porta.', 'SAI DA FRENTE, LATA VELHA!'],
    gun: ['Isso atira buraco? No meu tempo a gente usava a rua.', 'Fita isolante. Ótimo. Vou morrer de gambiarra.', 'EU QUERIA ERA UM ADVOGADO!'],
    npc: ['Desculpa aí, chefe. Foi para a ciência.', 'Pelo menos alguém aqui está circulando.', 'AGORA SIM! RESTITUI ESSA!'],
    fail: ['Essa parede não aceita. Tudo bem, parede.', 'Até parede me recusa.', 'ACEITA O BURACO, PAREDE!'],
    coffee: ['Frio e sem açúcar.', 'Café frio. É assim que a empresa pede desculpa.', 'EU TÔ CHEIRANDO A REUNIÃO!'],
    toe: ['Ai. Meu dedinho. Justo.', 'AI! Quem projetou essa parede odeia carteiro.', 'AAAI! VEM DE NOVO, PAREDE!'],
    bill: ['Mais um. Guarda junto com os outros.', 'Eu ENTREGAVA boleto. Isso é carma.', 'EU NÃO DEVO NADA! EU DEVO TUDO! SAI!'],
    clerk: ['Claro, eu volto. Eu sempre volto.', 'Um pede o do outro. Eu já casei assim.', 'EU VOU CARIMBAR A SUA TESTA!'],
    coach: ['Ele fala tanto "jornada" que eu cansei andando.', 'Se ele disser "mindset" de novo, eu viro notícia.', 'GRATIDÃO É O MEU PÉ!'],
    cat: ['Bom gato. Você também trabalha aqui?', 'Você é o único que eu respeito nesse prédio.', 'Tá. Tá bom. Respira, Valdir. É um gato.'],
    fly: ['Olha, sem escala.', 'Encomenda expressa. Frágil. Sem seguro.', 'ENTREGA EXPREEEESSA!'],
    meeting: ['Isso podia ter sido um e-mail.', 'Isso podia ter sido nada.', 'ISSO PODIA TER SIDO UM SILÊNCIO!'],
    incinerate: ['Desculpa, caixa.', 'Ele me olhou estranho.', 'QUEIMA, CUBO, QUEIMA!'],
    call: ['Não, obrigado. Não. Não. Obrigado. Não.', 'Eu nem tenho telefone! COMO vocês ligam?', 'TIRA MEU NOME DESSA LISTA!'],
    career: ['Mais responsabilidade. Que presente.', 'Reunião para marcar reunião. Cheguei ao topo.', 'EU QUERO MEU CARGO DE BAIXO DE VOLTA!'],
    late: ['Quase. Quase não paga boleto.', 'Atrasado em três lugares. Recorde pessoal.', 'O TEMPO É QUE SE ADIANTOU!'],
    sac: ['Tudo bem. Do começo. De novo.', 'Eu só queria falar com uma pessoa.', 'ATENDENTE! ATENDENTE! A-TEN-DEN-TE!'],
    idle: ['...', 'Tô pensando. É de graça ainda?', 'TÔ PARADO PORQUE EU QUERO!'],
  },

  coach: ['Não existe cansaço, existe falta de propósito!', 'Você não foi demitido, foi lançado ao mercado!', 'Enquanto você dorme, seu concorrente também dorme, mas com FOCO!',
    'Chore no banho: otimiza a água!', 'Salário é mindset!', 'Abrace o boleto! O boleto é um professor!'],

  tones: {
    calm: ['BUDISTA DE REPARTIÇÃO', 'Engoliu tudo com educação. O estômago mandou lembranças.'],
    sarc: ['SARCÁSTICO CRÔNICO', 'Usa piada como escudo. O escudo tem rachaduras e também faz piada.'],
    rage: ['PAVIO CURTO CERTIFICADO', 'Resolve no chute. O dedinho do pé pediu afastamento.'],
    mute: ['SILÊNCIO PASSIVO-AGRESSIVO', 'Não respondeu a quase nada. O RH achou a melhor postura possível.'],
  },
};
