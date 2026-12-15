// Os 11 orixás do jogo. Cada um tem:
//   - 2 poderes (tecla X e tecla C): { nome, desc, custo (axé), recarga (ms), use(scene, p, o) }
//   - 1 atributo passivo ligado à personalidade: { nome, desc, apply(p) }
//   - bênção (fala do orixá), saudação, título e cor.
// O medalhão de cada um fica em public/assets/medallions/<id>.png.
//
// ATENÇÃO: nomes, títulos, saudações, cores e falas são um ponto de partida,
// escritos de memória. Peça a revisão de alguém de terreiro antes de publicar.
//
// API usada pelos poderes (GameScene): fx, slashFx, damageRect, damageCircle,
// shoot, zone, stun, nearestEnemies. Jogador (Player): heal, addShield, dash,
// teleport, makeInvul, facing, x, y.

export const ORIXA_ORDER = [
  'oxala', 'iemanja', 'oxossi', 'oxum', 'xango', 'iansa',
  'omolu', 'nana', 'exu', 'oxumare', 'ossain',
];

const RAINBOW = [0xe03a3a, 0xf08a24, 0xf2d02e, 0x3c9b4f, 0x3a86d6, 0x8a5bc2];

export const ORIXAS = {
  // ------------------------------------------------------------------ Oxalá
  oxala: {
    id: 'oxala', nome: 'Oxalá', titulo: 'Senhor da paz e da criação',
    saudacao: 'Epa Babá!', cor: 0xf4f1e8,
    bencao: 'Eu sou a calma que vem antes de toda criação. Leve a minha paz: quem se acalma enxerga o caminho.',
    atributo: {
      nome: 'Serenidade',
      desc: 'A calma de Oxalá: o axé se recupera 60% mais rápido.',
      apply(p) { p.energyRegen *= 1.6; },
    },
    poderes: [
      {
        nome: 'Manto da Paz', desc: 'Um manto branco te deixa intocável por 2 segundos.',
        custo: 14, recarga: 7000,
        use(s, p, o) { p.makeInvul(2000); s.fx(p.x, p.y, o.cor, 22); },
      },
      {
        nome: 'Luz Branca', desc: 'Pulso de luz que fere e paralisa as sombras ao redor.',
        custo: 12, recarga: 1800,
        use(s, p, o) {
          s.fx(p.x, p.y, o.cor, 30);
          s.damageCircle(p.x, p.y, 52, 2, p.x).forEach((e) => e.stun(900));
        },
      },
    ],
  },

  // ---------------------------------------------------------------- Iemanjá
  iemanja: {
    id: 'iemanja', nome: 'Iemanjá', titulo: 'Mãe das águas salgadas',
    saudacao: 'Odoyá!', cor: 0x3a86d6,
    bencao: 'Eu sou o mar que acolhe todos os filhos. Leve o meu abraço: ninguém precisa carregar o peso sozinho.',
    atributo: {
      nome: 'Acolhimento',
      desc: 'O abraço do mar: +1 coração de vida máxima.',
      apply(p) { p.maxHp += 1; p.hp += 1; },
    },
    poderes: [
      {
        nome: 'Onda Protetora', desc: 'Uma onda atravessa os inimigos à sua frente.',
        custo: 10, recarga: 900,
        use(s, p, o) {
          s.shoot({ x: p.x + p.facing * 10, y: p.y, vx: p.facing * 150, dmg: 2, color: o.cor, scale: 2, pierce: true, life: 800 });
        },
      },
      {
        nome: 'Escudo do Mar', desc: 'Uma bolha de água absorve os próximos 2 golpes.',
        custo: 18, recarga: 8000,
        use(s, p, o) { p.addShield(2); s.fx(p.x, p.y, o.cor, 20); },
      },
    ],
  },

  // ----------------------------------------------------------------- Oxóssi
  oxossi: {
    id: 'oxossi', nome: 'Oxóssi', titulo: 'Caçador, senhor da mata',
    saudacao: 'Okê Arô!', cor: 0x3c9b4f,
    bencao: 'Eu sou o caçador que enxerga longe. Leve a minha flecha: mire com calma e nunca perca o rumo da mata.',
    atributo: {
      nome: 'Mira Certeira',
      desc: 'O foco do caçador: o golpe básico fica 30% mais rápido.',
      apply(p) { p.attackDelay *= 0.7; },
    },
    poderes: [
      {
        nome: 'Flecha da Mata', desc: 'Uma flecha rápida e certeira.',
        custo: 6, recarga: 350,
        use(s, p, o) {
          s.shoot({ x: p.x + p.facing * 8, y: p.y - 2, vx: p.facing * 300, dmg: 2, tex: 'arrow', color: 0xffffff, life: 900 });
        },
      },
      {
        nome: 'Chuva de Flechas', desc: 'Cinco flechas caem do céu à sua frente.',
        custo: 16, recarga: 2200,
        use(s, p, o) {
          for (let i = 0; i < 5; i++) {
            s.shoot({ x: p.x + p.facing * (24 + i * 20), y: p.y - 100 - i * 6, vx: 0, vy: 230, dmg: 2, tex: 'arrow', color: 0xffffff, life: 900 });
          }
        },
      },
    ],
  },

  // ------------------------------------------------------------------- Oxum
  oxum: {
    id: 'oxum', nome: 'Oxum', titulo: 'Senhora das águas doces e do amor',
    saudacao: 'Ora yê yê ô!', cor: 0xe6b422,
    bencao: 'Eu sou a água doce que cura e encanta. Leve a minha doçura: quem se cuida e se ama segue mais longe.',
    atributo: {
      nome: 'Prosperidade',
      desc: 'A fartura de Oxum: cada sombra derrotada devolve +4 de axé.',
      apply(p) { p.energyOnKill += 4; },
    },
    poderes: [
      {
        nome: 'Águas que Curam', desc: 'Uma cachoeira dourada restaura 2 corações.',
        custo: 20, recarga: 5000,
        use(s, p, o) { p.heal(2); s.fx(p.x, p.y, o.cor, 24); },
      },
      {
        nome: 'Brilho do Abebê', desc: 'O espelho de Oxum ofusca as sombras: ficam paradas por 2 segundos.',
        custo: 14, recarga: 3000,
        use(s, p, o) {
          s.fx(p.x, p.y, 0xffffff, 26);
          s.damageCircle(p.x, p.y, 84, 1, p.x).forEach((e) => e.stun(2000));
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Xangô
  xango: {
    id: 'xango', nome: 'Xangô', titulo: 'Senhor da justiça e do trovão',
    saudacao: 'Kaô Kabiecilê!', cor: 0xb5302a,
    bencao: 'Eu sou a justiça que ressoa no trovão. Leve o meu fogo: seja firme e faça valer a verdade.',
    atributo: {
      nome: 'Justiça',
      desc: 'A firmeza de Xangô: todos os seus golpes causam 25% mais dano.',
      apply(p) { p.dmgMult *= 1.25; },
    },
    poderes: [
      {
        nome: 'Trovão da Justiça', desc: 'Raios caem em volta de você e fulminam tudo por perto.',
        custo: 24, recarga: 2500,
        use(s, p, o) {
          s.cameras.main.shake(160, 0.005);
          for (let i = -2; i <= 2; i++) s.bolt(p.x + i * 28, p.y, 0xffffff);
          s.damageRect(p.x - 80, p.y - 90, 160, 120, 4, p.x);
        },
      },
      {
        nome: 'Machado Duplo', desc: 'O oxê giratório atravessa quem estiver no caminho.',
        custo: 12, recarga: 900,
        use(s, p, o) {
          s.shoot({ x: p.x + p.facing * 10, y: p.y, vx: p.facing * 190, dmg: 3, tex: 'axe', color: 0xffffff, spin: true, pierce: true, life: 850 });
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Iansã
  iansa: {
    id: 'iansa', nome: 'Iansã', titulo: 'Senhora dos ventos e das tempestades',
    saudacao: 'Eparrey!', cor: 0xf08a24,
    bencao: 'Eu sou o vento que muda tudo de lugar. Leve a minha coragem: nenhuma sombra alcança quem não para de avançar.',
    atributo: {
      nome: 'Coragem',
      desc: 'A bravura de Iansã: você corre 20% mais rápido.',
      apply(p) { p.speed *= 1.2; },
    },
    poderes: [
      {
        nome: 'Rajada de Vento', desc: 'Um avanço veloz que te protege e corta quem estiver na frente.',
        custo: 10, recarga: 700,
        use(s, p, o) {
          p.dash(p.facing, 320, 220, 320);
          s.fx(p.x, p.y, o.cor, 14);
          s.damageRect(p.facing > 0 ? p.x : p.x - 70, p.y - 14, 70, 28, 2, p.x - p.facing * 20);
        },
      },
      {
        nome: 'Tempestade de Raios', desc: 'Raios caem sobre as sombras mais próximas.',
        custo: 22, recarga: 3200,
        use(s, p, o) {
          const alvos = s.nearestEnemies(p.x, p.y, 170, 4);
          const xs = alvos.length ? alvos.map((e) => e.x) : [p.x + p.facing * 50, p.x + p.facing * 100];
          xs.forEach((x) => { s.bolt(x, p.y, o.cor); s.damageRect(x - 14, p.y - 100, 28, 140, 3, x); });
          s.cameras.main.shake(120, 0.004);
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Omolu
  omolu: {
    id: 'omolu', nome: 'Omolu', titulo: 'Senhor da cura e da transformação',
    saudacao: 'Atotô!', cor: 0xc89b3c,
    bencao: 'Eu sou o curador das feridas. Leve as minhas flores: toda ferida pode florescer.',
    atributo: {
      nome: 'Resiliência',
      desc: 'A força de quem já curou muito: ao ser ferido, fica protegido por mais tempo e é empurrado menos.',
      apply(p) { p.invulMs = 1700; p.knockMult = 0.5; },
    },
    poderes: [
      {
        nome: 'Pipocas de Obaluaê', desc: 'As pipocas explodem em flores e ferem as sombras ao redor.',
        custo: 14, recarga: 1600,
        use(s, p, o) {
          s.fx(p.x, p.y, 0xffffff, 40);
          s.fx(p.x, p.y, o.cor, 20);
          s.damageCircle(p.x, p.y - 4, 60, 3, p.x);
        },
      },
      {
        nome: 'Manto de Palha', desc: 'A palha te protege de 1 golpe e cura 1 coração.',
        custo: 16, recarga: 7000,
        use(s, p, o) { p.addShield(1); p.heal(1); s.fx(p.x, p.y, o.cor, 20); },
      },
    ],
  },

  // ------------------------------------------------------------------- Nanã
  nana: {
    id: 'nana', nome: 'Nanã', titulo: 'Senhora da lama e da ancestralidade',
    saudacao: 'Saluba!', cor: 0x9a6bd1,
    bencao: 'Eu sou a mais antiga, a lama de onde a vida nasceu. Leve a minha paciência: o tempo guarda a sabedoria de quem sabe esperar.',
    atributo: {
      nome: 'Paciência',
      desc: 'A sabedoria dos mais velhos: todos os poderes recarregam 25% mais rápido.',
      apply(p) { p.cdMult *= 0.75; },
    },
    poderes: [
      {
        nome: 'Lama Ancestral', desc: 'Uma poça de lama sagrada que atrasa e fere as sombras.',
        custo: 14, recarga: 3500,
        use(s, p, o) {
          s.zone({ x: p.x + p.facing * 50, y: p.y + 8, w: 96, h: 18, color: 0x5a3b2e, dur: 4500, dmg: 0.6, slow: 0.4 });
        },
      },
      {
        nome: 'Ibiri', desc: 'Um golpe pesado do ibiri, com muito alcance e força.',
        custo: 8, recarga: 800,
        use(s, p, o) {
          s.slashFx(p.x + p.facing * 26, p.y, o.cor, p.facing, 52, 34);
          s.damageRect(p.facing > 0 ? p.x + 2 : p.x - 54, p.y - 17, 52, 34, 3.5, p.x);
        },
      },
    ],
  },

  // -------------------------------------------------------------------- Exu
  exu: {
    id: 'exu', nome: 'Exu', titulo: 'Mensageiro, senhor dos caminhos',
    saudacao: 'Laroyê!', cor: 0xff3b3b,
    bencao: 'Eu sou o mensageiro, aquele que abre e fecha os caminhos. Leve a minha astúcia: quem sabe se reinventar nunca fica sem saída.',
    atributo: {
      nome: 'Malandragem',
      desc: 'A esperteza de Exu: você pode dar um pulo duplo.',
      apply(p) { p.maxJumps = 2; },
    },
    poderes: [
      {
        nome: 'Passo da Encruzilhada', desc: 'Some e reaparece logo à frente, intocável por um instante.',
        custo: 10, recarga: 1200,
        use(s, p, o) {
          s.fx(p.x, p.y, o.cor, 16);
          s.damageRect(p.facing > 0 ? p.x : p.x - 70, p.y - 14, 70, 28, 1, p.x - p.facing * 10);
          p.teleport(p.facing * 70);
          p.makeInvul(450);
          s.fx(p.x, p.y, o.cor, 16);
        },
      },
      {
        nome: 'Tridente Flamejante', desc: 'Uma bola de fogo que atravessa as sombras.',
        custo: 14, recarga: 1000,
        use(s, p, o) {
          s.shoot({ x: p.x + p.facing * 10, y: p.y, vx: p.facing * 210, dmg: 2.5, color: o.cor, scale: 1.8, pierce: true, life: 800 });
        },
      },
    ],
  },

  // ---------------------------------------------------------------- Oxumarê
  oxumare: {
    id: 'oxumare', nome: 'Oxumarê', titulo: 'Senhor do arco-íris e da renovação',
    saudacao: 'Arroboboi!', cor: 0x30c0b0,
    bencao: 'Eu sou a serpente e o arco-íris, a renovação eterna. Leve os meus ciclos: tudo o que cai se levanta, tudo o que termina recomeça.',
    atributo: {
      nome: 'Renovação',
      desc: 'Os ciclos da vida: você recupera 1 coração a cada 20 segundos.',
      apply(p) { p.hpRegenEvery = 20000; },
    },
    poderes: [
      {
        nome: 'Arco-Íris', desc: 'Um arco de cores à frente atinge tudo o que estiver perto e acima.',
        custo: 14, recarga: 1800,
        use(s, p, o) {
          s.rainbow(p.x + p.facing * 8, p.y + 6, p.facing, RAINBOW);
          s.damageRect(p.facing > 0 ? p.x : p.x - 76, p.y - 56, 76, 66, 2.5, p.x);
        },
      },
      {
        nome: 'Serpente Cíclica', desc: 'Você se enrola como a serpente e atravessa as sombras, sem ser tocado.',
        custo: 12, recarga: 1500,
        use(s, p, o) {
          p.dash(p.facing, 260, 320, 420);
          s.fx(p.x, p.y, o.cor, 14);
          [0, 120, 240].forEach((t) => s.time.delayedCall(t, () => {
            if (p.dead) return;
            s.damageRect(p.x - 18, p.y - 14, 36, 28, 2, p.x - p.facing * 10);
          }));
        },
      },
    ],
  },

  // ----------------------------------------------------------------- Ossain
  ossain: {
    id: 'ossain', nome: 'Ossain', titulo: 'Senhor das folhas e da cura',
    saudacao: 'Ewé ô!', cor: 0x7ccf4a,
    bencao: 'Eu guardo o segredo de cada folha. Leve o meu conhecimento: a cura já está na natureza, é só aprender a ouvir.',
    atributo: {
      nome: 'Conhecimento das Folhas',
      desc: 'O saber das ervas: todos os poderes custam 25% menos axé.',
      apply(p) { p.costMult *= 0.75; },
    },
    poderes: [
      {
        nome: 'Folha Curativa', desc: 'Uma folha sagrada restaura 2 corações.',
        custo: 18, recarga: 5000,
        use(s, p, o) { p.heal(2); s.fx(p.x, p.y, o.cor, 24); },
      },
      {
        nome: 'Pássaro de Ossain', desc: 'O pássaro de uma perna só voa atrás da sombra mais próxima.',
        custo: 12, recarga: 1400,
        use(s, p, o) {
          s.shoot({ x: p.x, y: p.y - 10, vx: p.facing * 140, dmg: 2.5, color: o.cor, scale: 1.3, homing: true, life: 2600 });
        },
      },
    ],
  },
};

// Escolhe o orixá com mais pontos; em caso de empate, sorteia entre os empatados.
export function orixaFromScores(scores = {}) {
  const max = Math.max(0, ...ORIXA_ORDER.map((id) => scores[id] || 0));
  const top = ORIXA_ORDER.filter((id) => (scores[id] || 0) === max);
  return top[Math.floor(Math.random() * top.length)];
}
