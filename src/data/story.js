// Roteiro. Cada sequência tem `steps` (lista, ou função que recebe o registry)
// e `next` (cena seguinte).
//
// Passo: { bg, speaker, text, portrait?, choices? }
//   portrait: 'alabomi' | 'hero'  (mostra o personagem ao lado da caixa de texto)
// Escolha: { label, scores?: {orixaId: pontos} }
//
// O orixá do orí é decidido pelas respostas no terreiro e revelado depois dos búzios.
// É uma simplificação de jogo, não uma leitura real de odú.

import { ORIXAS } from './orixas.js';
import { heroInfo } from '../config.js';

const N = ''; // narrador (sem nome)
const ALA = 'Pai Alabomi';

export const SEQUENCES = {
  // ----------------------------------------------------------------- sonho
  sonho: {
    next: { scene: 'Narrative', data: { seq: 'despertar' } },
    steps: (reg) => {
      const h = heroInfo(reg);
      const bg = 'sonho';
      return [
        { bg, speaker: N, text: `Em uma certa noite, sem lua e sem pressa, ${h.jovem} ${h.nome} adormeceu com o peito apertado, como se o dia inteiro tivesse deixado uma pedra sobre ele.` },
        { bg, speaker: N, text: 'No sonho, o chão era feito de água rasa. Cada passo desenhava ondas que cantavam, bem baixinho, um nome muito antigo.' },
        { bg, speaker: N, text: 'Ao longe, tambores. Não eram ouvidos: eram sentidos, batendo dentro do peito, no mesmo compasso do coração.' },
        { bg, speaker: N, text: `Entre a névoa havia uma figura. ${h.nome} tentou enxergar o rosto, mas a noite o guardava, como quem guarda um segredo para a hora certa.` },
        { bg, speaker: '???', text: `${h.nome}... você anda dormindo de olhos abertos.` },
        { bg, speaker: '???', text: 'As sombras que te seguem não nasceram em você. Mas é você quem as alimenta, todos os dias, sem perceber.' },
        { bg, speaker: '???', text: 'Procure quem sabe escutar o que o vento deixa. Ainda há tempo... mas não muito.' },
        { bg, speaker: N, text: `${h.nome} estendeu a mão para tocar a figura. Ela se desfez em mil pontinhos de luz, como vaga-lumes subindo para o céu.` },
        { bg, speaker: N, text: 'E o último tambor soou tão forte que...' },
      ];
    },
  },

  // -------------------------------------------------------------- despertar
  despertar: {
    next: { scene: 'Narrative', data: { seq: 'terreiro' } },
    steps: (reg) => {
      const h = heroInfo(reg);
      const bg = 'quarto';
      return [
        { bg, speaker: N, text: `${h.nome} acordou num salto, com o coração aos pinotes. O quarto estava quieto demais, e o sonho não se desfazia como os outros.` },
        { bg, speaker: 'Você', portrait: 'hero', text: `Quem era aquela voz? Por que ela parecia me conhecer melhor do que eu mesm${h.fem ? 'a' : 'o'}?` },
        { bg, speaker: N, text: 'No celular, vinte mensagens não lidas. No peito, uma inquietação sem nome. Lá fora, o dia começava como se nada tivesse acontecido.' },
        { bg, speaker: N, text: `No fim da rua havia um terreiro por onde ${h.nome} sempre passava sem entrar. Naquela manhã, os pés foram sozinhos.` },
      ];
    },
  },

  // --------------------------------------------------------------- terreiro
  terreiro: {
    next: { scene: 'Buzios' },
    steps: (reg) => {
      const h = heroInfo(reg);
      const bg = 'terreiro';
      const a = (text, extra = {}) => ({ bg, speaker: ALA, portrait: 'alabomi', text, ...extra });
      return [
        { bg, speaker: N, text: 'O portão estava aberto. Cheiro de alecrim, de incenso e de café fresco. Um senhor de roupas brancas e guias coloridas regava as plantas, cantarolando.' },
        a(`Pode entrar, ${h.nome}. Eu já estava esperando por você.`),
        { bg, speaker: 'Você', portrait: 'hero', text: 'O senhor... sabe o meu nome?' },
        a('Sei de muita coisa que o seu nome ainda não sabe. Eu sou Alabomi, pai de santo desta casa. Mas me conte: o que trouxe você até aqui?'),
        { bg, speaker: 'Você', portrait: 'hero', text: 'Eu tive um sonho. Uma voz me chamou, mas não consegui ver o rosto...' },
        a(`Alguns chamados chegam pelo sono, ${h.filho}, porque de olhos abertos a gente anda barulhento demais para ouvir. Vamos consultar os búzios. Mas antes, responda com o coração, não com a cabeça.`),
        a('Quando um problema aparece, como você costuma agir?', {
          choices: [
            { label: 'Paro, respiro e busco a paz antes de agir.', scores: { oxala: 2, nana: 1, oxumare: 1 } },
            { label: 'Cuido primeiro de quem está ao meu redor.', scores: { iemanja: 2, oxum: 1, omolu: 1 } },
            { label: 'Mergulho de cabeça e enfrento com coragem.', scores: { iansa: 2, xango: 1, exu: 1 } },
            { label: 'Observo, planejo e só então dou o passo certeiro.', scores: { oxossi: 2, ossain: 1, xango: 1 } },
          ],
        }),
        a('E o que mais pesa em você ultimamente?', {
          choices: [
            { label: 'Uma dor antiga que ainda não curou.', scores: { omolu: 2, nana: 1, oxum: 1 } },
            { label: 'A sensação de estar sem rumo.', scores: { oxossi: 2, exu: 1, oxumare: 1 } },
            { label: 'Injustiças que engoli em silêncio.', scores: { xango: 2, iansa: 1, ossain: 1 } },
            { label: 'Mudanças rápidas demais, que mal consigo acompanhar.', scores: { oxumare: 2, iansa: 1, exu: 1 } },
          ],
        }),
        a('De onde você tira forças?', {
          choices: [
            { label: 'Da família e das pessoas que me acolhem.', scores: { iemanja: 2, oxum: 1, oxala: 1 } },
            { label: 'Da natureza, das ervas e da quietude da mata.', scores: { ossain: 2, oxossi: 1, nana: 1 } },
            { label: 'Da sabedoria dos mais velhos e das histórias que vieram antes.', scores: { nana: 2, oxala: 1, omolu: 1 } },
            { label: 'Da conversa, da esperteza e de me reinventar.', scores: { exu: 2, oxumare: 1, iansa: 1 } },
          ],
        }),
        a('Por fim: o que você mais deseja?', {
          choices: [
            { label: 'Viver em paz por dentro.', scores: { oxala: 2, oxumare: 1, nana: 1 } },
            { label: 'Viver um amor verdadeiro e uma vida bonita.', scores: { oxum: 2, iemanja: 1, exu: 1 } },
            { label: 'Curar o que está ferido, em mim e nos outros.', scores: { omolu: 2, ossain: 1, iemanja: 1 } },
            { label: 'Ver a justiça ser feita e a verdade vir à tona.', scores: { xango: 2, oxossi: 1, iansa: 1 } },
          ],
        }),
        a('Está bem. Sente-se aqui, diante da esteira. Vou abrir o jogo.'),
      ];
    },
  },

  // ---------------------------------------------------------- leitura búzios
  buzios_leitura: {
    next: { scene: 'OrixaReveal' },
    steps: (reg) => {
      const h = heroInfo(reg);
      const abertos = reg.get('abertos') ?? 8;
      const bg = 'terreiro';
      const a = (text) => ({ bg, speaker: ALA, portrait: 'alabomi', text });
      return [
        a(`Os búzios caíram: ${abertos} abertos e ${16 - abertos} fechados. A sala inteira ficou em silêncio.`),
        a('O seu odú, o seu caminho espiritual, está em desequilíbrio. Há forças rondando você.'),
        { bg, speaker: 'Você', portrait: 'hero', text: 'Forças? Que tipo de forças?' },
        a(`Não são fantasmas de filme, ${h.nome}. São sombras que nascem do nosso dia a dia: a ansiedade que não deixa dormir, a raiva engolida, o desânimo que pesa, a inveja que corrói por dentro. Quando a gente alimenta, elas ganham forma.`),
        a(`E agora elas têm forma, e vão atrás de você. Mas você não vai enfrentar isso ${h.sozinho}.`),
        a('Os búzios apontaram para quem rege a sua cabeça, o seu orí. Olhe...'),
      ];
    },
  },

  // ----------------------------------------------------------------- bênção
  bencao: {
    next: { scene: 'Game' },
    steps: (reg) => {
      const o = ORIXAS[reg.get('orixa')];
      const bg = 'bencao';
      return [
        { bg, speaker: N, text: 'Você fechou os olhos. Uma luz envolveu o seu corpo e o chão pareceu desaparecer.' },
        { bg, speaker: N, text: o.saudacao },
        { bg, speaker: o.nome, text: o.bencao },
        { bg, speaker: N, text: `Atributo recebido: ${o.atributo.nome}. ${o.atributo.desc}` },
        { bg, speaker: N, text: `Poderes recebidos: ${o.poderes[0].nome} (tecla X) e ${o.poderes[1].nome} (tecla C).` },
        { bg, speaker: N, text: 'Lá fora, a floresta escureceu. Vultos de ansiedade, raiva e desânimo se agitaram entre as árvores. Eles sentiram o seu axé despertar.' },
      ];
    },
  },

  // -------------------------------------------------------------- fim da demo
  fim_fase1: {
    next: { scene: 'Title' },
    steps: (reg) => {
      const h = heroInfo(reg);
      const bg = 'amanhecer';
      return [
        { bg, speaker: N, text: 'A Inveja se desfez como fumaça verde, e a floresta inteira respirou aliviada. Os primeiros raios do dia atravessaram as copas.' },
        { bg, speaker: N, text: `Por um instante, o peito de ${h.nome} ficou leve. Mas o odú ainda não estava inteiro.` },
        { bg, speaker: N, text: 'Outros orixás esperam por esse chamado. E outras sombras também.' },
        { bg, speaker: N, text: 'Fim da demonstração. Continua...' },
      ];
    },
  },
};
