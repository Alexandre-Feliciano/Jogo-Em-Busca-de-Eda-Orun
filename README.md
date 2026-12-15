# Em busca de Ẹ̀dá ọ̀run

Jogo web 2D de aventura em pixel art, visão lateral, feito com **Phaser 3 + Vite (JavaScript)**.

Asafe ou Amara recebe um chamado em sonho, procura o terreiro do Pai Alabomi, consulta os
búzios, descobre que o seu odú está em desequilíbrio e recebe a bênção do orixá que rege o seu
orí para enfrentar as sombras do dia a dia (Ansiedade, Raiva, Desânimo) e, no fim, a Inveja.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a pasta dist/ (pode subir no itch.io ou GitHub Pages)
```

As fontes (Press Start 2P e Pixelify Sans) vêm do Google Fonts. Sem internet, o jogo usa fontes do sistema.

## Controles

| Tecla | Ação |
|---|---|
| Setas / A D | Mover |
| Seta para cima / W / Espaço | Pular |
| Z ou J | Golpe básico |
| X ou K | 1º poder do orixá |
| C ou L | 2º poder do orixá |
| Enter / Espaço / clique | Avançar diálogos |
| Setas para cima/baixo + Enter | Escolher respostas |

## Fluxo

`Título (INICIAR) → escolha do personagem (Asafe / Amara) → sonho → despertar → terreiro
(4 perguntas) → búzios → leitura → revelação do orixá (nome + medalhão) → bênção → floresta
→ chefe Inveja → fim da demo`

Cada resposta no terreiro soma pontos para os orixás (`src/data/story.js`). O orixá com mais
pontos é revelado nos búzios (empate: sorteio). É uma simplificação de jogo, não uma leitura real de odú.

## Os 11 orixás (2 poderes + 1 atributo cada)

| Orixá | Atributo | Poder X | Poder C |
|---|---|---|---|
| Oxalá | Serenidade (axé volta 60% mais rápido) | Manto da Paz | Luz Branca |
| Iemanjá | Acolhimento (+1 coração) | Onda Protetora | Escudo do Mar |
| Oxóssi | Mira Certeira (golpe 30% mais rápido) | Flecha da Mata | Chuva de Flechas |
| Oxum | Prosperidade (+4 axé por inimigo) | Águas que Curam | Brilho do Abebê |
| Xangô | Justiça (+25% de dano) | Trovão da Justiça | Machado Duplo |
| Iansã | Coragem (+20% de velocidade) | Rajada de Vento | Tempestade de Raios |
| Omolu | Resiliência (mais proteção após ferido) | Pipocas de Obaluaê | Manto de Palha |
| Nanã | Paciência (recargas 25% menores) | Lama Ancestral | Ibiri |
| Exu | Malandragem (pulo duplo) | Passo da Encruzilhada | Tridente Flamejante |
| Oxumarê | Renovação (1 coração a cada 20 s) | Arco-Íris | Serpente Cíclica |
| Ossain | Conhecimento das Folhas (poderes 25% mais baratos) | Folha Curativa | Pássaro de Ossain |

Tudo isso está em `src/data/orixas.js`. Os medalhões ficam em `public/assets/medallions/`.

## Estrutura

```
public/assets/medallions/   11 medalhões (PNG com fundo transparente)
src/
  main.js                   configuração do Phaser (768x432, pixelArt)
  config.js                 resolução, fontes e estilo de texto
  data/
    orixas.js               os 11 orixás: poderes, atributos, bênçãos
    enemies.js              Ansiedade, Raiva, Desânimo e Inveja (chefe)
    story.js                roteiro, diálogos e escolhas
    sprites.js              pixel art em ASCII (inimigos, chefe, Pai Alabomi, itens)
  scenes/
    BootScene.js            carrega medalhões e gera texturas (heróis, chão, floresta)
    TitleScene.js           tela de título com botão INICIAR
    CharacterSelectScene.js escolha entre Asafe e Amara
    NarrativeScene.js       diálogos com retratos e escolhas
    BuziosScene.js          lançamento dos búzios
    OrixaRevealScene.js     revelação do orixá com o medalhão
    GameScene.js            fase da floresta, API dos poderes, chefe
    UIScene.js              HUD, barra do chefe, falas e avisos
  entities/                 Player.js, Enemy.js
```

## Como adicionar um novo orixá

1. Coloque o medalhão em `public/assets/medallions/<id>.png`.
2. Em `src/data/orixas.js`, crie a entrada (2 poderes + atributo) e inclua o id em `ORIXA_ORDER`.
3. Em `src/data/story.js`, dê pontos a ele nas respostas do terreiro.

## Próximos passos sugeridos

- Trocar os sprites gerados por pixel art final (spritesheets) e criar mais animações.
- Montar as fases no **Tiled**.
- Música e efeitos sonoros (atabaques, cantos, ambientação).
- Mais fases: cada orixá concede novos poderes e enfrenta uma nova sombra.
- Salvar progresso (`localStorage`), menu de pausa e controles de toque.

## Cuidado com o conteúdo religioso

Nomes, títulos, saudações, atributos, poderes e falas dos orixás foram escritos de memória e
são um ponto de partida. Antes de publicar, peça a revisão de pessoas de terreiro (em especial as
saudações, como a de Ossain) para evitar erros, estereótipos e usos desrespeitosos.
