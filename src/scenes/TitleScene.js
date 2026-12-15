import Phaser from 'phaser';
import { W, H, VW, VH, ZOOM, ts } from '../config.js';
import { ORIXA_ORDER } from '../data/orixas.js';

// Tela de abertura: nome do jogo + botão INICIAR.
export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.starting = false;

    // floresta noturna com camadas se movendo devagar
    this.add.image(0, 0, 'forest_sky').setOrigin(0).setScale(ZOOM);
    this.layers = [
      this.add.tileSprite(0, 0, VW, VH, 'forest_far').setOrigin(0).setScale(ZOOM),
      this.add.tileSprite(0, 0, VW, VH, 'forest_mid').setOrigin(0).setScale(ZOOM),
      this.add.tileSprite(0, 0, VW, VH, 'forest_near').setOrigin(0).setScale(ZOOM),
    ];
    this.add.rectangle(0, 0, W, H, 0x000000, 0.35).setOrigin(0);

    // vaga-lumes
    this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: W }, y: { min: 120, max: H },
      lifespan: 4000, speed: { min: 4, max: 14 }, angle: { min: 200, max: 340 },
      scale: { start: 2, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: 0xfff0a0, frequency: 220,
    });

    // nome do jogo
    this.add.text(W / 2, 92, 'EM BUSCA DE', ts(20, '#cfc8e6', { title: true })).setOrigin(0.5);
    const titulo = this.add.text(W / 2, 156, 'Ẹ̀dá ọ̀run', ts(60, '#ffd97a', { title: true, thick: 8, stroke: '#3b2410' })).setOrigin(0.5);
    this.tweens.add({ targets: titulo, y: 150, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(W / 2, 214, 'uma jornada de axé e proteção', ts(20, '#e9e4ff')).setOrigin(0.5);

    this.makeButton();

    // medalhões decorativos
    const gap = 62;
    const x0 = W / 2 - (gap * (ORIXA_ORDER.length - 1)) / 2;
    ORIXA_ORDER.forEach((id, i) => {
      const m = this.add.image(x0 + i * gap, 392, `med_${id}`).setDisplaySize(46, 46).setAlpha(0.9);
      this.tweens.add({ targets: m, y: 386, duration: 1400, yoyo: true, repeat: -1, delay: i * 120, ease: 'Sine.easeInOut' });
    });

    this.add.text(W - 10, H - 6, 'demo v0.2', ts(14, '#8e88ad', { thick: 2, noShadow: true })).setOrigin(1, 1);

    this.input.keyboard.once('keydown-ENTER', () => this.start());
    this.input.keyboard.once('keydown-SPACE', () => this.start());
  }

  makeButton() {
    const bx = W / 2, by = 296, bw = 280, bh = 62;
    const g = this.add.graphics();
    const draw = (hover) => {
      g.clear();
      g.fillStyle(hover ? 0xffd97a : 0x1b1535, 0.95).fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
      g.lineStyle(4, 0xffd97a, 1).strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
    };
    draw(false);
    this.btnText = this.add.text(bx, by, 'INICIAR', ts(24, '#ffd97a', { title: true })).setOrigin(0.5);

    const zone = this.add.zone(bx, by, bw, bh).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => { draw(true); this.btnText.setColor('#1b1535').setStroke('#ffd97a', 0); });
    zone.on('pointerout', () => { draw(false); this.btnText.setColor('#ffd97a').setStroke('#0b0a14', 4); });
    zone.on('pointerdown', () => this.start());

    const hint = this.add.text(bx, by + 56, 'clique ou aperte ENTER', ts(16, '#cfc8e6', { noShadow: true, thick: 3 })).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
  }

  start() {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('CharacterSelect'));
  }

  update(_, delta) {
    const d = delta / 1000;
    this.layers[0].tilePositionX += 2 * d;
    this.layers[1].tilePositionX += 5 * d;
    this.layers[2].tilePositionX += 10 * d;
  }
}
