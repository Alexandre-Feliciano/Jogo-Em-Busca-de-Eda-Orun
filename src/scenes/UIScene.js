import Phaser from 'phaser';
import { W, H, ts, hex } from '../config.js';

// HUD em resolução cheia (letras nítidas): medalhão, vida, axé, poderes,
// barra do chefe, falas e avisos. O GameScene manda os dados por eventos globais.
export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  init(data) {
    this.orixa = data.orixa;
    this.s = { hp: 5, maxHp: 5, energy: 30, maxEnergy: 30, shield: 0, slots: [] };
    this.boss = null;
  }

  create() {
    const o = this.orixa;
    this.g = this.add.graphics();

    // medalhão do orixá
    this.add.circle(44, 44, 36, 0x07050f, 0.8).setStrokeStyle(3, o.cor);
    this.add.image(44, 44, `med_${o.id}`).setDisplaySize(62, 62);
    this.add.text(92, 8, o.nome, ts(16, hex(o.cor === 0xf4f1e8 ? 0xffffff : o.cor), { thick: 4 }));

    this.hearts = [];
    this.shieldText = this.add.text(92, 66, '', ts(15, '#7fd6ff', { thick: 3 }));

    // poderes embaixo
    this.slotUI = [0, 1].map((i) => {
      const x = 16 + i * 250, y = H - 66;
      this.add.text(x + 62, y + 4, o.poderes[i].nome, ts(17, '#ffffff', { wrap: 170, thick: 3 }));
      const cost = this.add.text(x + 62, y + 34, '', ts(14, '#bdb6d6', { thick: 3 }));
      const key = this.add.text(x + 25, y + 25, i === 0 ? 'X' : 'C', ts(24, '#ffd97a', { title: true, thick: 4 })).setOrigin(0.5);
      return { x, y, cost, key };
    });

    // chefe
    this.bossName = this.add.text(W / 2, 14, '', ts(18, '#9be34a', { title: true, thick: 4 })).setOrigin(0.5, 0).setVisible(false);

    // fala (caixa de diálogo do jogo)
    this.bannerG = this.add.graphics().setVisible(false);
    this.bannerName = this.add.text(36, H - 150, '', ts(20, '#9be34a', { bold: true })).setVisible(false);
    this.bannerText = this.add.text(36, H - 122, '', ts(22, '#ffffff', { wrap: W - 72, thick: 3 })).setVisible(false);

    // aviso lateral (nome e história das sombras)
    this.toastG = this.add.graphics().setVisible(false);
    this.toastTitle = this.add.text(W - 24, 20, '', ts(20, '#ffd97a', { bold: true })).setOrigin(1, 0).setVisible(false);
    this.toastText = this.add.text(W - 24, 46, '', ts(17, '#ffffff', { wrap: 300, thick: 3, align: 'right' })).setOrigin(1, 0).setVisible(false);

    this.tip = this.add.text(W / 2, H - 14, 'Setas/WASD mover e pular   Z golpe   X / C poderes do orixá', ts(15, '#ffffff', { thick: 3 })).setOrigin(0.5, 1);
    this.tweens.add({ targets: this.tip, alpha: 0, delay: 7000, duration: 1200 });

    this.over = this.add.container(0, 0).setVisible(false).setDepth(50);
    this.over.add([
      this.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0),
      this.add.text(W / 2, H / 2 - 24, 'Seu axé se esvaiu...', ts(34, '#ffd97a', { title: true, thick: 6 })).setOrigin(0.5),
      this.add.text(W / 2, H / 2 + 30, 'ENTER para tentar de novo', ts(22, '#ffffff')).setOrigin(0.5),
    ]);

    const ev = this.game.events;
    this.handlers = {
      hud: (s) => { this.s = s; },
      'boss-show': (b) => { this.boss = { ratio: b.ratio }; this.bossName.setText(b.name.toUpperCase()).setVisible(true); },
      'boss-hp': (r) => { if (this.boss) this.boss.ratio = r; },
      'boss-hide': () => { this.boss = null; this.bossName.setVisible(false); },
      banner: (b) => this.showBanner(b),
      toast: (t) => this.showToast(t),
      gameover: () => this.over.setVisible(true),
      'no-energy': (i) => this.flashSlot(i),
    };
    Object.entries(this.handlers).forEach(([k, fn]) => ev.on(k, fn));
    this.events.once('shutdown', () => Object.entries(this.handlers).forEach(([k, fn]) => ev.off(k, fn)));
  }

  flashSlot(i) {
    const t = this.slotUI[i].key;
    t.setColor('#ff5a5a');
    this.time.delayedCall(180, () => t.setColor('#ffd97a'));
  }

  showBanner({ name, text, ms = 2500 }) {
    this.bannerG.clear().setVisible(true);
    this.bannerG.fillStyle(0x07050f, 0.9).fillRoundedRect(20, H - 160, W - 40, 112, 10);
    this.bannerG.lineStyle(3, 0x9be34a, 0.9).strokeRoundedRect(20, H - 160, W - 40, 112, 10);
    this.bannerName.setText(name).setVisible(true);
    this.bannerText.setText(text).setVisible(true);
    this.bannerTimer?.remove();
    this.bannerTimer = this.time.delayedCall(ms, () => {
      this.bannerG.setVisible(false); this.bannerName.setVisible(false); this.bannerText.setVisible(false);
    });
  }

  showToast({ title, text }) {
    this.toastTitle.setText(title).setVisible(true);
    this.toastText.setText(text).setVisible(true);
    const h = 40 + this.toastText.height;
    this.toastG.clear().setVisible(true);
    this.toastG.fillStyle(0x07050f, 0.85).fillRoundedRect(W - 340, 10, 324, h + 10, 8);
    this.toastG.lineStyle(2, 0xffd97a, 0.8).strokeRoundedRect(W - 340, 10, 324, h + 10, 8);
    this.toastTimer?.remove();
    this.toastTimer = this.time.delayedCall(4200, () => {
      this.toastG.setVisible(false); this.toastTitle.setVisible(false); this.toastText.setVisible(false);
    });
  }

  update() {
    const { hp, maxHp, energy, maxEnergy, shield, slots } = this.s;
    const o = this.orixa;
    const g = this.g;
    g.clear();

    // corações
    while (this.hearts.length < maxHp) {
      this.hearts.push(this.add.image(100 + this.hearts.length * 30, 38, 'coracao').setScale(3.4));
    }
    this.hearts.forEach((h, i) => h.setTint(i < hp ? 0xffffff : 0x3a2a30).setVisible(i < maxHp));
    this.shieldText.setText(shield > 0 ? `Escudo x${shield}` : '');

    // barra de axé
    g.fillStyle(0x000000, 0.7).fillRoundedRect(92, 54, 190, 14, 4);
    g.fillStyle(o.cor, 1).fillRoundedRect(94, 56, 186 * Phaser.Math.Clamp(energy / maxEnergy, 0, 1), 10, 3);
    g.lineStyle(2, 0xffffff, 0.5).strokeRoundedRect(92, 54, 190, 14, 4);

    // poderes
    (slots || []).forEach((sl, i) => {
      const u = this.slotUI[i];
      g.fillStyle(0x07050f, 0.85).fillRoundedRect(u.x, u.y, 50, 50, 8);
      g.fillStyle(o.cor, sl.ok ? 0.25 : 0.05).fillRoundedRect(u.x, u.y, 50, 50, 8);
      if (sl.ratio < 1) g.fillStyle(0x000000, 0.65).fillRect(u.x, u.y + 50 * sl.ratio, 50, 50 * (1 - sl.ratio));
      g.lineStyle(3, sl.ratio >= 1 && sl.ok ? 0xffd97a : 0x6b6585, 1).strokeRoundedRect(u.x, u.y, 50, 50, 8);
      u.cost.setText(`axé ${sl.cost}`).setColor(sl.ok ? '#bdb6d6' : '#ff8a8a');
    });

    // barra do chefe
    if (this.boss) {
      const bw = 420, bx = (W - bw) / 2, by = 40;
      g.fillStyle(0x000000, 0.75).fillRoundedRect(bx - 4, by - 4, bw + 8, 22, 6);
      g.fillStyle(0x9be34a, 1).fillRoundedRect(bx, by, bw * Phaser.Math.Clamp(this.boss.ratio, 0, 1), 14, 4);
      g.lineStyle(2, 0xffffff, 0.6).strokeRoundedRect(bx - 4, by - 4, bw + 8, 22, 6);
    }
  }
}
