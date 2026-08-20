// =====================================================
// PAC-MAN - Lógica e desenho do jogo (game.js)
// -----------------------------------------------------
// Sistema de coordenadas:
//  - O labirinto é dividido em TILES (células de 20px).
//  - Cada entidade tem uma posição base (tileX/tileY) em
//    células inteiras e um "progress" (0..1) indicando o
//    quanto andou em direção ao próximo tile. Isso garante
//    que todos andem presos às trilhas do labirinto.
// =====================================================

// ------------------------------------------------------------------
// ELEMENTOS DA PÁGINA (acessados do HTML)
// ------------------------------------------------------------------
const canvas = document.getElementById('game');            // a área desenhável
const ctx = canvas.getContext('2d');                       // contexto de desenho 2D
const scoreEl = document.getElementById('score');          // elemento de pontuação
const livesEl = document.getElementById('lives');          // elemento de vidas
const msgEl = document.getElementById('msg');              // elemento de mensagens

// ------------------------------------------------------------------
// CONSTANTES DO LABIRINTO
// ------------------------------------------------------------------
const TILE = 20;            // tamanho de cada célula em pixels
const COLS = 28;            // quantidade de colunas do labirinto
const ROWS = 31;            // quantidade de linhas do labirinto
const W = COLS * TILE;      // largura do canvas em pixels (560)
const H = ROWS * TILE;      // altura do canvas em pixels (620)
canvas.width = W;
canvas.height = H;

// ------------------------------------------------------------------
// MAPA DO LABIRINTO
// Códigos:
//   1 = parede          2 = pílula (10 pts)
//   3 = super pílula    4 = vazio
//   5 = porta da casa dos fantasmas
// Obs.: a linha 12 (índice 12) foi aberta no centro para que os
// fantasmas consigam sair da casa e entrar nas trilhas.
// ------------------------------------------------------------------
const MAP = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,3,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,3,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,4,1,1,4,1,1,1,1,1,2,1,1,1,1,1,1],
  [4,4,4,4,4,1,2,1,1,1,1,1,4,1,1,4,1,1,1,1,1,2,1,4,4,4,4,4],
  [4,4,4,4,4,1,2,1,1,4,4,4,4,4,4,4,4,4,4,1,1,2,1,4,4,4,4,4],
  [4,4,4,4,4,1,2,1,1,4,1,4,4,4,4,4,4,1,4,1,1,2,1,4,4,4,4,4],
  [1,1,1,1,1,1,2,1,1,4,1,5,5,5,5,5,5,1,4,1,1,2,1,1,1,1,1,1],
  [4,4,4,4,4,4,2,4,4,4,1,5,4,4,4,4,5,1,4,4,4,2,4,4,4,4,4,4],
  [1,1,1,1,1,1,2,1,1,4,1,5,5,5,5,5,5,1,4,1,1,2,1,1,1,1,1,1],
  [4,4,4,4,4,1,2,1,1,4,1,1,1,1,1,1,1,1,4,1,1,2,1,4,4,4,4,4],
  [4,4,4,4,4,1,2,1,1,4,4,4,4,4,4,4,4,4,4,1,1,2,1,4,4,4,4,4],
  [4,4,4,4,4,1,2,1,1,4,1,1,1,1,1,1,1,1,4,1,1,2,1,4,4,4,4,4],
  [1,1,1,1,1,1,2,1,1,4,1,1,1,1,1,1,1,1,4,1,1,2,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,3,2,2,1,1,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,1,1,2,2,3,1],
  [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
  [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Constantes dos tipos de célula do mapa
const WALL = 1;
const DOT = 2;
const PELLET = 3;
const EMPTY = 4;
const DOOR = 5;

// ------------------------------------------------------------------
// VETORES DE DIREÇÃO (usados para mover as entidades)
// ------------------------------------------------------------------
const DIRS = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y: 1 },
  left:  { x: -1, y: 0 },
  right: { x: 1,  y: 0 }
};
// Direção oposta de cada uma (para o fantasma não virar de repente)
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

