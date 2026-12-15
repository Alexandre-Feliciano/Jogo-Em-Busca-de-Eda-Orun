import Phaser from 'phaser';
import { VW, VH, ZOOM, WORLD_W, heroInfo } from '../config.js';
import { ORIXAS } from '../data/orixas.js';
import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';

// ---- Fase 1: Floresta. Medidas em "pixels de arte" (a câmera dá zoom 2x). ----
const GROUND_Y = 184;
const GROUND = [
  { x: 0, w: 420 }, { x: 484, w: 300 }, { x: 848, w: 260 },
  { x: 1172, w: 300 }, { x: 1536, w: 864 },
];
const PLATFORMS = [
  { x: 180, y: 140, w: 64 }, { x: 330, y: 112, w: 48 },
  { x: 560, y: 140, w: 64 }, { x: 660, y: 108, w: 64 },
  { x: 900, y: 140, w: 64 }, { x: 1000, y: 112, w: 64 },
  { x: 1220, y: 140, w: 64 }, { x: 1330, y: 108, w: 64 },
  { x: 1580, y: 140, w: 64 },
  { x: 1860, y: 128, w: 64 }, { x: 2060, y: 128, w: 64 },
];
const SPAWNS = [
  ['ansiedade', 260, 110], ['ansiedade', 610, 96], ['raiva', 720, 164],
  ['desanimo', 940, 160], ['raiva', 1040, 164], ['ansiedade', 1100, 100],
  ['desanimo', 1290, 160], ['raiva', 1380, 164], ['ansiedade', 1420, 90],
  ['desanimo', 1620, 160],
];
const CHECKPOINTS = [0, 1172, 1536];
const BOSS_TRIGGER_X = 1790;
const ARENA = { x: 1720, w: WORLD_W - 1720 };

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.orixa = ORIXAS[this.registry.get('orixa')] || ORIXAS.oxala;
    this.hero = heroInfo(this.registry);
    this.isOver = false;
    this.finished = false;
    this.bossStarted = false;
    this.respawnX = 0;
    this.seen = {};
    this.zones = [];

    const cam = this.cameras.main;
    cam.setZoom(ZOOM).setBackgroundColor('#070b1a').fadeIn(500, 0, 0, 0);
    this.physics.world.setBounds(0, 0, WORLD_W, VH + 400);

    this.buildBackdrop();
    this.buildLevel();

    this.player = new Player(this, 24, 150, this.hero.key, this.orixa);
    this.physics.add.collider(this.player, this.platforms);

    this.enemies = this.physics.add.group({ allowGravity: false });
    SPAWNS.forEach(([kind, x, y]) => this.enemies.add(new Enemy(this, x, y, kind)));
    this.shots = this.physics.add.group({ allowGravity: false });
    this.enemyShots = this.physics.add.group({ allowGravity: false });
    this.pickups = this.physics.add.group({ allowGravity: true });
    this.physics.add.collider(this.pickups, this.platforms);

    this.physics.add.overlap(this.player, this.enemies, (p, e) => {
      if (!e.isStunned()) p.damage(1, e.x);
    });
    this.physics.add.overlap(this.player, this.enemyShots, (p, s) => { p.damage(1, s.x); s.destroy(); });
    this.physics.add.overlap(this.shots, this.enemies, (shot, enemy) => {
      if (!shot.active || !enemy.active || shot.hit.has(enemy)) return;
      shot.hit.add(enemy);
      enemy.hurt(shot.dmg, shot.x - Math.sign(shot.body.velocity.x || 1) * 10);
      if (!shot.pierce) shot.destroy();
    });
    this.physics.add.overlap(this.player, this.pickups, (p, it) => this.collect(it));

    this.events.off('enemy-dead');
    this.events.on('enemy-dead', (e) => this.onEnemyDead(e));

    cam.setBounds(0, 0, WORLD_W, VH);
    cam.startFollow(this.player, true, 0.12, 0.12);

    this.scene.launch('UI', { orixa: this.orixa });
    this.events.once('shutdown', () => this.scene.stop('UI'));
  }

  // ---------------------------------------------------------------- cenário
  buildBackdrop() {
    // As camadas ficam "coladas" na câmera e só deslizam (parallax feito em update).
    this.sky = this.add.image(0, 0, 'forest_sky').setOrigin(0).setDepth(-30);
    this.layers = [
      { s: this.add.tileSprite(0, 0, VW, VH, 'forest_far').setOrigin(0).setDepth(-29), f: 0.15 },
      { s: this.add.tileSprite(0, 0, VW, VH, 'forest_mid').setOrigin(0).setDepth(-28), f: 0.4 },
      { s: this.add.tileSprite(0, 0, VW, VH, 'forest_near').setOrigin(0).setDepth(-27), f: 0.75 },
    ];
    // vaga-lumes pela fase toda
    this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: WORLD_W }, y: { min: 60, max: 190 },
      lifespan: 4500, speed: { min: 3, max: 10 }, angle: { min: 200, max: 340 },
      scale: { start: 1.4, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: 0xfff0a0, frequency: 90,
    }).setDepth(-5);
  }

  buildLevel() {
    this.platforms = [];
    const add = (x, y, w, h) => {
      const t = this.add.tileSprite(x, y, w, h, 'tile').setOrigin(0, 0).setDepth(2);
      this.physics.add.existing(t, true);
      this.platforms.push(t);
    };
    GROUND.forEach((g) => add(g.x, GROUND_Y, g.w, VH - GROUND_Y + 40));
    PLATFORMS.forEach((p) => add(p.x, p.y, p.w, 12));
  }

  // ------------------------------------------- API usada pelos poderes (orixas.js)
  fx(x, y, color, count) {
    const em = this.add.particles(x, y, 'particle', {
      speed: { min: 30, max: 120 }, lifespan: 450, scale: { start: 1.8, end: 0 },
      tint: color, emitting: false,
    }).setDepth(20);
    em.explode(count);
    this.time.delayedCall(700, () => em.destroy());
  }

  slashFx(x, y, color, dir, w = 30, h = 22) {
    const r = this.add.rectangle(x, y, w, h, color, 0.7).setDepth(20);
    this.tweens.add({ targets: r, alpha: 0, scaleX: 1.4, x: x + dir * 8, duration: 170, onComplete: () => r.destroy() });
  }

  bolt(x, groundY, color) {
    const g = this.add.graphics().setDepth(25);
    let cx = x + Phaser.Math.Between(-6, 6);
    let cy = groundY - 110;
    const pts = [[cx, cy]];
    while (cy < groundY + 12) { cy += 14; cx += Phaser.Math.Between(-8, 8); pts.push([cx, cy]); }
    [[4, color], [1.5, 0xffffff]].forEach(([w, c]) => {
      g.lineStyle(w, c, 1).beginPath().moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach(([px, py]) => g.lineTo(px, py));
      g.strokePath();
    });
    this.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
    this.fx(x, groundY + 10, color, 8);
  }

  rainbow(x, y, dir, colors) {
    const g = this.add.graphics().setDepth(20);
    colors.forEach((c, i) => {
      g.lineStyle(3, c, 0.95).beginPath();
      g.arc(x + dir * 30, y, 22 + i * 3.4, Math.PI, Math.PI * 2, false);
      g.strokePath();
    });
    this.tweens.add({ targets: g, alpha: 0, duration: 380, onComplete: () => g.destroy() });
    colors.forEach((c) => this.fx(x + dir * 30, y - 28, c, 3));
  }

  nearestEnemies(x, y, range, n) {
    return this.enemies.getChildren()
      .filter((e) => e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) <= range)
      .sort((a, b) => Phaser.Math.Distance.Between(x, y, a.x, a.y) - Phaser.Math.Distance.Between(x, y, b.x, b.y))
      .slice(0, n);
  }

  damageRect(x, y, w, h, dmg, srcX) {
    const rect = new Phaser.Geom.Rectangle(x, y, w, h);
    const hit = [];
    this.enemies.getChildren().slice().forEach((e) => {
      if (e.active && Phaser.Geom.Intersects.RectangleToRectangle(rect, e.getBounds())) {
        hit.push(e);
        e.hurt(dmg * this.player.dmgMult, srcX);
      }
    });
    return hit.filter((e) => e.active);
  }

  damageCircle(x, y, r, dmg, srcX) {
    const hit = [];
    this.enemies.getChildren().slice().forEach((e) => {
      if (e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) <= r + e.displayWidth * 0.4) {
        hit.push(e);
        e.hurt(dmg * this.player.dmgMult, srcX);
      }
    });
    return hit.filter((e) => e.active);
  }

  shoot({ x, y, vx = 0, vy = 0, dmg = 1, tex = 'orb', color = 0xffffff, scale = 1, pierce = false, life = 900, homing = false, spin = false }) {
    const s = this.shots.create(x, y, tex);
    s.body.setAllowGravity(false);
    s.setTint(color).setScale(scale).setDepth(15).setVelocity(vx, vy);
    if (tex === 'arrow') s.setRotation(Math.atan2(vy, vx));
    s.dmg = dmg * this.player.dmgMult;
    s.pierce = pierce;
    s.homing = homing;
    s.speed = Math.hypot(vx, vy);
    s.hit = new Set();
    if (spin) this.tweens.add({ targets: s, angle: 360 * (vx < 0 ? -1 : 1), duration: 420, repeat: -1 });
    this.time.delayedCall(life, () => s.active && s.destroy());
    return s;
  }

  zone({ x, y, w, h, color, dur, dmg, slow }) {
    const r = this.add.rectangle(x, y, w, h, color, 0.7).setDepth(5);
    this.zones.push({ r, until: this.time.now + dur, nextTick: 0, dmg, slow });
    this.tweens.add({ targets: r, alpha: 0.35, duration: 500, yoyo: true, repeat: -1 });
  }

  enemyShot(x, y, vx, vy) {
    const s = this.enemyShots.create(x, y, 'orb');
    s.body.setAllowGravity(false);
    s.setTint(0x9be34a).setScale(1.5).setDepth(15).setVelocity(vx, vy);
    this.time.delayedCall(3500, () => s.active && s.destroy());
  }

  basicAttack(p) {
    const d = p.facing;
    this.damageRect(d > 0 ? p.x + 4 : p.x - 28, p.y - 13, 24, 26, 1, p.x);
    const r = this.add.rectangle(p.x + d * 17, p.y, 16, 3, 0xffffff, 0.85).setDepth(20);
    this.tweens.add({ targets: r, alpha: 0, scaleX: 1.6, duration: 130, onComplete: () => r.destroy() });
  }

  toast(title, text) {
    this.game.events.emit('toast', { title, text });
  }

  // --------------------------------------------------------------- itens
  dropLoot(e) {
    const t = e.def;
    const spawn = (tex, key) => {
      const it = this.pickups.create(e.x, e.y, tex).setDepth(9).setVelocity(Phaser.Math.Between(-40, 40), -120);
      it.kind = key;
      this.time.delayedCall(9000, () => it.active && it.destroy());
    };
    if (Math.random() < t.luz) spawn('luz', 'luz');
    if (Math.random() < t.coracao) spawn('coracao', 'coracao');
  }

  collect(it) {
    if (it.kind === 'luz') this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 7);
    else this.player.heal(1);
    this.fx(it.x, it.y, 0xffe680, 8);
    it.destroy();
  }

  onEnemyDead(e) {
    this.player.onKill();
    if (e.boss) return this.onBossDead();
    this.dropLoot(e);
  }

  // ------------------------------------------------------------------- loop
  update(time, delta) {
    const cam = this.cameras.main;
    // posição da janela visível (com zoom, o canto esquerdo não é o scrollX)
    const vx = cam.scrollX + (cam.width - cam.width / cam.zoom) / 2;
    const vy = cam.scrollY + (cam.height - cam.height / cam.zoom) / 2;
    this.sky.setPosition(vx, vy);
    this.layers.forEach(({ s, f }) => { s.setPosition(vx, vy); s.tilePositionX = vx * f; });

    if (this.isOver || this.finished) return;
    const p = this.player;
    p.update(time, delta);
    this.enemies.getChildren().forEach((e) => e.update(time, p));

    // projéteis teleguiados
    this.shots.getChildren().forEach((s) => {
      if (!s.homing || !s.active) return;
      const t = this.nearestEnemies(s.x, s.y, 220, 1)[0];
      if (!t) return;
      const a = Phaser.Math.Angle.Between(s.x, s.y, t.x, t.y);
      s.body.velocity.x += (Math.cos(a) * 150 - s.body.velocity.x) * 0.08;
      s.body.velocity.y += (Math.sin(a) * 150 - s.body.velocity.y) * 0.08;
    });

    // zonas (lama da Nanã)
    this.zones = this.zones.filter((z) => {
      if (time > z.until) { z.r.destroy(); return false; }
      const b = z.r.getBounds();
      this.enemies.getChildren().forEach((e) => {
        if (e.active && Phaser.Geom.Rectangle.Overlaps(b, e.getBounds())) { e.slowUntil = time + 300; e.slowMult = z.slow; }
      });
      if (time >= z.nextTick) { z.nextTick = time + 450; this.damageRect(b.x, b.y - 24, b.width, b.height + 30, z.dmg, b.centerX); }
      return true;
    });

    // apresenta cada tipo de sombra na primeira vez que chega perto
    this.enemies.getChildren().forEach((e) => {
      if (!this.seen[e.kind] && !e.boss && Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) < 190) {
        this.seen[e.kind] = true;
        this.toast(e.def.nome, e.def.lore);
      }
    });

    CHECKPOINTS.forEach((cp) => { if (p.x > cp + 8) this.respawnX = Math.max(this.respawnX, cp); });
    if (!this.bossStarted && p.x > BOSS_TRIGGER_X) this.startBoss();

    // caiu em um buraco
    if (p.y > VH + 30) {
      p.damage(1);
      if (!p.dead) { p.setPosition(this.respawnX + 24, 120).setVelocity(0, 0); }
    }

    this.game.events.emit('hud', {
      hp: p.hp, maxHp: p.maxHp, energy: p.energy, maxEnergy: p.maxEnergy, shield: p.shield,
      slots: [0, 1].map((i) => ({ ratio: p.slotRatio(i, time), cost: p.cost(i), ok: p.energy >= p.cost(i) })),
    });
  }

  // ------------------------------------------------------------------ chefe
  startBoss() {
    this.bossStarted = true;
    // tranca a arena: o jogador não volta
    this.physics.world.setBounds(ARENA.x, 0, ARENA.w, VH + 400);
    this.cameras.main.setBounds(ARENA.x, 0, ARENA.w, VH);

    this.boss = new Enemy(this, 2120, 70, 'inveja');
    this.boss.state = 'intro';
    this.boss.invulnerable = true;
    this.boss.stateUntil = this.time.now + 4800;
    this.boss.setCollideWorldBounds(true);
    this.enemies.add(this.boss);

    this.game.events.emit('boss-show', { name: 'Inveja', ratio: 1 });
    this.game.events.emit('banner', { name: 'Inveja', text: 'Por que só você recebe a bênção? Eu também queria... eu também merecia!', ms: 2400 });
    this.time.delayedCall(2500, () => this.game.events.emit('banner', { name: 'Inveja', text: 'Me dê o seu axé. Vai ser MEU!', ms: 2000 }));
  }

  onBossDead() {
    this.game.events.emit('boss-hide');
    this.enemyShots.clear(true, true);
    this.game.events.emit('banner', { name: 'Inveja', text: '...eu só queria ter o que era seu... Ninguém me ensinou a ter o meu.', ms: 3200 });

    const portal = this.physics.add.sprite(2300, 160, 'portal').setScale(1.6).setDepth(9);
    portal.body.setAllowGravity(false);
    this.tweens.add({ targets: portal, alpha: 0.55, yoyo: true, repeat: -1, duration: 500 });
    this.physics.add.overlap(this.player, portal, () => this.finishLevel());
    this.toast('Caminho aberto', 'Entre na luz para seguir adiante.');
  }

  finishLevel() {
    if (this.finished) return;
    this.finished = true;
    this.player.setVelocity(0, 0);
    this.cameras.main.fadeOut(700, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Narrative', { seq: 'fim_fase1' }));
  }

  onPlayerDeath() {
    this.isOver = true;
    this.game.events.emit('gameover');
    this.input.keyboard.once('keydown-ENTER', () => this.scene.restart());
  }
}
