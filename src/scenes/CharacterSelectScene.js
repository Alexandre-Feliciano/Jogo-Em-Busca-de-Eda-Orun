import Phaser from 'phaser';
import { W, H, VW, VH, ZOOM, ts } from '../config.js';

const HEROES = [
  { key: 'asafe', nome: 'Asafe', sub: 'Personagem masculino' },
  { key: 'amara', nome: 'Amara', sub: 'Personagem feminina' },
];

// Escolha do personagem: dois cartões lado a lado, com o nome em um botão embaixo.
export default class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super('CharacterSelect');
  }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.index = 0;
    this.locked = false;

    this.add.image(0, 0, 'forest_sky').setOrigin(0).setScale(ZOOM);
    this.add.tileSprite(0, 0, VW, VH, 'forest_far').setOrigin(0).setScale(ZOOM);
    this.add.rectangle(0, 0, W, H, 0x05040d, 0.72).setOrigin(0);

    this.add.text(W / 2, 40, 'Escolha o seu personagem', ts(26, '#ffd97a', { title: true, thick: 5 })).setOrigin(0.5);

    this.cards = HEROES.map((hero, i) => this.makeCard(hero, i));
    this.add.text(W / 2, H - 18, '← →  escolher      ENTER  confirmar', ts(16, '#cfc8e6', { noShadow: true, thick: 3 })).setOrigin(0.5);

    const kb = this.input.keyboard;
    kb.on('keydown-LEFT', () => this.select(0));
    kb.on('keydown-RIGHT', () => this.select(1));
    kb.on('keydown-A', () => this.select(0));
    kb.on('keydown-D', () => this.select(1));
    kb.on('keydown-ENTER', () => this.confirm());
    kb.on('keydown-SPACE', () => this.confirm());
    this.select(0);
  }

  makeCard(hero, i) {
    const cx = W / 2 + (i === 0 ? -170 : 170);
    const cw = 240, ch = 262, top = 74;

    const frame = this.add.graphics();
    const label = this.add.graphics();
    const sprite = this.add.sprite(cx, top + ch / 2 + 10, `${hero.key}_0`).setScale(9);
    this.add.text(cx, top + ch - 22, hero.sub, ts(15, '#bdb6d6', { noShadow: true, thick: 3 })).setOrigin(0.5);
    const name = this.add.text(cx, top + ch + 44, hero.nome, ts(24, '#ffffff', { title: true })).setOrigin(0.5);

    const draw = (on) => {
      frame.clear();
      frame.fillStyle(on ? 0x24193f : 0x120d22, 0.96).fillRoundedRect(cx - cw / 2, top, cw, ch, 16);
      frame.lineStyle(on ? 5 : 3, on ? 0xffd97a : 0x6b6585, 1).strokeRoundedRect(cx - cw / 2, top, cw, ch, 16);
      label.clear();
      label.fillStyle(on ? 0xffd97a : 0x1b1535, 0.96).fillRoundedRect(cx - 110, top + ch + 18, 220, 52, 12);
      label.lineStyle(3, on ? 0xffd97a : 0x6b6585, 1).strokeRoundedRect(cx - 110, top + ch + 18, 220, 52, 12);
      name.setColor(on ? '#1b1535' : '#ffffff').setStroke(on ? '#ffd97a' : '#0b0a14', on ? 0 : 5);
    };

    const zone = this.add.zone(cx, top + (ch + 70) / 2, cw, ch + 70).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => this.select(i));
    zone.on('pointerdown', () => { this.select(i); this.confirm(); });

    return { hero, sprite, draw, bob: null };
  }

  select(i) {
    if (this.locked) return;
    this.index = i;
    this.cards.forEach((c, k) => {
      const on = k === i;
      c.draw(on);
      c.bob?.stop();
      if (on) {
        c.sprite.play(`${c.hero.key}_walk`);
        c.bob = this.tweens.add({ targets: c.sprite, scale: 9.6, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      } else {
        c.sprite.stop();
        c.sprite.setTexture(`${c.hero.key}_0`).setScale(9).setAlpha(0.7);
      }
      if (on) c.sprite.setAlpha(1);
    });
  }

  confirm() {
    if (this.locked) return;
    this.locked = true;
    const hero = this.cards[this.index].hero;
    this.registry.set('hero', hero.key);
    this.registry.set('scores', {});

    this.cameras.main.flash(300, 255, 217, 122);
    this.time.delayedCall(350, () => this.cameras.main.fadeOut(500, 0, 0, 0));
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Narrative', { seq: 'sonho' }));
  }
}
