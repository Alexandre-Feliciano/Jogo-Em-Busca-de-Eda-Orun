import Phaser from 'phaser';
import { ENEMY_TYPES } from '../data/enemies.js';

// Espírito obsessor. O comportamento vem de ENEMY_TYPES[kind].ai:
//   jitter  - flutua em zigue-zague e persegue
//   charger - avisa (pisca) e avança em linha reta
//   drift   - pesado e lento
//   boss    - Inveja: orbes em leque e investida, mais agressiva abaixo de 50% de vida
export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind) {
    const t = ENEMY_TYPES[kind];
    super(scene, x, y, t.tex);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setAllowGravity(false);

    this.kind = kind;
    this.def = t;
    this.boss = !!t.boss;
    this.maxHp = t.hp;
    this.hp = t.hp;
    this.speed = t.speed;
    this.setScale(t.scale).setDepth(8);

    this.originX = x;
    this.originY = y;
    this.seed = Math.random() * 6;
    this.hitUntil = 0;
    this.stunUntil = 0;
    this.slowUntil = 0;
    this.slowMult = 1;
    this.state = 'idle';
    this.stateUntil = 0;
    this.nextAttack = 0;
    this.chargeDir = 1;
    this.invulnerable = false;
  }

  isStunned() {
    return this.scene.time.now < this.stunUntil;
  }

  stun(ms) {
    if (this.boss) ms *= 0.4;
    this.stunUntil = Math.max(this.stunUntil, this.scene.time.now + ms);
    this.setTint(0x9fb4ff);
    this.scene.time.delayedCall(ms, () => this.active && !this.isStunned() && this.clearTint());
  }

  update(time, player) {
    if (!this.active) return;
    if (this.isStunned()) { this.setVelocity(0, 0); return; }
    if (time < this.hitUntil) return;
    const slow = time < this.slowUntil ? this.slowMult : 1;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    const chase = !player.dead && dist < this.def.aggro;

    switch (this.def.ai) {
      case 'jitter': {
        if (chase) {
          this.setVelocityX((Math.sign(dx) * this.speed + Math.sin(time / 130 + this.seed) * 30) * slow);
          this.setVelocityY((Math.sign(dy) * this.speed * 0.6 + Math.cos(time / 95 + this.seed) * 26) * slow);
        } else this.patrol(time, 50, 14, slow);
        break;
      }
      case 'drift': {
        if (chase) {
          this.setVelocityX(Math.sign(dx) * this.speed * slow);
          this.setVelocityY(Phaser.Math.Clamp(dy, -1, 1) * this.speed * 0.5 * slow);
        } else this.patrol(time, 30, 6, slow);
        break;
      }
      case 'charger': this.updateCharger(time, player, dx, dy, slow); break;
      case 'boss': this.updateBoss(time, player, dx, dy); break;
      default: break;
    }
    if (Math.abs(this.body.velocity.x) > 4) this.setFlipX(this.body.velocity.x < 0);
  }

  patrol(time, range, bob, slow) {
    if (this.x > this.originX + range) this.dir = -1;
    else if (this.x < this.originX - range || !this.dir) this.dir = 1;
    this.setVelocityX(this.dir * this.speed * 0.6 * slow);
    this.setVelocityY(Math.sin(time / 400 + this.seed) * bob + (this.originY - this.y) * 0.8);
  }

  updateCharger(time, player, dx, dy, slow) {
    if (this.state === 'idle') {
      this.patrol(time, 36, 8, slow);
      if (!player.dead && Math.abs(dx) < this.def.aggro && Math.abs(dy) < 44) {
        this.state = 'warn';
        this.stateUntil = time + 520;
        this.chargeDir = Math.sign(dx) || 1;
        this.setVelocity(0, 0);
        this.setTintFill(0xffffff);
      }
    } else if (this.state === 'warn') {
      this.setVelocity(0, 0);
      this.setTintFill(Math.floor(time / 70) % 2 ? 0xffffff : 0xff3b2b);
      if (time >= this.stateUntil) { this.clearTint(); this.state = 'charge'; this.stateUntil = time + 700; }
    } else if (this.state === 'charge') {
      this.setVelocityX(this.chargeDir * 175 * slow);
      this.setVelocityY((player.y - this.y) * 0.8);
      if (time >= this.stateUntil) { this.state = 'cool'; this.stateUntil = time + 1000; }
    } else {
      this.setVelocityX(this.body.velocity.x * 0.9);
      this.setVelocityY((this.originY - this.y) * 0.8);
      if (time >= this.stateUntil) this.state = 'idle';
    }
  }

  // ------------------------------------------------------------------ chefe
  updateBoss(time, player, dx, dy) {
    const s = this.scene;
    const raging = this.hp < this.maxHp * 0.5;
    const arenaY = 118;

    if (this.state === 'intro') {
      this.setVelocity(0, 0);
      if (time >= this.stateUntil) { this.state = 'float'; this.invulnerable = false; this.nextAttack = time + 1200; this.clearTint(); }
      return;
    }

    if (this.state === 'float') {
      const tx = player.x + Math.sin(time / 900) * 110;
      const ty = arenaY + Math.sin(time / 500) * 12;
      this.setVelocityX(Phaser.Math.Clamp((tx - this.x) * 1.1, -this.speed * 1.6, this.speed * 1.6));
      this.setVelocityY(Phaser.Math.Clamp((ty - this.y) * 1.4, -50, 50));

      if (time >= this.nextAttack && !player.dead) {
        const pick = Math.random();
        if (pick < 0.62) this.shootOrbs(player, raging ? 5 : 3);
        else { this.state = 'warn'; this.stateUntil = time + (raging ? 450 : 650); this.chargeDir = Math.sign(dx) || 1; }
        this.nextAttack = time + (raging ? 1500 : 2300);
      }
    } else if (this.state === 'warn') {
      this.setVelocity(0, 0);
      this.setTintFill(Math.floor(time / 80) % 2 ? 0xffffff : 0x9be34a);
      if (time >= this.stateUntil) { this.clearTint(); this.state = 'charge'; this.stateUntil = time + 900; }
    } else if (this.state === 'charge') {
      this.setVelocityX(this.chargeDir * (raging ? 240 : 200));
      this.setVelocityY((player.y - 16 - this.y) * 1.2);
      if (time >= this.stateUntil || this.body.blocked.left || this.body.blocked.right) {
        this.state = 'float';
        s.cameras.main.shake(90, 0.004);
      }
    }
  }

  shootOrbs(player, n) {
    const a0 = Math.atan2(player.y - this.y, player.x - this.x);
    const spread = 0.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * spread;
      this.scene.enemyShot(this.x, this.y + 6, Math.cos(a) * 105, Math.sin(a) * 105);
    }
  }

  // ------------------------------------------------------------------ dano
  hurt(dmg, sourceX) {
    if (!this.active || this.invulnerable) return;
    this.hp -= dmg;
    const dir = Math.sign(this.x - sourceX) || 1;
    this.hitUntil = this.scene.time.now + (this.boss ? 0 : 250);
    if (!this.boss) this.setVelocity(dir * 140, -50);
    else if (this.state === 'float') this.setVelocityX(this.body.velocity.x + dir * 20);

    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => {
      if (!this.active) return;
      this.clearTint();
      if (this.isStunned()) this.setTint(0x9fb4ff);
    });
    this.scene.fx(this.x, this.y, this.boss ? 0x9be34a : 0xc9a7ff, 6);
    if (this.boss) this.scene.game.events.emit('boss-hp', this.hp / this.maxHp);

    if (this.hp <= 0) {
      this.scene.fx(this.x, this.y, this.boss ? 0x9be34a : 0xc9a7ff, this.boss ? 60 : 18);
      this.scene.events.emit('enemy-dead', this);
      this.destroy();
    }
  }
}
