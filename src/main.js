import Phaser from 'phaser';
import { W, H } from './config.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import CharacterSelectScene from './scenes/CharacterSelectScene.js';
import NarrativeScene from './scenes/NarrativeScene.js';
import BuziosScene from './scenes/BuziosScene.js';
import OrixaRevealScene from './scenes/OrixaRevealScene.js';
import GameScene from './scenes/GameScene.js';
import UIScene from './scenes/UIScene.js';

function startGame() {
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W,
    height: H,
    backgroundColor: '#0b0a14',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { y: 600 }, debug: false } },
    scene: [
      BootScene, TitleScene, CharacterSelectScene, NarrativeScene,
      BuziosScene, OrixaRevealScene, GameScene, UIScene,
    ],
  });
}

// Espera as fontes carregarem (máx. 3 s) para o texto do canvas já sair certo.
const fonts = ['Pixelify Sans', 'Press Start 2P'].flatMap((f) => [
  document.fonts.load(`400 24px "${f}"`),
  document.fonts.load(`700 24px "${f}"`),
]);
Promise.race([
  Promise.allSettled(fonts),
  new Promise((resolve) => setTimeout(resolve, 3000)),
]).then(startGame);
