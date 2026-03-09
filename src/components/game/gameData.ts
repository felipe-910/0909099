// Tile types
export const TILE = {
  EMPTY: 0,
  WALL: 1,
  FLOOR: 2,
  DOOR: 3,
  DESK: 4,
  ROAD: 5,
  GRASS: 6,
  CABINET: 7,
  SOFA: 8,
  TABLE: 9,
  SIDEWALK: 10,
  BUILDING: 11,
  EXIT_DOWN: 12,
  EXIT_UP: 13,
  EXIT_RIGHT: 14,
  EXIT_LEFT: 15,
  LOCKER: 16,
  BOARD: 17,
  CHAIR: 18,
  TREE: 19,
  FENCE: 20,
  LAMP: 21,
  RUG: 22,
  BED: 23,
  SHELF: 24,
  SINK: 25,
  STOVE: 26,
  FRIDGE: 27,
  TOILET: 28,
  BATHTUB: 29,
  MIRROR: 30,
  BOOKSHELF: 31,
  FLOWER: 32,
  TRASH: 33,
  BENCH: 34,
  WINDOW: 35,
  CARPET: 36,
  HOUSE_WALL: 37,
  HOUSE_DOOR: 38,
  PAINTING: 39,
  PLANT_POT: 40,
  NPC: 41,
  BLOOD: 42,
  PENTAGRAM: 43,
  BODY: 44,
  PAPER: 45,
  LOCKED_DOOR: 46,
  CURTAIN: 47,
  CLOCK: 48,
  CANDLE: 49,
} as const;

const T = TILE;

export interface GameInteraction {
  x: number;
  y: number;
  dialogs: { text: string; color?: string }[];
  once?: boolean;
  id: string;
  requiresPassword?: string;
  passwordTarget?: string; // scene to go to
  passwordSpawn?: { x: number; y: number };
}

export interface GameScene {
  name: string;
  map: number[][];
  playerStart: { x: number; y: number };
  exits: { x: number; y: number; toScene: string; spawnAt: { x: number; y: number } }[];
  interactions: GameInteraction[];
  entryDialogs?: { text: string; color?: string }[];
  tileSize: number;
}

