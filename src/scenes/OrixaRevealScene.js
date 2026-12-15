import Phaser from 'phaser';
import { W, H, ts, hex } from '../config.js';
import { ORIXAS } from '../data/orixas.js';
import { drawBackground } from './backgrounds.js';

// Revelação do orixá do orí: medalhão grande + nome, atributo e poderes.
export default class OrixaRevealScene extends Phaser.Scene {
  constructor() {
    super('OrixaReveal');
  }

  create() {
    const o = ORIXAS[this.registry.get('orixa')];
    this.o = o;
    this.ready = false;

    drawBackground(this.add.graphics(), 'bencao', this.registry);
    this.cameras.main.fadeIn(600, 255, 255, 255);

    // medalhão com brilho
    const mx = 220, my = H / 2;
    const glow = this.add.circle(mx, my, 150, o.cor, 0.25);
    this.tweens.add({ targets: glow, scale: 1.15, alpha: 0.12, duration: 1400, yoyo: true, repeat: -1 });
    const med = this.add.image(mx, my, `med_${o.id}`).setDisplaySize(10, 10).setAlpha(0);
    this.tweens.add({
      targets: med, displayWidth: 270, displayHeight: 270, alpha: 1,
      duration: 900, ease: 'Back.easeOut', delay: 300,
    });
    this.add.particles(mx, my, 'particle', {
      speed: { min: 60, max: 220 }, lifespan: 900, scale: { start: 3, end: 0 },
      tint: [o.cor, 0xffffff], emitting: false,
    }).explode(60);

    // textos
    const tx = 400, tw = W - tx - 30;
    const pre = this.add.text(tx, 62, 'O orixá que rege o seu orí é', ts(20, '#cfc8e6')).setAlpha(0);
    const nome = this.add.text(tx, 100, o.nome, ts(40, hex(o.cor === 0xf4f1e8 ? 0xffffff : o.cor), { title: true, thick: 7 })).setAlpha(0);
    const titulo = this.add.text(tx, 160, o.titulo, ts(22, '#ffd97a', { wrap: tw })).setAlpha(0);
    const saud = this.add.text(tx, 196, `“${o.saudacao}”`, ts(22, '#ffffff')).setAlpha(0);

    const attr = this.add.text(tx, 246, `Atributo: ${o.atributo.nome}`, ts(21, '#9be34a', { wrap: tw })).setAlpha(0);
    const attrD = this.add.text(tx, 274, o.atributo.desc, ts(18, '#e9e4ff', { wrap: tw, thick: 3 })).setAlpha(0);
    const p1 = this.add.text(tx, 332, `[X] ${o.poderes[0].nome}`, ts(20, '#7fd6ff', { wrap: tw })).setAlpha(0);
    const p2 = this.add.text(tx, 366, `[C] ${o.poderes[1].nome}`, ts(20, '#7fd6ff', { wrap: tw })).setAlpha(0);
    const go = this.add.text(W - 30, H - 14, 'ENTER para continuar', ts(18, '#ffffff')).setOrigin(1, 1).setAlpha(0);

    const order = [pre, nome, titulo, saud, attr, attrD, p1, p2];
    order.forEach((t, i) => this.tweens.add({ targets: t, alpha: 1, x: t.x, duration: 450, delay: 1200 + i * 260 }));
    this.tweens.add({
      targets: go, alpha: 1, delay: 1200 + order.length * 260 + 300, duration: 500,
      onComplete: () => { this.ready = true; this.tweens.add({ targets: go, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 }); },
    });

    const next = () => {
      if (!this.ready) return;
      this.ready = false;
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Narrative', { seq: 'bencao' }));
    };
    this.input.keyboard.on('keydown-ENTER', next);
    this.input.keyboard.on('keydown-SPACE', next);
    this.input.on('pointerdown', next);
  }
}