// ------------------------------------------------------------------
// VARIÁVEIS GLOBAIS DO JOGO
// ------------------------------------------------------------------
let pacman;                      // objeto do jogador
let ghosts;                      // lista de fantasmas
let score;                       // pontuação atual
let lives;                       // vidas restantes
let state;                       // 'playing' | 'dying' | 'gameover' | 'win'
let level;                       // nível atual
let pause;                       // verdadeiro se o jogo está pausado
let frightenedTimer;             // tempo restante do modo assustado
let pelletCount;                 // quantas pílulas ainda restam
let pendingDir;                  // direção digitada mas ainda não aplicada
let modeTimer;                   // contador do cronograma dispersar/perseguir
let blinkTimer = 0;              // usado para animações (boca, fantasmas)
let frightFlash = 0;             // pisca a barra do modo assustado

// ------------------------------------------------------------------
// DEFINIÇÕES DOS FANTASMAS
// Cada fantasma tem nome, cor, posição inicial, posição de dispersão
// (onde ele vai quando NÃO está perseguindo) e velocidade.
// ------------------------------------------------------------------
const GHOST_DEFS = [
  { name: 'blinky', color: '#ff0000', start: { x: 14, y: 11 }, scatter: { x: 25, y: 1 }, speed: 0.12 },
  { name: 'pinky',  color: '#ffb8ff', start: { x: 14, y: 14 }, scatter: { x: 2, y: 1 },  speed: 0.115 },
  { name: 'inky',   color: '#00ffff', start: { x: 12, y: 14 }, scatter: { x: 27, y: 29 }, speed: 0.115 },
  { name: 'clyde',  color: '#ffb852', start: { x: 15, y: 14 }, scatter: { x: 0, y: 29 },  speed: 0.115 }
];

// ------------------------------------------------------------------
// CRIAÇÃO DO PAC-MAN
// Retorna um objeto com a posição no tile e as configurações de movimento.
// ------------------------------------------------------------------
function createPacman() {
  return {
    x: 14, y: 23,               // posição contínua (para desenho/colisão)
    tileX: 14, tileY: 23,       // posição base no tile
    progress: 0,                // andamento até o próximo tile (0..1)
    dir: 'left',                // direção atual
    nextDir: null,              // direção pedida pelo jogador
    speed: 0.125,               // tiles por quadro
    mouth: 0,                   // (não utilizado)
    moving: false,              // indica se está andando
    mouthOpen: true            // controla abertura da boca
  };
}

// ------------------------------------------------------------------
// CRIAÇÃO DE UM FANTASMA
// Recebe a definição (GHOST_DEFS) e retorna o objeto do fantasma.
// O modo inicial é 'house' (dentro da casa).
// ------------------------------------------------------------------
function createGhost(def) {
  return {
    name: def.name,
    color: def.color,
    x: def.start.x, y: def.start.y,     // posição contínua
    tileX: def.start.x, tileY: def.start.y,
    progress: 0,
    dir: 'left',
    // Modos: 'house' (na casa) | 'leave' (saindo da casa)
    //        'scatter' (dispersar) | 'chase' (perseguir)
    //        'frightened' (assustado) | 'eaten' (voltando para a casa)
    mode: 'house',
    scatterTarget: def.scatter,          // canto usado no modo dispersar
    speed: def.speed,
    houseTimer: 0,                       // tempo que espera dentro da casa
    eaten: false
  };
}

// ------------------------------------------------------------------
// REINICIA O JOGO (pontuação, vidas, posições)
// ------------------------------------------------------------------
function reset() {
  pacman = createPacman();
  ghosts = GHOST_DEFS.map(createGhost);
  score = 0;
  scoreEl.textContent = '0';
  lives = 3;
  level = 1;
  state = 'playing';
  pause = false;
  pendingDir = null;
  frightenedTimer = 0;
  modeTimer = 0;
  pelletCount = 0;

  // Blinky começa já na trilha (disperse), os demais esperam na casa
  ghosts[0].mode = 'scatter';
  ghosts[1].houseTimer = 2 * 60;   // Pinky sai após 2 segundos
  ghosts[2].houseTimer = 4 * 60;   // Inky sai após 4 segundos
  ghosts[3].houseTimer = 6 * 60;   // Clyde sai após 6 segundos

  updateHUD();
  msgEl.textContent = 'Use as setas ou WASD para mover. Espaço pausa.';
}

