// Pixel art feita à mão em ASCII. Cada letra aponta para uma cor da paleta;
// "." é transparente. Para trocar por arte final, basta carregar PNGs no BootScene.
// Este arquivo é só dados (sem Phaser), então dá para testar fora do navegador.

export const SPRITES = {
  // ---- Ansiedade: nuvem de tempestade que te faz viver no amanhã ----
  ansiedade: {
    pal: { K: 0x14121f, G: 0x4f5075, H: 0x6b6d96, W: 0xffffff, Y: 0xffd84a },
    rows: [
      '.....KKKK.........',
      '...KKHHHHKK..KK...',
      '..KHHHGGGGKKKHHK..',
      '.KHHGGGGGGGGGGGGK.',
      'KHGGGGGGGGGGGGGGGK',
      'KGGWWGGGGGGWWGGGGK',
      'KGGWKGGGGGGWKGGGGK',
      'KGGGGGGGGGGGGGGGGK',
      '.KGGGGKKKKKGGGGGK.',
      '..KGGKGGGGGKGGGK..',
      '...KKGGGGGGGKKK...',
      '....Y..KK..Y..Y...',
      '...YY..Y..YY...Y..',
    ],
  },

  // ---- Raiva: brasa de fogo de cara fechada ----
  raiva: {
    pal: { K: 0x2a0c0c, R: 0xd8342b, O: 0xff8a2b, Y: 0xffd84a, W: 0xffffff },
    rows: [
      '.......K........',
      '......KRK...K...',
      '..K...KRRK.KRK..',
      '.KRK.KRRRKKRRK..',
      '.KRRKKRORRRRRK..',
      '..KRRRROOORRRK..',
      '..KRKKOOOOKKRK..',
      '.KRROWKOOKWORRK.',
      '.KRROWWOOWWORRK.',
      '.KRRROOYYOOORRK.',
      '.KRRROKKKKKORRK.',
      '..KRROKWKWKORK..',
      '..KRRROKKKORRK..',
      '...KRRRROORRK...',
      '....KKRRRRKK....',
      '......KKKK......',
    ],
  },

  // ---- Desânimo: massa pesada, olhos meio fechados ----
  desanimo: {
    pal: { K: 0x16202b, B: 0x62748a, D: 0x4a5a6e, W: 0xdfe6ee },
    rows: [
      '......KKKKKKKK......',
      '....KKBBBBBBBBKK....',
      '...KBBBBBBBBBBBBK...',
      '..KBBBBBBBBBBBBBBK..',
      '.KBBBBBBBBBBBBBBBBK.',
      '.KBBBWWWBBBBWWWBBBK.',
      '.KBBBKKKBBBBKKKBBBK.',
      'KBBBBBBBBBBBBBBBBBBK',
      'KBBBBBBBKKKKBBBBBBBK',
      'KBBBBBBBBBBBBBBBBBBK',
      'KDBBBBBBBBBBBBBBBBDK',
      '.KDDBBBBBBBBBBBBDDK.',
      '..KKDDDDDDDDDDDDKK..',
      '....KKKKKKKKKKKK....',
    ],
  },

  // ---- Inveja: o monstro de olhos verdes (chefe final) ----
  inveja: {
    pal: {
      K: 0x0c1a10, G: 0x2f7a3a, D: 0x1f5a2b, W: 0xf4f7e6,
      L: 0x9be34a, T: 0xffffff, d: 0x174a22,
    },
    rows: [
      '.......KKKKKKKKKK.......',
      '.....KKGGGGGGGGGGKK.....',
      '....KGGGGGGGGGGGGGGK....',
      '...KGGGGGGGGGGGGGGGGK...',
      '..KGGGGGGWWWWWWGGGGGGK..',
      '..KGGGGGWWWWWWWWGGGGGK..',
      '.KGGGGGWWLLLLLLWWGGGGGK.',
      '.KGGGGWWLLLLLLLLWWGGGGK.',
      '.KGGGGWLLLLKKLLLLWGGGGK.',
      '.KGGGGWLLLLKKLLLLWGGGGK.',
      '.KGGGGWLLLLKKLLLLWGGGGK.',
      '.KGGGGWWLLLKKLLLWWGGGGK.',
      '..KGGGGWWLLLLLLWWGGGGK..',
      '..KGGGGGWWWWWWWWGGGGGK..',
      '...KGGGGGGWWWWGGGGGGK...',
      '...KGGGGGGGGGGGGGGGGK...',
      '..KGGdGGKKKKKKKKGGdGGK..',
      '..KGGGGKTKTKTKTKTKGGGK..',
      '..KGGGGGKKKKKKKKKGGGGK..',
      '.KGGGKGGGGGGGGGGGKGGGGK.',
      '.KGGK.KGGGGGGGGGK.KGGK..',
      '.KGK...KGGKKGGGK...KGK..',
      '..K.....K....K......K...',
    ],
  },

  // ---- Alabomi: pai de santo, roupas brancas e guias de contas ----
  alabomi: {
    pal: {
      K: 0x16100c, S: 0x5a3820, s: 0x452a17, W: 0xf4f1e8, w: 0xd3cdbd,
      B: 0xcfcfcf, R: 0xd94b5b, U: 0x2f6fb5, Y: 0xe6b422, G: 0x3c9b4f,
    },
    rows: [
      '...KKKKKKKK...',
      '..KWWWWWWWWK..',
      '..KWWWWWWWWK..',
      '..KKSSSSSSKK..',
      '...KSKSSKSK...',
      '...KSSSSSSK...',
      '...KBBBBBBK...',
      '...KBBKKBBK...',
      '....KBBBBK....',
      '..KWRUYGRUWK..',
      '.KWWRUYGRUWWK.',
      '.KWWWRUYGRWWK.',
      '.KSKWWRUYGKSK.',
      '.KSKWWWWWWKSK.',
      '..KKWWWWWWKK..',
      '...KWWWWWWK...',
      '...KWWWWWWK...',
      '...KWWKKWWK...',
      '...KWWK.KWWK..',
      '...KWWK.KWWK..',
      '...KssK.KssK..',
      '...KKKK.KKKK..',
    ],
  },

  // ---- Projéteis e itens ----
  orb: {
    pal: { K: 0x222222, W: 0xffffff },
    rows: [
      '..KKKK..',
      '.KWWWWK.',
      'KWWWWWWK',
      'KWWWWWWK',
      'KWWWWWWK',
      'KWWWWWWK',
      '.KWWWWK.',
      '..KKKK..',
    ],
  },
  arrow: {
    pal: { K: 0x2b1b12, W: 0xffffff, G: 0xbbbbbb },
    rows: [
      '.KK.........K..',
      'KWWKKKKKKKKKWK.',
      '.KKWWWWWWWWWWWK',
      '........KKKKKK.',
    ],
  },
  axe: {
    pal: { K: 0x222222, W: 0xffffff, G: 0xb8b8b8, B: 0x6b3f22 },
    rows: [
      '.KK......KK.',
      'KWWK....KWWK',
      'KWGWK..KWGWK',
      'KWGWKBBKWGWK',
      'KWGWKBBKWGWK',
      'KWWK.BB.KWWK',
      '.KK..BB..KK.',
    ],
  },
  luz: {
    pal: { K: 0x7a5a10, Y: 0xffd84a, W: 0xfff6c8 },
    rows: [
      '.KKK.',
      'KYWYK',
      'KYYYK',
      '.KKK.',
    ],
  },
  coracao: {
    pal: { K: 0x4a0f1a, R: 0xff4b5f, W: 0xffc2cb },
    rows: [
      '.KK.KK.',
      'KRWRKRK',
      'KRRRRRK',
      '.KRRRK.',
      '..KRK..',
      '...K...',
    ],
  },
  portal: {
    pal: { W: 0xffffff, Y: 0xfff3b0, L: 0xffe680 },
    rows: [
      '....LLLLLL....',
      '..LLYYYYYYLL..',
      '.LYYYWWWWYYYL.',
      '.LYYWWWWWWYYL.',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      'LYYWWWWWWWWYYL',
      '.LYYWWWWWWYYL.',
      '.LYYYWWWWYYYL.',
      '..LLYYYYYYLL..',
      '....LLLLLL....',
    ],
  },
};

// Búzios para a cena de consulta
export const COWRIES = {
  open: {
    pal: { K: 0x3b2a1a, W: 0xf0e2bf, w: 0xd9c9a0 },
    rows: ['..wwww..', '.WWWWWW.', 'WWKKKKWW', 'WWKKKKWW', '.WWWWWW.', '..wwww..'],
  },
  closed: {
    pal: { W: 0xd9c9a0, w: 0xb8a67c },
    rows: ['..wwww..', '.WWWWWW.', 'WWWwwWWW', 'WWWWWWWW', '.WWWWWW.', '..wwww..'],
  },
};
