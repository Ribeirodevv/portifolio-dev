const boardEl = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusEl = document.getElementById('status');
const turnEl = document.getElementById('turn');
const btn1p = document.getElementById('btn1p');
const btn2p = document.getElementById('btn2p');
const btnReset = document.getElementById('btnReset');
const btnNewGame = document.getElementById('btnNewGame');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreTieEl = document.getElementById('scoreTie');

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let board = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let mode = '1p';

const scores = { X: 0, O: 0, tie: 0 };

function init() {
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameOver = false;
  turnEl.textContent = currentPlayer;
  statusEl.innerHTML = `Vez de <span id="turn">${currentPlayer}</span>`;
  cells.forEach((cell) => {
    cell.className = 'cell';
    cell.textContent = '';
  });
  updateScoreLabel();
}

function updateScoreLabel() {
  const label = document.getElementById('scoreOLabel');
  label.textContent = mode === '1p' ? 'Computador O' : 'Jogador O';
}

function updateStatus(message, override = false) {
  if (override) {
    statusEl.innerHTML = message;
  } else {
    statusEl.innerHTML = `Vez de <span id="turn">${message}</span>`;
  }
}

function handleClick(e) {
  const index = Number(e.target.dataset.index);
  if (board[index] !== '' || gameOver) return;
  if (mode === '1p' && currentPlayer === 'O') return;

  makeMove(index, currentPlayer);
}

function makeMove(index, player) {
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), 'filled');

  const result = checkWin(player);
  if (result) {
    finishGame(result, player);
  } else if (board.every((c) => c !== '')) {
    finishGame('tie');
  } else {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus(currentPlayer);
    if (mode === '1p' && currentPlayer === 'O') {
      setTimeout(computerMove, 450);
    }
  }
}

function checkWin(player) {
  for (const line of WINNING_LINES) {
    if (line.every((i) => board[i] === player)) {
      return line;
    }
  }
  return null;
}

function finishGame(result, player) {
  gameOver = true;
  if (result === 'tie') {
    scores.tie++;
    scoreTieEl.textContent = scores.tie;
    updateStatus('Velha! Jogo empatado', true);
  } else {
    scores[player]++;
    document.getElementById(`score${player}`).textContent = scores[player];
    result.forEach((i) => cells[i].classList.add('winning'));
    updateStatus(`<span id="turn">${player}</span> venceu!`, true);
    cells.forEach((cell) => cell.classList.add('disabled'));
  }
}

function emptyCells() {
  return board.map((v, i) => (v === '' ? i : null)).filter((v) => v !== null);
}

function minimax(newBoard, isMaximizing, alpha, beta) {
  const winner = getWinner(newBoard);
  if (winner === 'O') return 10;
  if (winner === 'X') return -10;
  if (!newBoard.includes('')) return 0;

  const empties = newBoard.map((v, i) => (v === '' ? i : null)).filter((v) => v !== null);

  if (isMaximizing) {
    let best = -Infinity;
    for (const i of empties) {
      newBoard[i] = 'O';
      best = Math.max(best, minimax(newBoard, false, alpha, beta));
      newBoard[i] = '';
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of empties) {
      newBoard[i] = 'X';
      best = Math.min(best, minimax(newBoard, true, alpha, beta));
      newBoard[i] = '';
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function getWinner(b) {
  for (const line of WINNING_LINES) {
    if (line.every((i) => b[i] === 'O')) return 'O';
    if (line.every((i) => b[i] === 'X')) return 'X';
  }
  return null;
}

function computerMove() {
  if (gameOver) return;
  const empties = emptyCells();

  let bestIndex;
  if (empties.length === 9) {
    bestIndex = 0;
  } else {
    let bestScore = -Infinity;
    const temp = [...board];
    for (const i of empties) {
      temp[i] = 'O';
      const score = minimax(temp, false, -Infinity, Infinity);
      temp[i] = '';
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }
  }

  makeMove(bestIndex, 'O');
}

function setMode(m, btn) {
  mode = m;
  btn1p.classList.toggle('active', m === '1p');
  btn2p.classList.toggle('active', m === '2p');
  updateScoreLabel();
  init();
}

cells.forEach((cell) => cell.addEventListener('click', handleClick));
btn1p.addEventListener('click', () => setMode('1p', btn1p));
btn2p.addEventListener('click', () => setMode('2p', btn2p));
btnNewGame.addEventListener('click', init);
btnReset.addEventListener('click', () => {
  scores.X = 0;
  scores.O = 0;
  scores.tie = 0;
  scoreXEl.textContent = 0;
  scoreOEl.textContent = 0;
  scoreTieEl.textContent = 0;
  init();
});

init();