// ------------------------------------------------------------------
// FUNÇÕES AUXILIARES DO LABIRINTO
// ------------------------------------------------------------------

// Uma célula é túnel quando está na linha 14 e nas bordas laterais
function isTunnel(x, y) {
  return y === 14 && (x < 1 || x >= COLS - 1);
}

// Verifica se o Pac-Man pode entrar em um tile (vazio, pílula ou túnel).
// O Pac-Man NUNCA atravessa a porta dos fantasmas.
function traversableTile(tx, ty) {
  if (isTunnel(tx, ty)) return true;
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
  const c = MAP[ty][tx];
  return c === EMPTY || c === DOT || c === PELLET;
}

// ------------------------------------------------------------------
// MOVIMENTO DO PAC-MAN (baseado em tiles)
// ------------------------------------------------------------------

// Atualiza a posição contínua do Pac-Man a partir do tile + progresso
function updatePacmanPos() {
  pacman.x = pacman.tileX + DIRS[pacman.dir].x * pacman.progress;
  pacman.y = pacman.tileY + DIRS[pacman.dir].y * pacman.progress;
  // Aplica wrap (teletransporte) na linha do túnel
  if (pacman.y === 14) {
    if (pacman.x < 0) pacman.x += COLS;
    if (pacman.x >= COLS) pacman.x -= COLS;
  }
}

// Avança o Pac-Man para o próximo tile, aplicando o wrap do túnel
function advancePacmanTile() {
  pacman.tileX += DIRS[pacman.dir].x;
  pacman.tileY += DIRS[pacman.dir].y;
  if (pacman.tileX < 0) pacman.tileX += COLS;
  if (pacman.tileX >= COLS) pacman.tileX -= COLS;
  if (pacman.tileY < 0) pacman.tileY += ROWS;
  if (pacman.tileY >= ROWS) pacman.tileY -= ROWS;
  pacman.progress = 0;
}

// Lógica de movimento do Pac-Man
function tryMovePacman() {
  // Inversão instantânea de direção é permitida a qualquer momento
  if (pacman.nextDir === OPPOSITE[pacman.dir]) {
    if (pacman.progress > 0) {
      const p = pacman.progress;
      advancePacmanTile();
      pacman.progress = 1 - p;
    }
    pacman.dir = pacman.nextDir;
    pacman.nextDir = null;
    updatePacmanPos();
    return;
  }

  // Só muda de direção quando perfeitamente alinhado ao centro do tile
  if (pacman.progress === 0 && pacman.nextDir) {
    const tx = pacman.tileX + DIRS[pacman.nextDir].x;
    const ty = pacman.tileY + DIRS[pacman.nextDir].y;
    if (traversableTile(tx, ty)) {
      pacman.dir = pacman.nextDir;
    }
  }

  // Move para frente; se o próximo tile estiver bloqueado,
  // permanece parado no centro do tile atual.
  if (pacman.progress === 0) {
    const nx = pacman.tileX + DIRS[pacman.dir].x;
    const ny = pacman.tileY + DIRS[pacman.dir].y;
    if (traversableTile(nx, ny)) {
      pacman.progress += pacman.speed;
    }
  } else {
    pacman.progress += pacman.speed;
    if (pacman.progress >= 1) {
      advancePacmanTile();
    }
  }

  updatePacmanPos();
}

// ------------------------------------------------------------------
// LÓGICA DOS FANTASMAS
// ------------------------------------------------------------------

