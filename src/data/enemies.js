// Espíritos obsessores: sombras que nascem de coisas negativas do dia a dia.
// ai: 'jitter' (flutua e persegue em zigue-zague), 'charger' (avisa e avança),
//     'drift' (pesado e lento), 'boss' (chefe com ataques).

export const ENEMY_TYPES = {
  ansiedade: {
    nome: 'Ansiedade', lore: 'A nuvem que faz você viver no amanhã.',
    tex: 'ansiedade', hp: 2, speed: 52, aggro: 150, ai: 'jitter', scale: 1,
    luz: 0.35, coracao: 0.06,
  },
  raiva: {
    nome: 'Raiva', lore: 'A brasa que queima mais quem a guarda.',
    tex: 'raiva', hp: 3, speed: 38, aggro: 150, ai: 'charger', scale: 1,
    luz: 0.4, coracao: 0.1,
  },
  desanimo: {
    nome: 'Desânimo', lore: 'O peso que faz tudo parecer inútil.',
    tex: 'desanimo', hp: 5, speed: 22, aggro: 170, ai: 'drift', scale: 1.1,
    luz: 0.6, coracao: 0.2,
  },
  inveja: {
    nome: 'Inveja', lore: 'Ela só enxerga o que os outros têm.',
    tex: 'inveja', hp: 40, speed: 34, aggro: 400, ai: 'boss', scale: 2.4, boss: true,
    luz: 0, coracao: 0,
  },
};
