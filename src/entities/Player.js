import Phaser from 'phaser';

// Jogador (Asafe ou Amara). Os atributos do orixá modificam os campos abaixo
// quando `orixa.atributo.apply(this)` roda no construtor.
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, heroKey, orixa) {
    super(scene, x, y, `${heroKey}_0`);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.heroKey = heroKey;
    this.orixa = orixa;
    this.body.setSize(10, 20).setOffset(2, 2);
    this.setCollideWorldBounds(true);
    this.setDepth(10);

    // atributos base (o orixá pode alterar)
    this.maxHp = 5;
    this.hp = 5;
    this.maxEnergy = 30;
    this.energy = 30;
    this.energyRegen = 3; // axé por segundo
    this.energyOnKill = 0;
    this.speed = 110;
    this.dmgMult = 1;
    this.attackDelay = 300;
    this.cdMult = 1;
    this.costMult = 1;
    this.maxJumps = 1;
    this.invulMs = 1000;
    this.knockMult = 1;
    this.hpRegenEvery = 0;
    orixa.atributo.apply(this);

    // estado
    this.facing = 1;
    this.dead = false;
    this.jumps = 0;
    this.lastGrounded = 0;
    this.invulUntil = 0;
    this.stunUntil = 0;
    this.dashUntil = 0;
    this.nextAttack = 0;
    this.nextPower = [0, 0];
    this.powerTotal = [1, 1];
    this.shield = 0;
    this.hpTimer = 0;

    this.aura = scene.add.circle(x, y, 17, orixa.cor, 0.18).setStrokeStyle(2, orixa.cor, 0.9).setVisible(false).setDepth(11);

    this.keys = scene.input.keyboard.addKeys({
      left: 'LEFT', right: 'RIGHT', up: 'UP', a: 'A', d: 'D', w: 'W', space: 'SPACE',
      z: 'Z', j: 'J', x: 'X', k: 'K', c: 'C', l: 'L',
    });
  }

  // ---------------------------------------------------------------- HUD
  cost(i) {
    return Math.ceil(this.orixa.poderes[i].custo * this.costMult);
  }

  slotRatio(i, now) {
    const total = this.powerTotal[i];
    return Phaser.Math.Clamp(1 - (this.nextPower[i] - now) / total, 0, 1);
  }

  // ------------------------------------------------------------- por quadro
  update(time, delta) {
    if (this.dead) return;
    const k = this.keys;
    const grounded = this.body.blocked.down;

    this.energy = Math.min(this.maxEnergy, this.energy + (this.energyRegen * delta) / 1000);
    if (this.hpRegenEvery && this.hp < this.maxHp) {
      this.hpTimer += delta;
      if (this.hpTimer >= this.hpRegenEvery) { this.hpTimer = 0; this.heal(1); }
    }

    if (grounded) { this.lastGrounded = time; this.jumps = 0; }
    else if (this.jumps === 0 && time - this.lastGrounded >= 100) this.jumps = 1;

    const free = time >= this.stunUntil && time >= this.dashUntil;
    if (free) {
      const left = k.left.isDown || k.a.isDown;
      const right = k.right.isDown || k.d.isDown;
      if (left === right) this.setVelocityX(0);
      else if (left) { this.setVelocityX(-this.speed); this.facing = -1; }
      else { this.setVelocityX(this.speed); this.facing = 1; }

      const jumpPressed = Phaser.Input.Keyboard.JustDown(k.up) || Phaser.Input.Keyboard.JustDown(k.w) || Phaser.Input.Keyboard.JustDown(k.space);
      if (jumpPressed) {
        if (this.jumps === 0 && time - this.lastGrounded < 100) {
          this.setVelocityY(-260); this.jumps = 1; this.lastGrounded = 0;
        } else if (this.jumps < this.maxJumps) {
          this.setVelocityY(-240); this.jumps += 1;
          this.scene.fx(this.x, this.y + 10, 0xffffff, 8);
        }
      }
      const held = k.up.isDown || k.w.isDown || k.space.isDown;
      if (!held && this.body.velocity.y < -120) this.setVelocityY(this.body.velocity.y * 0.85);
    }

    // animação
    this.setFlipX(this.facing < 0);
    if (!grounded) { this.anims.stop(); this.setTexture(`${this.heroKey}_1`); }
    else if (Math.abs(this.body.velocity.x) > 5) this.anims.play(`${this.heroKey}_walk`, true);
    else { this.anims.stop(); this.setTexture(`${this.heroKey}_0`); }

    // aura (escudo / manto)
    const protegido = this.shield > 0 || time < this.invulUntil - 150;
    this.aura.setVisible(protegido && this.alpha > 0.5).setPosition(this.x, this.y);

    // ataques
    if ((Phaser.Input.Keyboard.JustDown(k.z) || Phaser.Input.Keyboard.JustDown(k.j)) && time >= this.nextAttack) {
      this.nextAttack = time + this.attackDelay;
      this.scene.basicAttack(this);
    }
    if (Phaser.Input.Keyboard.JustDown(k.x) || Phaser.Input.Keyboard.JustDown(k.k)) this.usePower(0, time);
    if (Phaser.Input.Keyboard.JustDown(k.c) || Phaser.Input.Keyboard.JustDown(k.l)) this.usePower(1, time);
  }

  usePower(i, time) {
    const p = this.orixa.poderes[i];
    if (time < this.nextPower[i]) return;
    const cost = this.cost(i);
    if (this.energy < cost) { this.scene.game.events.emit('no-energy', i); return; }
    this.energy -= cost;
    this.powerTotal[i] = p.recarga * this.cdMult;
    this.nextPower[i] = time + this.powerTotal[i];
    p.use(this.scene, this, this.orixa);
  }

  // ------------------------------------------------------------- efeitos
  heal(n) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    if (this.hp > before) this.scene.fx(this.x, this.y - 6, 0xff6b81, 8);
  }

  addShield(n) {
    this.shield = Math.max(this.shield, n);
  }

  makeInvul(ms) {
    this.invulUntil = Math.max(this.invulUntil, this.scene.time.now + ms);
  }

  dash(dir, speed, ms, invulMs = 0) {
    const now = this.scene.time.now;
    this.dashUntil = now + ms;
    this.setVelocityX(dir * speed);
    this.setVelocityY(Math.min(this.body.velocity.y, 0));
    if (invulMs) this.makeInvul(invulMs);
  }

  teleport(dx) {
    const b = this.scene.physics.world.bounds;
    this.x = Phaser.Math.Clamp(this.x + dx, b.x + 10, b.right - 10);
    this.body.reset(this.x, this.y);
  }

  onKill() {
    if (this.energyOnKill) this.energy = Math.min(this.maxEnergy, this.energy + this.energyOnKill);
  }

  damage(n, fromX) {
    const now = this.scene.time.now;
    if (this.dead || now < this.invulUntil) return;

    if (this.shield > 0) {
      this.shield -= 1;
      this.invulUntil = now + 500;
      this.scene.fx(this.x, this.y, this.orixa.cor, 12);
      return;
    }

    this.hp -= n;
    this.invulUntil = now + this.invulMs;
    this.stunUntil = now + 250;
    const dir = fromX == null ? -this.facing : Math.sign(this.x - fromX) || 1;
    this.setVelocity(dir * 130 * this.knockMult, -140 * this.knockMult);
    this.scene.cameras.main.shake(100, 0.006);
    this.scene.tweens.add({ targets: this, alpha: 0.3, duration: 80, yoyo: true, repeat: 5, onComplete: () => this.setAlpha(1) });

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.aura.setVisible(false);
      this.setVelocity(0, 0).setTint(0x555555);
      this.scene.onPlayerDeath();
    }
  }
}