// Retorna true se o fantasma pode entrar no tile (tx, ty).
// Fantasmas atravessam a porta apenas nos modos 'leave' e 'eaten'.
function ghostCanEnter(g, tx, ty) {
  if (isTunnel(tx, ty)) return true;
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return false;
  const c = MAP[ty][tx];
  if (c === WALL) return false;
  if (c === DOOR) {
    return g.mode === 'leave' || g.mode === 'eaten';
  }
  return true; // vazio, pílula ou super pílula
}

// Escolhe a melhor direção para o fantasma em um cruzamento.
//  - Modo assustado: direção aleatória (não pode voltar, se possível)
//  - Modo dispersar: aproxima do scatterTarget
//  - Modo perseguir: aproxima do alvo calculado
function chooseGhostDir(g, target) {
  // Lista de direções legais (em ordem de prioridade clássica)
  const options = [];
  for (const d of ['up', 'left', 'down', 'right']) {
    if (d === OPPOSITE[g.dir]) continue;   // não pode virar para trás
    const nx = g.tileX + DIRS[d].x;
    const ny = g.tileY + DIRS[d].y;
    if (ghostCanEnter(g, nx, ny)) {
      options.push(d);
    }
  }
  // Se estiver preso em um beco, é obrigado a voltar
  if (options.length === 0) return OPPOSITE[g.dir];

  // Modo assustado: escolhe aleatoriamente entre as opções
  if (g.mode === 'frightened') {
    return options[Math.floor(Math.random() * options.length)];
  }

  // Nos demais modos: escolhe a direção que mais se aproxima do alvo
  let best = options[0];
  let bestDist = Infinity;
  for (const d of options) {
    const nx = g.tileX + DIRS[d].x;
    const ny = g.tileY + DIRS[d].y;
    const dist = Math.hypot(nx - target.x, ny - target.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

// Posição-alvo do Pac-Man (tile atual dele)
function pacmanTarget() {
  return { x: Math.round(pacman.x), y: Math.round(pacman.y) };
}

// Posição-alvo à frente do Pac-Man (usado pelo Pinky)
function pacmanFrontTarget(tiles) {
  const d = pacman.dir;
  let tx = Math.round(pacman.x + DIRS[d].x * tiles);
  let ty = Math.round(pacman.y + DIRS[d].y * tiles);
  // Mantém dentro dos limites do labirinto
  tx = Math.max(0, Math.min(COLS - 1, tx));
  ty = Math.max(0, Math.min(ROWS - 1, ty));
  return { x: tx, y: ty };
}

// Alvo específico de cada fantasma (você pode customizar o AI aqui)
function ghostTarget(g) {
  // Pinky: mira 4 tiles à frente do Pac-Man (emboscada)
  if (g.name === 'pinky') return pacmanFrontTarget(4);
  // Inky: usa vetor entre a frente do Pac-Man e o Blinky
  if (g.name === 'inky') {
    const p = pacmanFrontTarget(2);
    const blinky = ghosts[0];
    let bx = Math.round(blinky.x), by = Math.round(blinky.y);
    let tx = 2 * p.x - bx;   // dobra o vetor
    let ty = 2 * p.y - by;
    tx = Math.max(0, Math.min(COLS - 1, tx));
    ty = Math.max(0, Math.min(ROWS - 1, ty));
    return { x: tx, y: ty };
  }
  // Clyde: persegue apenas se estiver longe; senão volta ao canto
  if (g.name === 'clyde') {
    const p = pacmanTarget();
    const dist = Math.hypot(g.x - p.x, g.y - p.y);
    if (dist > 8) return p;
    return g.scatterTarget;
  }
  // Blinky: persegue diretamente o Pac-Man
  return pacmanTarget();
}

// Move o fantasma um passo na direção atual, mantendo o sistema
// de tiles (como o Pac-Man). Também aplica o wrap no túnel.
function advanceGhost(g) {
  const nx = g.tileX + DIRS[g.dir].x;
  const ny = g.tileY + DIRS[g.dir].y;
  if (!ghostCanEnter(g, nx, ny)) return;   // bloqueado: não anda

  g.progress += g.speed;
  if (g.progress >= 1) {
    g.tileX = nx;
    g.tileY = ny;
    g.progress = 0;
  }
  // Posição contínua para desenho e colisão
  g.x = g.tileX + DIRS[g.dir].x * g.progress;
  g.y = g.tileY + DIRS[g.dir].y * g.progress;

  // Wrap no túnel (linha horizontal no meio do labirinto)
  if (g.y === 14) {
    if (g.x < 0) g.x += COLS;
    if (g.x >= COLS) g.x -= COLS;
    if (g.tileX < 0) g.tileX += COLS;
    if (g.tileX >= COLS) g.tileX -= COLS;
  }
}

// Atualiza o estado e o movimento de TODOS os fantasmas
function updateGhosts() {
  for (const g of ghosts) {
    // Ajusta a velocidade conforme o modo
    if (g.mode === 'frightened') {
      g.speed = 0.08;              // assustado anda mais devagar
    } else if (g.mode === 'eaten') {
      g.speed = 0.18;              // comido corre de volta para a casa
    } else {
      g.speed = GHOST_DEFS[ghosts.indexOf(g)].speed + 0.01 * (level - 1);
    }

    // ---- Dentro da casa: só espera o tempo passar ----
    if (g.mode === 'house') {
      if (g.houseTimer > 0) { g.houseTimer--; continue; }
      g.mode = 'leave';
      g.dir = 'up';
      continue;
    }

    // ---- Saindo da casa: sobe até chegar à linha do corredor ----
    if (g.mode === 'leave') {
      // Se ainda não chegou ao topo da casa, continua subindo
      if (g.tileY > 11) {
        advanceGhost(g);
        if (g.tileY === 11 && g.progress === 0) {
          g.mode = 'scatter';
        }
        continue;
      }
      g.mode = 'scatter';
      continue;
    }

    // ---- Comido: volta para a casa ----
    if (g.mode === 'eaten') {
      // Chegou ao centro da casa? Volta a ser fantasma normal
      if (g.tileX === 14 && g.tileY === 14) {
        g.mode = 'house';
        g.color = GHOST_DEFS[ghosts.indexOf(g)].color;
        g.houseTimer = 3 * 60;     // espera 3 segundos e sai de novo
        continue;
      }
      // Escolhe a direção que mais se aproxima da casa
      const target = { x: 14, y: 14 };
      g.dir = chooseGhostDir(g, target);
      advanceGhost(g);
      continue;
    }

    // ---- Dispersar / Perseguir / Assustado ----
    // Só escolhe nova direção quando alinhado ao centro do tile
    if (g.progress === 0) {
      if (g.mode === 'frightened') {
        g.dir = chooseGhostDir(g, null);
      } else if (g.mode === 'scatter') {
        g.dir = chooseGhostDir(g, g.scatterTarget);
      } else { // chase
        g.dir = chooseGhostDir(g, ghostTarget(g));
      }
    }
    advanceGhost(g);
  }
}

// ------------------------------------------------------------------
// CRONOGRAMA DISPERSAR / PERSEGUIR
// ------------------------------------------------------------------

// Reinicia o cronômetro dos modos (todas as trilhas voltam a dispersar)
function initModeSchedule() {
  modeTimer = 0;
  ghosts.forEach(g => { if (g.mode === 'scatter' || g.mode === 'chase') g.mode = 'scatter'; });
}

// Avança o cronograma: alterna os fantasmas entre dispersar e perseguir
function updateModes() {
  // Enquanto estiver no modo assustado, congela o cronograma
  if (frightenedTimer > 0) {
    frightenedTimer--;
    if (frightenedTimer === 0) {
      ghosts.forEach(g => {
        if (g.mode === 'frightened') {
          g.mode = (modeTimer % 2 === 0) ? 'scatter' : 'chase';
        }
      });
    }
    return;
  }
  modeTimer++;
  // Tempos (em quadros) em que o modo muda no nível 1
  const total = [7*60, 27*60, 34*60, 54*60, 59*60, 79*60, 84*60];
  let idx = 0;
  for (let i = 0; i < total.length; i++) {
    if (modeTimer >= total[i]) idx = i + 1;
  }
  const mode = (idx % 2 === 0) ? 'scatter' : 'chase';
  ghosts.forEach(g => {
    if (g.mode !== 'house' && g.mode !== 'leave' && g.mode !== 'eaten') {
      g.mode = mode;
    }
  });
}

// ------------------------------------------------------------------
// ENTRADA DO JOGADOR (teclado)
// ------------------------------------------------------------------
const KEY_MAP = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', a: 'left', s: 'down', d: 'right',
  W: 'up', A: 'left', S: 'down', D: 'right'
};
document.addEventListener('keydown', (e) => {
  if (KEY_MAP[e.key]) {
    e.preventDefault();                 // evita rolagem da página
    if (state === 'playing') {
      pendingDir = KEY_MAP[e.key];      // guarda a direção digitada
    }
  } else if (e.key === ' ') {
    e.preventDefault();                 // barra de espaço pausa
    if (state === 'playing') pause = !pause;
  } else if (e.key === 'Enter') {       // Enter reinicia após fim de jogo
    if (state === 'gameover' || state === 'win') {
      reset();
    }
  }
});

// ------------------------------------------------------------------
// COLISÕES E COLETA
// ------------------------------------------------------------------

// Coleta pílulas / super pílulas por onde o Pac-Man passa
function eatDots() {
  const tx = Math.floor(pacman.x), ty = Math.floor(pacman.y);
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return;
  const cell = MAP[ty][tx];
  if (cell === DOT) {
    MAP[ty][tx] = EMPTY;
    score += 10;
    pelletCount--;
    updateHUD();
  } else if (cell === PELLET) {
    MAP[ty][tx] = EMPTY;
    score += 50;
    pelletCount--;
    updateHUD();
    activateFrightened();
  }
}

// Ativa o modo assustado: todos os fantasmas ficam azuis e lentos
function activateFrightened() {
  frightenedTimer = 6 * 60;   // dura 6 segundos
  ghosts.forEach(g => {
    if (g.mode !== 'house' && g.mode !== 'leave' && g.mode !== 'eaten') {
      g.mode = 'frightened';
      g.dir = OPPOSITE[g.dir]; // inverte a direção de uma vez
    }
  });
}

// Verifica se o Pac-Man encostou em algum fantasma
function checkCollisions() {
  for (const g of ghosts) {
    if (g.mode === 'house' || g.mode === 'eaten') continue;
    const dx = pacman.x - g.x;
    const dy = pacman.y - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.7) {
      if (g.mode === 'frightened') {
        // Come o fantasma assustado
        score += 200;
        updateHUD();
        g.mode = 'eaten';
        g.eaten = true;
        g.color = '#ffffff';
      } else {
        loseLife();   // fantasma normal: perde vida
        return;
      }
    }
  }
}

// Perde uma vida (ou encerra o jogo se acabaram as vidas)
function loseLife() {
  lives--;
  updateHUD();
  if (lives <= 0) {
    state = 'gameover';
    msgEl.textContent = 'GAME OVER! Pressione Enter para jogar de novo.';
    return;
  }
  state = 'dying';
  msgEl.textContent = 'Vidas restantes: ' + lives;
}

// Reinicia posições após perder uma vida (sem zerar a pontuação)
function revive() {
  pacman = createPacman();
  ghosts.forEach((g, i) => {
    const def = GHOST_DEFS[i];
    g.tileX = def.start.x; g.tileY = def.start.y;
    g.x = def.start.x; g.y = def.start.y;
    g.progress = 0;
    g.dir = 'left';
    g.mode = (i === 0) ? 'scatter' : 'house';  // blinky já começa fora
    g.speed = def.speed;
    g.color = def.color;
    g.eaten = false;
    g.houseTimer = (i === 0) ? 0 : (i + 1) * 2 * 60;
  });
  frightenedTimer = 0;
  initModeSchedule();
  state = 'playing';
  msgEl.textContent = 'Use as setas ou WASD para mover. Espaço pausa.';
}

// ------------------------------------------------------------------
// DESENHO DO JOGO
// ------------------------------------------------------------------

// Desenha todo o quadro (labirinto + personagens + overlay)
function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  // Percorre o mapa desenhando cada tipo de célula
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const c = MAP[y][x];
      if (c === WALL) {
        ctx.fillStyle = '#2121de';
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      } else if (c === DOT) {
        ctx.fillStyle = '#ffb8ae';
        ctx.beginPath();
        ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (c === PELLET) {
        const size = 6 + Math.sin(blinkTimer / 8) * 2;   // pulsa
        ctx.fillStyle = '#ffb8ae';
        ctx.beginPath();
        ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, size, 0, Math.PI * 2);
        ctx.fill();
      } else if (c === DOOR) {
        ctx.fillStyle = '#ffb8ff';
        ctx.fillRect(x * TILE, y * TILE, TILE, 4);
      }
    }
  }

  // Setas indicativas do túnel
  if (isTunnel(1, 14)) {
    ctx.fillStyle = '#ff0';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('<<', TILE * 1.5, 14 * TILE + 14);
    ctx.fillText('>>', TILE * 26.5, 14 * TILE + 14);
  }

  drawPacman();
  drawGhosts();

  // Sobreposição de pausa
  if (pause) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff0';
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSA', W / 2, H / 2);
  }

  // Barra do tempo do modo assustado (na parte de baixo)
  if (frightenedTimer > 0) {
    const frac = frightenedTimer / (6 * 60);
    ctx.fillStyle = '#00f';
    ctx.fillRect(W / 2 - 60, H - 10, 120, 5);
    ctx.fillStyle = frightenedTimer < 120 ? (frightFlash++ % 20 < 10 ? '#fff' : '#00f') : '#f0f';
    ctx.fillRect(W / 2 - 60, H - 10, 120 * frac, 5);
  }
}

