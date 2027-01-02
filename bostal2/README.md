# BOSTAL 2 (prólogo e capítulo 1)

Paródia em 3D, primeira pessoa. Abra `index.html` no navegador; não precisa de servidor nem de instalação.

- PC: WASD anda, Shift corre, Espaço pula, E usa, V chuta, C respira, Tab abre a mochila (folha de afazeres), 1/2/3 respondem, clique esquerdo/direito (ou Q/F) abre portal, R fecha, Esc pausa.
- Celular: analógico à esquerda, arraste para olhar, botões à direita; a mochila fica no topo.

## História
Valdir Pavio, ex-carteiro, foi congelado até lembrar onde deixou a última carta. Dóris, a IA, era a atendente do guichê 1.
Dez cartas extraviadas contam o resto. São três finais; o da greve exige as dez cartas.

## Conversas
Nenhuma fala é cortada: elas entram numa fila e tocam até o fim. Numa conversa (duas pessoas, uma pergunta ou um pedido a alguém) entram as tarjas de cinema e o mundo espera. Quando a IA participa, a câmera vai até a tela da sala, onde aparece o holograma dela: uma girafa pixelada de óculos e cartola.

## Salas (jeito certo / jeito Bostal)
1. Cubo no botão / extintor do RH no botão
2. Vão: cair da varanda e sair voando por um portal alto / derrubar o totem com um chute em surto
3. Reunião: levar o laser ao diretor por portais / portal embaixo do palestrante
4. Fila: esperar / furar por portal ou gritar em surto
5. Repartição: carimbos na ordem B, C, A / Carimbo do Chefe
6. Clima: desligar os coaches e respirar no tapete / pisar no tapete em surto

## Capítulo 1: Subsolo dos Extraviados (entre o Clima e a sala da Dóris)
1. Triagem: levar seis encomendas ao andar que o regulamento pede (ele muda no lote 2) / jogar no Extravio
2. Auditoria: acender três olhos com um laser e portais / chutar o servidor em surto
3. Telemarketing: desligar três centrais sem ser visto / derrubar quatro atendentes por portal ou chute em surto
4. Plano de Carreira: plataformas e três promoções / chutar o vaso de planta em surto
5. Centro de Distribuição: descobrir de quem é cada pacote / vender ao camelô
6. Ponto Eletrônico: bater 1, 2 e 3 a tempo e depois sair em 3, 2, 1 / chutar o Relógio Mestre em surto
7. Labirinto do SAC: escolher o que a empresa não quer e achar o protocolo / chutar o terminal em surto
8. Gerente Regional: devolver os relatórios por portais, em três etapas / arrancar as três tomadas em surto

Quem demora em uma fase recebe duas dicas da Dóris, aos 100 e aos 200 segundos. O jogo salva a cada sala.

## Pavio
Vai de 0 a 100. A partir de 80 é surto: o chute quebra vidro e derruba móveis, até o pavio cair abaixo de 50.
Sobe com recusas, boletos, topadas e respostas explosivas. Desce respirando, fazendo carinho no gato ou respondendo com calma.

## Arquivos
`src/story.js` textos · `src/temper.js` pavio e conversas · `src/cine.js` telas, girafa e câmera · `src/models.js` personagens e objetos · `src/rooms.js` salas novas · `src/trials.js` testes 2 a 4 e final ·
`src/chapter.js` base do capítulo 1 · `src/chapter-a.js` fases 1 a 4 · `src/chapter-b.js` fases 5 a 8 ·
`src/level.js` cenário base · `src/portals.js` portais · `src/office.js` repartição · `src/kick.js` chute · `src/audio.js` som e voz · `src/game.js` laço, física e salvamento.
`lib/three.min.js` é o Three.js 0.149 (licença MIT em `lib/LICENSE`).
