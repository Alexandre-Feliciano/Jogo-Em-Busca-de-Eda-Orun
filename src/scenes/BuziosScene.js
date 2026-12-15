import Phaser from 'phaser';
import { W, H, ts } from '../config.js';
import { orixaFromScores } from '../data/orixas.js';
import { drawBackground } from './backgrounds.js';

// O jogador lança os búzios. O orixá do orí é definido pelas respostas dadas no
// terreiro (registry 'scores'); a queda dos búzios é a "cerimônia".
export default class BuziosScene extends Phaser.Scene {
  constructor() {
    super('Buzios');
  }

  create() {
    this.thrown = false;
    drawBackground(this.add.graphics(), 'buzios', this.registry);

    this.add.text(W / 2, 40, 'A consulta aos búzios', ts(24, '#ffd97a', { title: true, thick: 5 })).setOrigin(0.5);
    this.prompt = this.add.text(W / 2, 372, 'Aperte ESPAÇO (ou clique) para lançar os búzios', ts(22, '#ffffff')).setOrigin(0.5);
    this.tweens.add({ targets: this.prompt, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    this.cameras.main.fadeIn(350, 0, 0, 0);
    this.input.keyboard.once('keydown-SPACE', () => this.throwShells());
    this.input.keyboard.once('keydown-ENTER', () => this.throwShells());
    this.input.once('pointerdown', () => this.throwShells());
  }

  throwShells() {
    if (this.thrown) return;
    this.thrown = true;
    this.tweens.killTweensOf(this.prompt);
    this.prompt.setAlpha(1).setText('Os búzios falam...');

    let abertos = 0;
    for (let i = 0; i < 16; i++) {
      const open = Math.random() < 0.5;
      if (open) abertos += 1;
      const tx = 150 + (i % 8) * 66 + Phaser.Math.Between(-10, 10);
      const ty = 160 + Math.floor(i / 8) * 80 + Phaser.Math.Between(-12, 12);

      const s = this.add.image(W / 2 + Phaser.Math.Between(-30, 30), -20, open ? 'cowrie_open' : 'cowrie_closed');
      s.setScale(5).setAngle(Phaser.Math.Between(0, 360));
      this.tweens.add({
        targets: s, x: tx, y: ty, angle: Phaser.Math.Between(-30, 30),
        duration: Phaser.Math.Between(600, 1000), delay: i * 45, ease: 'Bounce.easeOut',
      });
    }

    this.registry.set('abertos', abertos);
    this.registry.set('orixa', orixaFromScores(this.registry.get('scores')));

    this.time.delayedCall(2800, () => {
      this.cameras.main.fadeOut(450, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Narrative', { seq: 'buzios_leitura' }));
    });
  }
}