export const scenes: Record<string, GameScene> = {
  school: {
    name: 'Escola',
    tileSize: 32,
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,17,17,17,17,1,35,2,48,2,2,48,2,35,1,17,17,17,17,1],
      [1,2,2,2,2,1,2,2,2,2,2,2,2,2,1,2,2,2,2,1],
      [1,2,2,4,2,1,2,40,2,2,2,2,40,2,1,2,2,4,2,1],
      [1,18,2,2,2,1,2,2,2,22,22,2,2,2,1,2,2,2,18,1],
      [1,18,2,2,2,1,2,2,2,2,2,2,2,2,1,2,2,2,18,1],
      [1,18,2,18,2,1,2,2,18,18,18,18,2,2,1,2,18,2,18,1],
      [1,2,2,2,2,3,2,2,2,22,22,2,2,2,3,2,2,2,2,1],
      [1,1,1,1,1,1,2,49,2,22,22,2,49,2,1,1,1,1,1,1],
      [1,35,2,2,2,2,2,40,2,36,36,2,40,2,2,2,2,2,35,1],
      [1,2,34,2,2,2,2,2,2,36,36,2,2,2,2,2,2,34,2,1],
      [1,16,16,16,2,2,2,2,2,36,36,2,2,2,2,2,16,16,16,1],
      [1,1,1,1,1,1,1,1,1,12,12,1,1,1,1,1,1,1,1,1],
    ],
    playerStart: { x: 9, y: 10 },
    exits: [
      { x: 9, y: 12, toScene: 'road', spawnAt: { x: 10, y: 1 } },
      { x: 10, y: 12, toScene: 'road', spawnAt: { x: 11, y: 1 } },
    ],
    interactions: [
      { x: 7, y: 1, id: 'board1', dialogs: [{ text: 'O quadro está cheio de anotações sobre a matéria de ontem...' }], once: false },
      { x: 16, y: 11, id: 'locker1', dialogs: [{ text: 'Armários dos alunos. Todos trancados.' }], once: false },
      { x: 3, y: 3, id: 'desk_teacher1', dialogs: [{ text: 'A mesa do professor. Parece que ele saiu às pressas...' }], once: false },
      { x: 17, y: 3, id: 'desk_teacher2', dialogs: [{ text: 'A mesa da professora de português. Tudo organizado.' }], once: false },
      { x: 7, y: 3, id: 'plant1', dialogs: [{ text: 'Uma planta decorativa. Está seca...' }], once: false },
      { x: 12, y: 3, id: 'plant2', dialogs: [{ text: 'Outra planta. Ninguém rega essas coisas.' }], once: false },
      { x: 8, y: 1, id: 'clock1', dialogs: [{ text: 'O relógio parou às 3:33 da manhã...' }], once: false },
      { x: 11, y: 1, id: 'clock2', dialogs: [{ text: 'Outro relógio. Também parado às 3:33.' }, { text: 'Estranho...' }], once: true },
    ],
    entryDialogs: undefined,
  },
  road: {
    name: 'Rua',
    tileSize: 32,
    map: [
      [19,6,6,6,6,6,6,10,10,13,13,13,10,10,6,6,6,6,6,19],
      [6,6,32,6,6,6,6,10,5,5,5,5,5,10,6,6,6,6,6,6],
      [19,6,6,6,21,6,6,10,5,5,5,5,5,10,6,6,6,19,6,6],
      [6,6,6,19,6,6,6,10,5,5,5,5,5,10,6,6,6,6,6,6],
      [6,32,6,6,6,41,6,10,5,5,5,5,5,10,6,6,6,6,32,6],
      [19,6,6,6,6,6,6,10,5,5,5,5,5,10,6,6,6,6,6,19],
      [6,6,21,6,6,6,6,10,5,5,5,5,5,10,6,6,6,6,6,6],
      [6,6,6,6,6,6,6,10,5,5,5,5,5,10,6,6,21,6,6,19],
      [19,6,32,6,6,6,6,10,5,5,5,5,5,10,6,6,6,6,6,6],
      [6,6,6,6,6,6,6,10,5,5,5,5,5,10,6,32,6,6,6,19],
      [6,6,6,19,6,33,6,10,5,5,5,5,5,10,19,6,6,6,6,6],
      [6,33,6,6,6,6,6,10,5,5,5,5,5,10,6,6,6,6,33,6],
      [6,6,6,6,6,6,6,10,10,12,12,10,10,10,6,6,6,6,6,6],
    ],
    playerStart: { x: 10, y: 1 },
    exits: [
      { x: 9, y: 0, toScene: 'school', spawnAt: { x: 9, y: 11 } },
      { x: 10, y: 0, toScene: 'school', spawnAt: { x: 9, y: 11 } },
      { x: 11, y: 0, toScene: 'school', spawnAt: { x: 10, y: 11 } },
      { x: 9, y: 12, toScene: 'alley', spawnAt: { x: 4, y: 1 } },
      { x: 10, y: 12, toScene: 'alley', spawnAt: { x: 5, y: 1 } },
    ],
    interactions: [
      { x: 2, y: 2, id: 'flower1', dialogs: [{ text: 'Flores murchas no canteiro...' }], once: false },
      { x: 1, y: 11, id: 'trash1', dialogs: [{ text: 'Uma lata de lixo. Tem um jornal amassado dentro.' }, { text: '"JOVEM ENCONTRADO MORTO EM CIRCUNSTÂNCIAS MISTERIOSAS"' }], once: true },
      { x: 5, y: 4, id: 'npc_curious', dialogs: [
        { text: 'curioustecca...', color: '#aa44ff' },
        { text: '...?' },
      ], once: false },
    ],
  },
  alley: {
    name: 'Beco',
    tileSize: 32,
    map: [
      [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11],
      [11,11,2,2,2,2,2,2,2,11,11,2,2,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,2,11,11,2,2,2,2,2,2,2,11,11],
      [11,11,2,33,2,2,2,2,2,2,2,2,2,2,2,2,33,2,11,11],
      [11,11,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,21,2,2,2,2,2,2,21,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,33,2,2,2,2,33,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,37,37,37,37,37,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,37,2,2,2,37,2,2,2,2,2,11,11],
      [11,11,2,2,2,2,2,2,2,2,38,2,2,2,2,2,2,2,11,11],
      [11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11],
    ],
    playerStart: { x: 4, y: 1 },
    exits: [
      { x: 2, y: 1, toScene: 'road', spawnAt: { x: 10, y: 11 } },
      { x: 3, y: 1, toScene: 'road', spawnAt: { x: 10, y: 11 } },
      { x: 10, y: 11, toScene: 'house_sala', spawnAt: { x: 9, y: 11 } },
    ],
    interactions: [
      { x: 3, y: 3, id: 'alley_trash1', dialogs: [{ text: 'Lixo espalhado pelo chão. Que lugar horrível...' }], once: false },
      { x: 7, y: 7, id: 'alley_trash2', dialogs: [{ text: 'Mais lixo. Parece que ninguém cuida deste beco.' }], once: false },
      { x: 6, y: 5, id: 'alley_lamp', dialogs: [{ text: 'O poste de luz está piscando...' }, { text: 'Dá um clima sinistro.' }], once: false },
      { x: 10, y: 11, id: 'house_door_alley', dialogs: [{ text: 'A porta da casa do professor...' }, { text: 'Está destrancada.' }] },
    ],
  },
  house_sala: {
    name: 'Sala - Casa do Professor',
    tileSize: 32,
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,31,35,2,39,2,48,35,2,2,2,2,35,48,2,39,2,35,31,1],
      [1,2,2,2,2,2,2,2,2,49,49,2,2,2,2,2,2,2,2,1],
      [1,2,2,8,8,2,2,2,22,22,22,22,2,2,2,9,9,2,2,1],
      [1,40,2,8,8,2,40,2,22,36,36,22,2,40,2,9,9,2,40,1],
      [1,2,2,2,2,2,2,2,22,22,22,22,2,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,3,1,1,1,1,2,2,1,1,1,1,1,46,1,1,1],
      [1,2,2,2,2,2,2,2,1,36,36,1,2,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,40,2,1,36,36,1,2,40,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,1,2,2,1,2,2,2,2,2,2,2,1],
      [1,24,2,2,2,2,2,2,1,2,2,1,2,2,2,2,2,2,24,1],
      [1,1,1,1,1,1,1,1,1,12,12,1,1,1,1,1,1,1,1,1],
    ],
    playerStart: { x: 9, y: 11 },
    exits: [
      { x: 9, y: 12, toScene: 'alley', spawnAt: { x: 10, y: 10 } },
      { x: 10, y: 12, toScene: 'alley', spawnAt: { x: 10, y: 10 } },
      { x: 4, y: 7, toScene: 'house_kitchen', spawnAt: { x: 9, y: 1 } },
    ],
    interactions: [
      { x: 3, y: 3, id: 'sofa1', dialogs: [{ text: 'Um sofá velho e gasto. Tem marcas de unhas no tecido.' }], once: false },
      { x: 15, y: 3, id: 'table1', dialogs: [{ text: 'Mesa de jantar. Tem um copo de água pela metade... ainda fresco.' }], once: true },
      { x: 1, y: 1, id: 'bookshelf_sala', dialogs: [{ text: 'Livros de pedagogia e psicologia infantil.' }, { text: 'Um deles tem marcações estranhas nas páginas...' }], once: true },
      { x: 18, y: 1, id: 'bookshelf_sala2', dialogs: [{ text: 'Mais livros. "Técnicas de Controle Mental"...' }, { text: 'Que tipo de livro é esse pra um professor ter?' }], once: true },
      { x: 4, y: 1, id: 'painting1', dialogs: [{ text: 'Um quadro na parede... é uma pintura abstrata.' }, { text: 'Parece... sangue?' }], once: true },
      { x: 15, y: 1, id: 'painting2', dialogs: [{ text: 'Uma foto emoldurada do professor com alunos.' }, { text: 'O Guilherme está nessa foto...' }], once: true },
      {
        x: 16, y: 7, id: 'locked_bedroom',
        dialogs: [{ text: 'A porta está trancada. Precisa de uma senha de 4 dígitos.' }],
        requiresPassword: '4942',
        passwordTarget: 'house_bedroom',
        passwordSpawn: { x: 3, y: 4 },
      },
    ],
    entryDialogs: [
      { text: 'Estranho, a porta está aberta e as luzes apagadas' },
      { text: 'Melhor investigar com cuidado...' },
    ],
  },
  house_kitchen: {
    name: 'Cozinha - Casa do Professor',
    tileSize: 32,
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,27,2,2,26,26,25,25,35,2,2,35,2,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
      [1,7,7,7,2,2,2,2,2,36,36,36,36,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,36,9,9,36,2,2,40,2,2,2,1],
      [1,2,2,2,2,45,2,2,2,36,18,18,36,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,36,36,36,36,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,33,1],
      [1,2,2,2,2,2,2,2,2,3,3,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    playerStart: { x: 9, y: 1 },
    exits: [
      { x: 9, y: 9, toScene: 'house_sala', spawnAt: { x: 4, y: 8 } },
      { x: 10, y: 9, toScene: 'house_sala', spawnAt: { x: 4, y: 8 } },
    ],
    interactions: [
      {
        x: 1, y: 4, id: 'cabinet_note',
        dialogs: [
          { text: 'Ah, um papel com números aleatórios, deve ser importante' },
          { text: '12343296' },
        ],
        once: true,
      },
      {
        x: 2, y: 4, id: 'cabinet_note2',
        dialogs: [{ text: 'Mais papéis... receitas e contas. Nada demais.' }],
        once: true,
      },
      {
        x: 3, y: 4, id: 'cabinet_note3',
        dialogs: [{ text: 'Este armário tem um cheiro estranho...' }, { text: 'Tem um frasco sem rótulo aqui. Melhor não mexer.' }],
        once: true,
      },
      { x: 1, y: 1, id: 'fridge1', dialogs: [{ text: 'A geladeira. Quase vazia... só tem comida vencida.' }], once: false },
      { x: 4, y: 1, id: 'stove1', dialogs: [{ text: 'O fogão está frio. Não usaram há dias.' }], once: false },
      { x: 6, y: 1, id: 'sink1', dialogs: [{ text: 'A pia. Tem pratos sujos acumulados.' }, { text: 'Parece que o professor não se preocupava com limpeza.' }], once: false },
      { x: 18, y: 8, id: 'trash_kitchen', dialogs: [{ text: 'Lixo da cozinha. Tem embalagens de remédios vazias.' }, { text: 'Sedativos? Pra que ele precisaria disso?' }], once: true },
      {
        x: 5, y: 6, id: 'paper_floor',
        dialogs: [
          { text: 'Um pedaço de papel no chão...' },
          { text: 'https://youtube.com/shorts/uMyqvQbPC80?si=SYKf_ozHuvOwT-l4' },
        ],
        once: false,
      },
    ],
  },
  house_bedroom: {
    name: 'Quarto - Casa do Professor',
    tileSize: 32,
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,42,42,2,2,42,35,2,2,42,42,2,2,35,42,2,2,42,42,1],
      [1,42,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,42,1],
      [1,2,2,42,42,42,2,2,2,2,2,2,2,2,42,42,42,2,2,1],
      [1,39,2,42,43,42,2,2,2,2,2,2,2,2,42,44,42,2,39,1],
      [1,2,2,42,42,42,2,2,2,2,2,2,2,2,42,42,42,2,2,1],
      [1,42,2,2,2,2,2,2,49,2,2,49,2,2,2,2,31,31,31,1],
      [1,42,42,2,2,2,2,2,2,2,2,2,2,2,2,2,2,42,42,1],
      [1,2,2,2,2,2,2,2,2,3,3,2,2,2,2,2,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ],
    playerStart: { x: 3, y: 4 },
    exits: [
      { x: 9, y: 8, toScene: 'house_sala', spawnAt: { x: 16, y: 8 } },
      { x: 10, y: 8, toScene: 'house_sala', spawnAt: { x: 16, y: 8 } },
    ],
    interactions: [
      { x: 4, y: 4, id: 'pentagram1', dialogs: [{ text: 'Um pentagrama desenhado no chão com sangue...' }, { text: 'Tem velas ao redor. Isso é um ritual.' }, { text: 'O que o professor estava fazendo...?' }], once: true },
      { x: 15, y: 4, id: 'body1', dialogs: [{ text: '...' }, { text: 'Tem... tem uma pessoa aqui.' }, { text: 'Não está se movendo.' }, { text: 'Meu Deus... está morta.' }, { text: 'O cheiro é insuportável...' }], once: true },
      { x: 16, y: 6, id: 'bookshelf_bed', dialogs: [{ text: 'Diário do professor...' }, { text: '"Dia 15 - O garoto sabe demais. Preciso resolver isso."' }, { text: 'Meu Deus...' }], once: true },
      { x: 1, y: 4, id: 'painting_bed', dialogs: [{ text: 'Um quadro estranho... parece uma criança desenhada a mão.' }, { text: 'Tem algo escrito atrás: "Nunca esquecerei"' }], once: true },
      { x: 18, y: 4, id: 'painting_bed2', dialogs: [{ text: 'Outro quadro. Uma paisagem... mas tem manchas vermelhas.' }], once: true },
    ],
    entryDialogs: [
      { text: 'O que é esse cheiro...?' },
      { text: 'Tem sangue no chão...' },
      { text: 'O que aconteceu aqui?!' },
    ],
  },
  house_bathroom: {
    name: 'Banheiro - Casa do Professor',
    tileSize: 32,
    map: [
      [1,1,1,1,1,1,1,1,1,1],
      [1,2,2,2,2,2,29,29,2,1],
      [1,2,2,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,2,2,1],
      [1,30,2,2,2,2,2,2,2,1],
      [1,25,2,2,2,2,2,2,2,1],
      [1,28,2,2,2,2,2,2,2,1],
      [1,2,2,2,3,3,2,2,2,1],
      [1,1,1,1,1,1,1,1,1,1],
    ],
    playerStart: { x: 4, y: 6 },
    exits: [
      { x: 4, y: 7, toScene: 'house_sala', spawnAt: { x: 4, y: 9 } },
      { x: 5, y: 7, toScene: 'house_sala', spawnAt: { x: 4, y: 9 } },
    ],
    interactions: [
      { x: 1, y: 4, id: 'mirror1', dialogs: [{ text: 'Um espelho embaçado. Tem algo escrito com o dedo...' }, { text: '"ELE SABE"' }, { text: '...Quem sabe? Sabe o quê?' }], once: true },
      { x: 1, y: 5, id: 'sink_bath', dialogs: [{ text: 'A pia do banheiro. A torneira está pingando.' }], once: false },
      { x: 1, y: 6, id: 'toilet1', dialogs: [{ text: '...Melhor não.' }], once: false },
      { x: 6, y: 2, id: 'bathtub1', dialogs: [{ text: 'A banheira. Tem água parada dentro.' }, { text: 'A água está... avermelhada? Não, deve ser ferrugem.' }], once: true },
    ],
    entryDialogs: [
      { text: 'O banheiro. Está um pouco apertado aqui...' },
    ],
  },
};

