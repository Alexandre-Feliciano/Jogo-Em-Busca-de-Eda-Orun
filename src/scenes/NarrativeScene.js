import Phaser from 'phaser';
import { W, H, ts, heroInfo } from '../config.js';
import { SEQUENCES } from '../data/story.js';
import { drawBackground } from './backgrounds.js';

const BOX = { x: 24, y: 282, w: W - 48, h: 138 };

// Cena reutilizável de diálogo: texto com efeito de máquina de escrever, retratos
// dos personagens e escolhas (que somam pontos para os orixás).
export default class NarrativeScene extends Phaser.Scene {
  constructor() {
    super('Narrative');
  }

  init(data) {
    this.seqKey = data.seq;
  }

  create() {
    const seq = SEQUENCES[this.seqKey];
    this.next = seq.next;
    this.steps = typeof seq.steps === 'function' ? seq.steps(this.registry) : seq.steps;
    this.i = 0;
    this.typing = false;
    this.choiceObjs = [];
    this.currentChoices = null;
    this.choiceIndex = 0;
    this.leaving = false;
    this.hero = heroInfo(this.registry);

    this.bg = this.add.graphics();
    this.portrait = this.add.image(0, 0, 'particle').setVisible(false).setOrigin(0.5, 1).setScale(8);

    const box = this.add.graphics().setDepth(2);
    box.fillStyle(0x07050f, 0.9).fillRoundedRect(BOX.x, BOX.y, BOX.w, BOX.h, 10);
    box.lineStyle(3, 0xffd97a, 0.9).strokeRoundedRect(BOX.x, BOX.y, BOX.w, BOX.h, 10);

    this.tag = this.add.graphics().setDepth(2);
    this.nameText = this.add.text(BOX.x + 22, BOX.y - 16, '', ts(22, '#ffd97a', { bold: true })).setDepth(3).setOrigin(0, 0.5);
    this.bodyText = this.add.text(BOX.x + 22, BOX.y + 18, '', ts(23, '#ffffff', { wrap: BOX.w - 44, thick: 3, lineSpacing: 3 })).setDepth(3);
    this.hint = this.add.text(BOX.x + BOX.w - 18, BOX.y + BOX.h - 12, '▼', ts(20, '#ffd97a')).setOrigin(1, 1).setDepth(3).setVisible(false);
    this.tweens.add({ targets: this.hint, y: this.hint.y - 5, duration: 450, yoyo: true, repeat: -1 });
    this.choicePanel = this.add.graphics().setDepth(5).setVisible(false);

    const kb = this.input.keyboard;
    kb.on('keydown-SPACE', () => this.onConfirm());
    kb.on('keydown-ENTER', () => this.onConfirm());
    kb.on('keydown-UP', () => this.moveChoice(-1));
    kb.on('keydown-DOWN', () => this.moveChoice(1));
    kb.on('keydown-W', () => this.moveChoice(-1));
    kb.on('keydown-S', () => this.moveChoice(1));
    this.input.on('pointerdown', (pointer, over) => {
      if (over.length === 0 && !this.currentChoices) this.onConfirm();
    });

    this.cameras.main.fadeIn(350, 0, 0, 0);
    this.showStep();
  }

