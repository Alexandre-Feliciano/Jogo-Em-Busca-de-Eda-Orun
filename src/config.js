// Resolução real do jogo. As telas de texto usam 768x432 (letras nítidas).
// A fase usa zoom 2x: o mundo continua medido em "pixels de arte" (384x216).
export const W = 768;
export const H = 432;
export const ZOOM = 2;
export const VW = W / ZOOM; // 384, largura visível do mundo
export const VH = H / ZOOM; // 216, altura visível do mundo

export const WORLD_W = 2400;

export const FONT_TITLE = '"Press Start 2P", "Courier New", monospace';
export const FONT_BODY = '"Pixelify Sans", "Trebuchet MS", Verdana, sans-serif';

// Estilo de texto padrão: contorno escuro + sombra, para ler bem sobre qualquer fundo.
export function ts(size, color = '#ffffff', o = {}) {
  return {
    fontFamily: o.title ? FONT_TITLE : FONT_BODY,
    fontSize: `${size}px`,
    color,
    stroke: o.stroke ?? '#0b0a14',
    strokeThickness: o.thick ?? Math.max(3, Math.round(size / 7)),
    shadow: o.noShadow ? undefined : { offsetX: 0, offsetY: 2, color: '#000000', fill: true, blur: 0 },
    wordWrap: o.wrap ? { width: o.wrap } : undefined,
    align: o.align,
    lineSpacing: o.lineSpacing ?? 4,
    fontStyle: o.bold ? 'bold' : undefined,
  };
}

// Converte 0xRRGGBB em '#rrggbb'.
export const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export function heroInfo(reg) {
  const fem = reg.get('hero') === 'amara';
  return {
    key: fem ? 'amara' : 'asafe',
    nome: fem ? 'Amara' : 'Asafe',
    fem,
    jovem: fem ? 'a jovem' : 'o jovem',
    sozinho: fem ? 'sozinha' : 'sozinho',
    filho: fem ? 'minha filha' : 'meu filho',
  };
}
