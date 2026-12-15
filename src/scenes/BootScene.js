import Phaser from 'phaser';
import { W, H, VW, VH, ts } from '../config.js';
import { SPRITES, COWRIES } from '../data/sprites.js';
import { ORIXA_ORDER } from '../data/orixas.js';

// Gera as texturas provisórias por código e carrega os medalhões.
// Para usar arte final: troque os generateTexture por this.load.image/spritesheet.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const bar = this.add.rectangle(W / 2 - 150, H / 2, 0, 10, 0xffd97a).setOrigin(0, 0.5);
    this.add.rectangle(W / 2, H / 2, 304, 14).setStrokeStyle(2, 0xffffff, 0.6);
    this.add.text(W / 2, H / 2 - 28, 'Carregando...', ts(18)).setOrigin(0.5);
    this.load.on('progress', (v) => { bar.width = 300 * v; });

    this.load.setPath(`${import.meta.env.BASE_URL}assets/medallions/`);
    ORIXA_ORDER.forEach((id) => this.load.image(`med_${id}`, `${id}.png`));
  }

  create() {
    // arte dos medalhões é grande e suave: filtro linear (o resto do jogo é "nearest")
    ORIXA_ORDER.forEach((id) =>
      this.textures.get(`med_${id}`).setFilter(Phaser.Textures.FilterMode.LINEAR));

    this.registry.set('scores', {});
    this.registry.set('hero', 'asafe');

    for (const [key, s] of Object.entries(SPRITES)) this.ascii(key, s.rows, s.pal);
    this.ascii('cowrie_open', COWRIES.open.rows, COWRIES.open.pal);
    this.ascii('cowrie_closed', COWRIES.closed.rows, COWRIES.closed.pal);

    ['asafe', 'amara'].forEach((who) => {
      for (let f = 0; f < 3; f++) this.make2(`${who}_${f}`, 14, 22, (g) => this.drawHero(g, who === 'amara', f));
      this.anims.create({
        key: `${who}_walk`,
        frames: [1, 2].map((f) => ({ key: `${who}_${f}` })),
        frameRate: 8,
        repeat: -1,
      });
    });

    this.make2('particle', 2, 2, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 2, 2));
    this.makeTiles();
    this.makeForest();

    this.scene.start('Title');
  }

  // ------------------------------------------------------------ utilitários
  make2(key, w, h, draw) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }

  ascii(key, rows, pal) {
    this.make2(key, rows[0].length, rows.length, (g) => {
      rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (pal[ch] !== undefined) g.fillStyle(pal[ch]).fillRect(x, y, 1, 1);
      }));
    });
  }

  // ----------------------------------------------------------------- heróis
  // Asafe: cabelo curto, roupa branca, calça. Amara: turbante, tranças, saia rodada.
  drawHero(g, fem, f) {
    const skin = fem ? 0x8a5632 : 0x6f4529;
    const white = 0xf4f1e8, shade = 0xd3cdbd, hair = 0x1a1210, shoe = 0x3b2a1a;
    const r = (c, x, y, w, h) => g.fillStyle(c).fillRect(x, y, w, h);

    // pernas / saia
    if (fem) {
      const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
      r(white, 3, 16, 8, 2);
      r(white, 2, 18, 10, 2);
      r(white, 2 + sway, 20, 10, 1);
      r(shade, 2 + sway, 20, 10, 1);
      r(skin, 5, 21, 2, 1); r(skin, 8, 21, 2, 1);
    } else {
      const lx = f === 1 ? 3 : f === 2 ? 5 : 4;
      const rx = f === 1 ? 8 : f === 2 ? 6 : 7;
      r(white, lx, 17, 3, 3); r(white, rx, 17, 3, 3);
      r(shade, lx, 19, 3, 1); r(shade, rx, 19, 3, 1);
      r(shoe, lx, 20, 3, 2); r(shoe, rx, 20, 3, 2);
    }

    // tronco, guias e braços
    r(white, 3, 10, 8, 7); r(shade, 9, 10, 2, 7);
    r(fem ? 0xe6b422 : 0x2f6fb5, 5, 10, 4, 1); // guia (colar de contas)
    r(white, 1, 10, 2, 3); r(skin, 1, 13, 2, 3);
    r(white, 11, 10, 2, 3); r(skin, 11, 13, 2, 3);

    // cabeça
    r(skin, 4, 3, 6, 7);
    r(0x000000, 5, 6, 1, 1); r(0x000000, 8, 6, 1, 1);
    r(0x4a2a18, 6, 8, 2, 1); // boca
    if (fem) {
      r(white, 3, 1, 8, 3); r(white, 4, 0, 6, 1); r(0xc9a227, 3, 3, 8, 1); // turbante
      r(hair, 3, 4, 1, 7); r(hair, 10, 4, 1, 7); // tranças
    } else {
      r(hair, 3, 1, 8, 3); r(hair, 4, 0, 6, 1); r(hair, 3, 4, 1, 2); r(hair, 10, 4, 1, 2);
    }
  }

  // ------------------------------------------------------------------ chão
  makeTiles() {
    this.make2('tile', 16, 16, (g) => {
      g.fillStyle(0x4a3324).fillRect(0, 0, 16, 16);
      g.fillStyle(0x3a2619).fillRect(2, 8, 4, 2).fillRect(9, 12, 5, 2).fillRect(11, 7, 2, 2);
      g.fillStyle(0x5a4030).fillRect(5, 5, 3, 1).fillRect(1, 13, 3, 1);
      g.fillStyle(0x2f6a35).fillRect(0, 0, 16, 4);
      g.fillStyle(0x4f9a46).fillRect(0, 0, 16, 2);
      g.fillStyle(0x6fc05a).fillRect(1, 0, 2, 1).fillRect(7, 0, 3, 1).fillRect(13, 0, 2, 1);
      g.fillStyle(0x2f6a35).fillRect(3, 4, 2, 2).fillRect(10, 4, 3, 1);
    });
  }

  // --------------------------------------------------------------- floresta
  // Camadas 384x216 que se repetem na horizontal (parallax feito no GameScene).
  makeForest() {
    const rnd = new Phaser.Math.RandomDataGenerator(['floresta-eda-orun']);

    // céu noturno com lua
    this.make2('forest_sky', VW, VH, (g) => {
      const bands = [0x070b1a, 0x0a1426, 0x0d1d2e, 0x112a36, 0x16363f, 0x1c4546];
      bands.forEach((c, i) => g.fillStyle(c).fillRect(0, (i * VH) / bands.length, VW, VH / bands.length + 1));
      for (let i = 0; i < 70; i++) {
        g.fillStyle(0xffffff, rnd.realInRange(0.3, 0.9)).fillRect(rnd.between(0, VW), rnd.between(0, 90), 1, 1);
      }
      g.fillStyle(0xdad7f0, 0.18).fillCircle(300, 44, 30);
      g.fillStyle(0xdad7f0, 0.9).fillCircle(300, 44, 17);
      g.fillStyle(0x0a1426, 0.45).fillCircle(294, 40, 15);
    });

    const wrap = (draw) => [-VW, 0, VW].forEach((o) => draw(o));

    // árvores ao longe (silhuetas azul-esverdeadas)
    this.make2('forest_far', VW, VH, (g) => {
      for (let x = 0; x < VW; x += 22) {
        const cx = x + rnd.between(-4, 4);
        const top = rnd.between(70, 110);
        wrap((o) => {
          g.fillStyle(0x10303a).fillRect(cx + o - 2, top + 20, 4, VH);
          g.fillStyle(0x10303a).fillCircle(cx + o, top + 12, rnd.between(15, 20));
          g.fillStyle(0x143b45).fillCircle(cx + o + 5, top + 6, 13);
        });
      }
      g.fillStyle(0x0d2830).fillRect(0, 170, VW, VH - 170);
    });

    // árvores do meio, com copas folhudas, vinhas e feixes de luar
    this.make2('forest_mid', VW, VH, (g) => {
      for (let x = 10; x < VW; x += 54) {
        const cx = x + rnd.between(-8, 8);
        const top = rnd.between(30, 70);
        wrap((o) => {
          g.fillStyle(0x16281e).fillRect(cx + o - 5, top + 30, 10, VH);
          g.fillStyle(0x1d3a26).fillRect(cx + o - 5, top + 30, 3, VH);
          g.fillStyle(0x0f3a2a).fillCircle(cx + o, top + 22, 30);
          g.fillStyle(0x145238).fillCircle(cx + o - 14, top + 32, 20);
          g.fillStyle(0x145238).fillCircle(cx + o + 16, top + 30, 22);
          g.fillStyle(0x1c6a46).fillCircle(cx + o - 4, top + 12, 16);
          // vinhas
          for (let v = 0; v < 3; v++) {
            const vx = cx + o + rnd.between(-18, 18);
            g.fillStyle(0x1c6a46).fillRect(vx, top + 40, 1, rnd.between(20, 50));
          }
        });
      }
      g.fillStyle(0xdfe9ff, 0.05);
      for (const bx of [60, 170, 290]) g.fillTriangle(bx, 0, bx + 26, 0, bx + 80, VH).fillTriangle(bx, 0, bx - 14, 0, bx + 60, VH);
    });

    // troncos grossos em primeiro plano (escuros, esparsos)
    this.make2('forest_near', VW, VH, (g) => {
      for (const x of [34, 210, 332]) {
        wrap((o) => {
          g.fillStyle(0x07140f).fillRect(x + o - 9, 0, 18, VH);
          g.fillStyle(0x0d2018).fillRect(x + o - 9, 0, 4, VH);
          g.fillStyle(0x07140f).fillTriangle(x + o - 9, 190, x + o - 22, VH, x + o, VH).fillTriangle(x + o + 9, 190, x + o + 22, VH, x + o, VH);
          g.fillStyle(0x0f2a1c).fillRect(x + o - 22, 40, 44, 6);
        });
      }
      g.fillStyle(0x0a1b13, 0.9);
      for (let x = 0; x < VW; x += 14) g.fillRect(x, rnd.between(0, 10), 14, 4);
    });
  }
}