  // ---------------------------------------------------------------- passos
  showStep() {
    const s = this.steps[this.i];
    drawBackground(this.bg, s.bg, this.registry);

    // nome do falante (etiqueta acima da caixa)
    this.tag.clear();
    this.nameText.setText(s.speaker || '');
    if (s.speaker) {
      const tw = this.nameText.width + 36;
      this.tag.fillStyle(0x07050f, 0.95).fillRoundedRect(BOX.x + 6, BOX.y - 34, tw, 34, 8);
      this.tag.lineStyle(3, 0xffd97a, 0.9).strokeRoundedRect(BOX.x + 6, BOX.y - 34, tw, 34, 8);
    }

    // retrato
    const key = s.portrait === 'alabomi' ? 'alabomi' : s.portrait === 'hero' ? `${this.hero.key}_0` : null;
    if (key) {
      const x = s.portrait === 'alabomi' ? 150 : W - 150;
      this.portrait.setTexture(key).setPosition(x, BOX.y - 40).setVisible(true).setAlpha(0).setFlipX(s.portrait === 'hero');
      this.tweens.add({ targets: this.portrait, alpha: 1, duration: 250 });
    } else {
      this.portrait.setVisible(false);
    }

    this.bodyText.setText('').setColor(s.speaker ? '#ffffff' : '#e9e4ff');
    this.hint.setVisible(false);
    this.fullText = s.text;
    this.shown = 0;
    this.typing = true;
    this.typeEvent?.remove();
    this.typeEvent = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        this.shown += 1;
        this.bodyText.setText(this.fullText.slice(0, this.shown));
        if (this.shown >= this.fullText.length) this.finishTyping();
      },
    });
  }

  finishTyping() {
    this.typeEvent?.remove();
    this.typing = false;
    this.bodyText.setText(this.fullText);
    const s = this.steps[this.i];
    if (s.choices) this.showChoices(s.choices);
    else this.hint.setVisible(true);
  }

  onConfirm() {
    if (this.leaving) return;
    if (this.typing) this.finishTyping();
    else if (this.currentChoices) this.pickChoice(this.choiceIndex);
    else this.advance();
  }

  advance() {
    this.i += 1;
    if (this.i >= this.steps.length) return this.finish();
    this.showStep();
  }

  // -------------------------------------------------------------- escolhas
  showChoices(choices) {
    this.currentChoices = choices;
    this.choiceIndex = 0;
    this.choiceObjs.forEach((t) => t.destroy());
    this.choiceObjs = [];

    const px = 60, pw = W - 120;
    let y = 40;
    choices.forEach((c, idx) => {
      const t = this.add.text(px + 24, y, c.label, ts(22, '#ffffff', { wrap: pw - 60, thick: 3 })).setDepth(6);
      const zone = this.add.zone(px, y - 6, pw, t.height + 12).setOrigin(0, 0).setDepth(7).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => { this.choiceIndex = idx; this.refreshChoices(); });
      zone.on('pointerdown', () => this.pickChoice(idx));
      this.choiceObjs.push(t, zone);
      c._t = t;
      y += t.height + 22;
    });

    this.choicePanel.clear().setVisible(true);
    this.choicePanel.fillStyle(0x07050f, 0.92).fillRoundedRect(px - 4, 24, pw + 8, y - 24, 10);
    this.choicePanel.lineStyle(3, 0xffd97a, 0.9).strokeRoundedRect(px - 4, 24, pw + 8, y - 24, 10);
    this.refreshChoices();
  }

  refreshChoices() {
    this.currentChoices.forEach((c, idx) => {
      const on = idx === this.choiceIndex;
      c._t.setColor(on ? '#ffd97a' : '#ffffff').setText((on ? '▶ ' : '   ') + c.label);
    });
  }

  moveChoice(d) {
    if (!this.currentChoices) return;
    const n = this.currentChoices.length;
    this.choiceIndex = (this.choiceIndex + d + n) % n;
    this.refreshChoices();
  }

  pickChoice(idx) {
    const c = this.currentChoices?.[idx];
    if (!c) return;
    if (c.scores) {
      const scores = { ...(this.registry.get('scores') || {}) };
      for (const [id, pts] of Object.entries(c.scores)) scores[id] = (scores[id] || 0) + pts;
      this.registry.set('scores', scores);
    }
    this.currentChoices = null;
    this.choiceObjs.forEach((t) => t.destroy());
    this.choiceObjs = [];
    this.choicePanel.setVisible(false);
    this.advance();
  }

  // ------------------------------------------------------------------- fim
  finish() {
    this.leaving = true;
    this.input.keyboard.removeAllListeners();
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(this.next.scene, this.next.data));
  }
}