// Desenha o Pac-Man (um círculo com boca em formato de fatia)
function drawPacman() {
  const cx = pacman.x * TILE + TILE / 2;
  const cy = pacman.y * TILE + TILE / 2;
  let angle = 0;
  switch (pacman.dir) {
    case 'right': angle = 0; break;
    case 'down': angle = Math.PI / 2; break;
    case 'left': angle = Math.PI; break;
    case 'up': angle = -Math.PI / 2; break;
  }
  const open = pacman.mouthOpen ? Math.abs(Math.sin(blinkTimer / 5)) * 0.9 + 0.05 : 0.1;
  ctx.fillStyle = '#ff0';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, TILE / 2 - 1, angle + open, angle - open);
  ctx.closePath();
  ctx.fill();
}

// Desenha todos os fantasmas (corpo arredondado com saia ondulada)
function drawGhosts() {
  for (const g of ghosts) {
    const cx = g.x * TILE + TILE / 2;
    const bottom = g.y * TILE + TILE;
    let color = g.color;
    if (g.mode === 'frightened') {
      const flash = frightenedTimer < 120 && (frightFlash % 20 < 10); // pisca no final
      color = flash ? '#fff' : '#2121de';
    }
    ctx.fillStyle = color;
    // Corpo (semicírculo superior)
    ctx.beginPath();
    ctx.arc(cx, bottom - TILE / 2, TILE / 2 - 1, Math.PI, 0);
    ctx.lineTo(cx + TILE / 2 - 1, bottom);
    // Saia ondulada na parte de baixo
    const steps = 4;
    const skirtW = (TILE / 2 - 1) * 2;
    for (let i = 0; i < steps; i++) {
      const x0 = cx + TILE / 2 - 1 - (skirtW / steps) * (i + 0.5);
      const wave = Math.sin(blinkTimer / 6 + i) * 2;
      ctx.lineTo(x0, bottom - Math.max(0, wave));
    }
    ctx.closePath();
    ctx.fill();

    // Olhos (dependem do modo do fantasma)
    if (g.mode === 'frightened') {
      // Assustado: olhos pequenos e azulados
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 3, bottom - TILE / 2 - 2, 4, 0, Math.PI * 2);
      ctx.arc(cx + 3, bottom - TILE / 2 - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2121de';
      ctx.beginPath();
      ctx.arc(cx - 3, bottom - TILE / 2 - 2, 2, 0, Math.PI * 2);
      ctx.arc(cx + 3, bottom - TILE / 2 - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (g.mode === 'eaten') {
      // Comido: só os olhos brancos (ele está voltando para a casa)
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 3, bottom - TILE / 2 - 1, 2, 0, Math.PI * 2);
      ctx.arc(cx + 3, bottom - TILE / 2 - 1, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Normal: olhos brancos com pupilas na direção do movimento
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 3, bottom - TILE / 2 - 2, 3, 0, Math.PI * 2);
      ctx.arc(cx + 3, bottom - TILE / 2 - 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2121de';
      const px = (g.dir === 'left' ? -1 : g.dir === 'right' ? 1 : 0);
      const py = (g.dir === 'up' ? -1 : g.dir === 'down' ? 1 : 0);
      ctx.beginPath();
      ctx.arc(cx - 3 + px, bottom - TILE / 2 - 2 + py, 1.5, 0, Math.PI * 2);
      ctx.arc(cx + 3 + px, bottom - TILE / 2 - 2 + py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Atualiza os números da tela (pontuação e vidas)
function updateHUD() {
  scoreEl.textContent = score;
  livesEl.textContent = 'VIDAS: ' + '●'.repeat(Math.max(0, lives));
}

// ------------------------------------------------------------------
// LOOP PRINCIPAL DO JOGO
// ------------------------------------------------------------------

// Atualiza o estado do jogo a cada quadro
function update() {
  if (state === 'dying') {
    return; // a morte é animada no gameLoop
  }
  if (state !== 'playing' || pause) return;

  // Aplica a direção digitada pelo jogador
  if (pendingDir) {
    pacman.nextDir = pendingDir;
    pendingDir = null;
  }

  tryMovePacman();     // move o Pac-Man
  eatDots();           // coleta pílulas
  updateModes();       // cronograma dispersar/perseguir
  updateGhosts();      // move os fantasmas
  checkCollisions();   // verifica colisões

  // Vitória da fase quando todas as pílulas são coletadas
  if (pelletCount <= 0 && state === 'playing') {
    state = 'win';
    score += 1000;
    updateHUD();
    msgEl.textContent = 'FASE COMPLETA! Pontos bônus +1000. Pressione Enter.';
    level++;
  }
}

// Contador usado apenas na animação de morte
let dyingTimer = 0;

// Função executada a cada frame (60fps, sincronizada com o monitor)
function gameLoop() {
  blinkTimer++;

  // Estado de morte: anima o Pac-Man encolhendo antes de reviver
  if (state === 'dying') {
    dyingTimer++;
    if (dyingTimer >= 60) {
      dyingTimer = 0;
      revive();
    } else {
      draw();
      const cx = pacman.x * TILE + TILE / 2;
      const cy = pacman.y * TILE + TILE / 2;
      const r = Math.max(1, (1 - dyingTimer / 60) * 10); // raio diminui
      ctx.fillStyle = '#ff0';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(gameLoop);
    return;
  }

  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// ------------------------------------------------------------------
// INICIALIZAÇÃO
// ------------------------------------------------------------------

// Conta quantas pílulas existem no mapa (para saber quando a fase acaba)
function countPellets() {
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      if (MAP[y][x] === DOT || MAP[y][x] === PELLET) pelletCount++;
}

// Inicia o jogo
reset();             // cria Pac-Man, fantasmas e reseta pontuação
countPellets();      // conta as pílulas
initModeSchedule();  // inicia o cronograma dispersar/perseguir
gameLoop();          // começa o loop do jogo