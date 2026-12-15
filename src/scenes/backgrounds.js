import { VW, VH, ZOOM } from '../config.js';
import { ORIXAS } from '../data/orixas.js';

// Cenários estáticos das cenas narrativas. Desenhados em 384x216 (pixels de arte)
// e ampliados 2x, para manter o visual "pixelado".
export function drawBackground(g, key, reg) {
  g.clear().setScale(ZOOM);

  switch (key) {
    case 'sonho': {
      g.fillStyle(0x0d0a24).fillRect(0, 0, VW, VH);
      g.fillStyle(0x15123a).fillRect(0, 0, VW, 60);
      for (let i = 0; i < 60; i++) {
        g.fillStyle(0xffffff, 0.3 + ((i * 37) % 60) / 100).fillRect((i * 97) % VW, (i * 53) % 90, 1, 1);
      }
      g.fillStyle(0xdad7f0, 0.12).fillCircle(290, 56, 38);
      g.fillStyle(0xdad7f0, 0.9).fillCircle(290, 56, 24);
      g.fillStyle(0x0d0a24, 0.5).fillCircle(281, 52, 22);
      // figura distante encoberta pela névoa
      g.fillStyle(0x05040d).fillRect(176, 72, 14, 48).fillCircle(183, 66, 8);
      g.fillStyle(0xffd97a, 0.5).fillRect(179, 66, 2, 1).fillRect(185, 66, 2, 1);
      // água rasa
      g.fillStyle(0x10163a).fillRect(0, 120, VW, VH - 120);
      for (let i = 0; i < 12; i++) {
        g.fillStyle(0x6f7bd0, 0.25).fillRect(10 + i * 32, 130 + (i % 3) * 14, 18, 1);
      }
      for (let i = 0; i < 6; i++) g.fillStyle(0x8f8bb8, 0.14).fillEllipse(50 + i * 62, 108 + (i % 2) * 12, 150, 30);
      break;
    }
    case 'quarto': {
      g.fillStyle(0x1b1730).fillRect(0, 0, VW, VH);
      g.fillStyle(0x6b5a8e).fillRect(250, 26, 76, 66);
      g.fillStyle(0xe8b988, 0.5).fillRect(250, 70, 76, 22);
      g.fillStyle(0x1b1730).fillRect(286, 26, 4, 66).fillRect(250, 56, 76, 4);
      g.fillStyle(0x2a2244).fillRect(0, 118, VW, 98);
      g.fillStyle(0x3a2f5c).fillRect(36, 92, 130, 34); // cama
      g.fillStyle(0xcfc8e6).fillRect(42, 94, 36, 12);
      g.fillStyle(0x4a3f74).fillRect(36, 108, 130, 18);
      g.fillStyle(0x0b0a14).fillRect(214, 100, 28, 16); // celular na mesa
      g.fillStyle(0x6fd0ff, 0.9).fillRect(216, 102, 24, 12);
      break;
    }
    case 'terreiro': {
      g.fillStyle(0x2a1a12).fillRect(0, 0, VW, VH);
      g.fillStyle(0x4a3020).fillRect(0, 120, VW, 96);
      g.fillStyle(0x5a3c28).fillRect(0, 120, VW, 4);
      for (let i = 0; i < 6; i++) g.fillStyle(0xf2efe6, 0.85).fillTriangle(i * 66, 0, i * 66 + 66, 0, i * 66 + 33, 36);
      for (const x of [58, 90, 296, 328]) {
        g.fillStyle(0xf2efe6).fillRect(x, 102, 5, 18);
        g.fillStyle(0xffc84a).fillRect(x + 1, 96, 3, 6);
        g.fillStyle(0xffc84a, 0.13).fillCircle(x + 2, 98, 24);
      }
      g.fillStyle(0x6b3f22).fillRect(172, 74, 40, 56); // atabaque
      g.fillStyle(0x8a5a34).fillRect(172, 74, 6, 56);
      g.fillStyle(0xe8d9b0).fillEllipse(192, 74, 40, 9);
      g.fillStyle(0xd94b5b).fillRect(172, 96, 40, 2).fillRect(172, 108, 40, 2);
      g.fillStyle(0x2f6a35).fillRect(8, 104, 22, 16).fillRect(352, 104, 22, 16); // plantas
      g.fillStyle(0x4f9a46).fillRect(12, 96, 14, 10).fillRect(356, 96, 14, 10);
      break;
    }
    case 'buzios': {
      g.fillStyle(0x1a0f0a).fillRect(0, 0, VW, VH);
      g.fillStyle(0x3a2216).fillRect(0, 150, VW, 66);
      g.fillStyle(0x7a1f2b).fillRoundedRect(36, 36, VW - 72, 128, 8);
      g.fillStyle(0x5c1520).fillRoundedRect(44, 44, VW - 88, 112, 6);
      g.fillStyle(0xe6b422, 0.6).fillRect(44, 44, VW - 88, 2).fillRect(44, 154, VW - 88, 2);
      for (const x of [20, 364]) {
        g.fillStyle(0xf2efe6).fillRect(x - 2, 112, 5, 22);
        g.fillStyle(0xffc84a).fillRect(x - 1, 106, 3, 6);
        g.fillStyle(0xffc84a, 0.14).fillCircle(x, 108, 22);
      }
      break;
    }
    case 'bencao': {
      const cor = ORIXAS[reg?.get('orixa')]?.cor ?? 0xffffff;
      g.fillStyle(0x07060d).fillRect(0, 0, VW, VH);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        g.fillStyle(cor, 0.12).fillTriangle(
          192, 108, 192 + Math.cos(a - 0.1) * 300, 108 + Math.sin(a - 0.1) * 300,
          192 + Math.cos(a + 0.1) * 300, 108 + Math.sin(a + 0.1) * 300,
        );
      }
      g.fillStyle(cor, 0.3).fillCircle(192, 108, 52);
      g.fillStyle(0xffffff, 0.75).fillCircle(192, 108, 20);
      break;
    }
    case 'amanhecer': {
      g.fillStyle(0x3a2d5a).fillRect(0, 0, VW, 70);
      g.fillStyle(0x8a5a6a).fillRect(0, 70, VW, 40);
      g.fillStyle(0xe8a86a).fillRect(0, 110, VW, 106);
      g.fillStyle(0xfff3b0).fillCircle(192, 112, 26);
      g.fillStyle(0x16281e);
      for (let x = -10; x < VW + 20; x += 24) g.fillTriangle(x, 170, x + 12, 170 - (60 + ((x * 7) % 40)), x + 24, 170);
      g.fillRect(0, 168, VW, 48);
      break;
    }
    default:
      g.fillStyle(0x0b0a14).fillRect(0, 0, VW, VH);
  }
}