// Add bathroom exit from sala
scenes.house_sala.exits.push(
  { x: 4, y: 8, toScene: 'house_bathroom', spawnAt: { x: 4, y: 6 } },
);

export const introDialogs = [
  'Já faz 5 dias desde que o corpo do Guilherme foi encontrado',
  'A mãe dele ficou devastada...',
  'Também já faz cinco dias que o professor *** não comparece a escola',
];

// Colors for tiles
export const tileColors: Record<number, string> = {
  [T.EMPTY]: '#000000',
  [T.WALL]: '#2a2a2a',
  [T.FLOOR]: '#1a1a2e',
  [T.DOOR]: '#3a2a1a',
  [T.DESK]: '#4a3520',
  [T.ROAD]: '#333333',
  [T.GRASS]: '#0a2a0a',
  [T.CABINET]: '#5a3a1a',
  [T.SOFA]: '#2a1a3a',
  [T.TABLE]: '#3a2a1a',
  [T.SIDEWALK]: '#555555',
  [T.BUILDING]: '#1a1a1a',
  [T.EXIT_DOWN]: '#1a1a2e',
  [T.EXIT_UP]: '#1a1a2e',
  [T.EXIT_RIGHT]: '#1a1a2e',
  [T.EXIT_LEFT]: '#1a1a2e',
  [T.LOCKER]: '#3a4a5a',
  [T.BOARD]: '#1a3a1a',
  [T.CHAIR]: '#4a3520',
  [T.TREE]: '#0a3a0a',
  [T.FENCE]: '#5a4a3a',
  [T.LAMP]: '#1a1a2e',
  [T.RUG]: '#3a1a1a',
  [T.BED]: '#2a2040',
  [T.SHELF]: '#5a4a3a',
  [T.SINK]: '#4a5a6a',
  [T.STOVE]: '#3a3a3a',
  [T.FRIDGE]: '#5a6a7a',
  [T.TOILET]: '#ddddd8',
  [T.BATHTUB]: '#6a7a8a',
  [T.MIRROR]: '#8a9aaa',
  [T.BOOKSHELF]: '#4a3520',
  [T.FLOWER]: '#0a2a0a',
  [T.TRASH]: '#3a3a2a',
  [T.BENCH]: '#5a4a3a',
  [T.WINDOW]: '#3a5a7a',
  [T.CARPET]: '#2a1a1a',
  [T.HOUSE_WALL]: '#4a3a2a',
  [T.HOUSE_DOOR]: '#6a4a2a',
  [T.PAINTING]: '#3a2a4a',
  [T.PLANT_POT]: '#2a4a2a',
  [T.NPC]: '#0a2a0a',
  [T.BLOOD]: '#3a0a0a',
  [T.PENTAGRAM]: '#3a0a0a',
  [T.BODY]: '#3a0a0a',
  [T.PAPER]: '#1a1a2e',
  [T.LOCKED_DOOR]: '#2a2a2a',
  [T.CURTAIN]: '#2a1a3a',
  [T.CLOCK]: '#2a2a2a',
  [T.CANDLE]: '#1a1a2e',
};

export const solidTiles: number[] = [
  T.WALL, T.DESK, T.CABINET, T.SOFA, T.TABLE, T.BUILDING,
  T.LOCKER, T.BOARD, T.CHAIR, T.TREE, T.FENCE, T.LAMP,
  T.BED, T.SHELF, T.SINK, T.STOVE, T.FRIDGE, T.TOILET,
  T.BATHTUB, T.MIRROR, T.BOOKSHELF, T.BENCH,
  T.WINDOW, T.HOUSE_WALL, T.PAINTING, T.PLANT_POT,
  T.NPC, T.BODY, T.LOCKED_DOOR, T.CLOCK,
];
