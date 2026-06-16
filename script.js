const COLS = 10;
const ROWS = 20;
const DROP_INTERVAL = 800;

const LINE_SCORES = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

const PIECE_TYPES = ["I", "O", "T", "S", "Z", "J", "L"];

const TETROMINOES = {
  I: {
    color: "piece-i",
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    color: "piece-o",
    shape: [
      [1, 1, 0, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  T: {
    color: "piece-t",
    shape: [
      [0, 1, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  S: {
    color: "piece-s",
    shape: [
      [0, 1, 1, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  Z: {
    color: "piece-z",
    shape: [
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  J: {
    color: "piece-j",
    shape: [
      [1, 0, 0, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  L: {
    color: "piece-l",
    shape: [
      [0, 0, 1, 0],
      [1, 1, 1, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
};

const boardElement = document.getElementById("game-board");
const scoreElement = document.getElementById("score");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const gameOverOverlay = document.getElementById("game-over-overlay");

let score = 0;
let board = createEmptyBoard();
let currentPiece = null;
let dropTimer = null;
let isGameOver = false;

function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

/**
 * 새 테트로미노 블록을 생성합니다.
 * @param {string} [type] - 블록 종류 (I, O, T, S, Z, J, L). 생략 시 무작위.
 */
function createPiece(type) {
  const pieceType = type || PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
  const { shape, color } = TETROMINOES[pieceType];

  return {
    type: pieceType,
    shape: shape.map((row) => [...row]),
    color,
    row: 0,
    col: 3,
  };
}

/**
 * 블록이 (dx, dy)만큼 이동 가능한지 검사합니다.
 * @param {object} piece
 * @param {number} dx
 * @param {number} dy
 * @param {Array<Array<string|null>>} matrix - 고정된 블록이 담긴 보드
 */
function canMove(piece, dx, dy, matrix) {
  for (let rowOffset = 0; rowOffset < piece.shape.length; rowOffset++) {
    for (let colOffset = 0; colOffset < piece.shape[rowOffset].length; colOffset++) {
      if (!piece.shape[rowOffset][colOffset]) {
        continue;
      }

      const newRow = piece.row + rowOffset + dy;
      const newCol = piece.col + colOffset + dx;

      if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS) {
        return false;
      }

      if (matrix[newRow][newCol]) {
        return false;
      }
    }
  }

  return true;
}

/**
 * 현재 블록을 보드에 고정합니다.
 * @param {object} piece
 * @param {Array<Array<string|null>>} matrix
 */
function lockPiece(piece, matrix) {
  piece.shape.forEach((row, rowOffset) => {
    row.forEach((cell, colOffset) => {
      if (!cell) {
        return;
      }

      const boardRow = piece.row + rowOffset;
      const boardCol = piece.col + colOffset;

      if (
        boardRow >= 0 &&
        boardRow < ROWS &&
        boardCol >= 0 &&
        boardCol < COLS
      ) {
        matrix[boardRow][boardCol] = piece.color;
      }
    });
  });
}

/**
 * 현재 블록을 화면용 보드 데이터에 그립니다.
 * @param {Array<Array<string|null>>} displayBoard
 * @param {object} piece
 */
function drawPiece(displayBoard, piece) {
  piece.shape.forEach((row, rowOffset) => {
    row.forEach((cell, colOffset) => {
      if (!cell) {
        return;
      }

      const boardRow = piece.row + rowOffset;
      const boardCol = piece.col + colOffset;

      if (
        boardRow >= 0 &&
        boardRow < ROWS &&
        boardCol >= 0 &&
        boardCol < COLS
      ) {
        displayBoard[boardRow][boardCol] = piece.color;
      }
    });
  });
}

/**
 * 보드와 현재 블록을 CSS grid 셀에 반영합니다.
 */
function renderBoard() {
  const displayBoard = board.map((row) => [...row]);

  if (currentPiece) {
    drawPiece(displayBoard, currentPiece);
  }

  const cells = boardElement.children;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = cells[row * COLS + col];
      const pieceClass = displayBoard[row][col];

      cell.className = pieceClass ? `cell ${pieceClass}` : "cell";
    }
  }
}

function initBoardElement() {
  boardElement.innerHTML = "";

  for (let i = 0; i < ROWS * COLS; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    boardElement.appendChild(cell);
  }
}

function updateScoreDisplay() {
  scoreElement.textContent = score;
}

/**
 * 가득 찬 줄을 삭제하고 위 줄을 내립니다.
 * @param {Array<Array<string|null>>} matrix
 * @returns {number} 삭제된 줄 수
 */
function clearLines(matrix) {
  let linesCleared = 0;

  for (let row = ROWS - 1; row >= 0; row--) {
    if (!matrix[row].every((cell) => cell !== null)) {
      continue;
    }

    matrix.splice(row, 1);
    matrix.unshift(Array(COLS).fill(null));
    linesCleared += 1;
    row += 1;
  }

  return linesCleared;
}

function addScore(linesCleared) {
  score += LINE_SCORES[linesCleared] || linesCleared * 100;
  updateScoreDisplay();
}

function showGameOver() {
  gameOverOverlay.classList.add("is-visible");
}

function hideGameOver() {
  gameOverOverlay.classList.remove("is-visible");
}

function triggerGameOver() {
  isGameOver = true;
  currentPiece = null;
  stopDropLoop();
  showGameOver();
  renderBoard();
}

/**
 * 새 블록을 생성합니다. 스폰 불가 시 게임 오버입니다.
 * @returns {boolean} 스폰 성공 여부
 */
function spawnPiece() {
  currentPiece = createPiece();

  if (!canMove(currentPiece, 0, 0, board)) {
    triggerGameOver();
    return false;
  }

  return true;
}

/**
 * 현재 블록을 고정하고, 줄 삭제·점수 반영 후 다음 블록을 생성합니다.
 */
function lockCurrentPieceAndSpawn() {
  lockPiece(currentPiece, board);

  const linesCleared = clearLines(board);
  if (linesCleared > 0) {
    addScore(linesCleared);
  }

  spawnPiece();
}

/**
 * 자동 낙하 1틱: 아래로 이동하거나 충돌 시 고정 후 새 블록 생성.
 */
function tick() {
  if (isGameOver) {
    return;
  }

  dropOneRow();
}

/**
 * 블록을 한 칸 아래로 내립니다. 더 이상 내려갈 수 없으면 고정합니다.
 */
function dropOneRow() {
  if (!currentPiece || isGameOver) {
    return;
  }

  if (canMove(currentPiece, 0, 1, board)) {
    currentPiece.row += 1;
  } else {
    lockCurrentPieceAndSpawn();
  }

  renderBoard();
}

/**
 * 충돌 판정을 통과할 때만 블록을 이동합니다.
 */
function tryMovePiece(dx, dy) {
  if (!currentPiece || isGameOver) {
    return false;
  }

  if (!canMove(currentPiece, dx, dy, board)) {
    return false;
  }

  currentPiece.col += dx;
  currentPiece.row += dy;
  renderBoard();
  return true;
}

/**
 * 시계 방향으로 블록을 회전합니다. 충돌 시 회전을 취소합니다.
 */
function rotateMatrix(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      rotated[col][rows - 1 - row] = matrix[row][col];
    }
  }

  return rotated;
}

function rotateCurrentPiece() {
  if (!currentPiece || isGameOver) {
    return false;
  }

  const previousShape = currentPiece.shape.map((row) => [...row]);
  currentPiece.shape = rotateMatrix(currentPiece.shape);

  if (!canMove(currentPiece, 0, 0, board)) {
    currentPiece.shape = previousShape;
    return false;
  }

  renderBoard();
  return true;
}

/**
 * 블록을 바닥이나 고정 블록까지 즉시 내린 뒤 고정합니다.
 */
function hardDrop() {
  if (!currentPiece || isGameOver) {
    return;
  }

  while (canMove(currentPiece, 0, 1, board)) {
    currentPiece.row += 1;
  }

  lockCurrentPieceAndSpawn();
  renderBoard();
}

function handleKeyDown(event) {
  if (!currentPiece || isGameOver) {
    return;
  }

  switch (event.code) {
    case "ArrowLeft":
      event.preventDefault();
      tryMovePiece(-1, 0);
      break;
    case "ArrowRight":
      event.preventDefault();
      tryMovePiece(1, 0);
      break;
    case "ArrowDown":
      event.preventDefault();
      dropOneRow();
      break;
    case "ArrowUp":
      event.preventDefault();
      rotateCurrentPiece();
      break;
    case "Space":
      event.preventDefault();
      hardDrop();
      break;
    default:
      break;
  }
}

function initKeyboardControls() {
  document.addEventListener("keydown", handleKeyDown);
}

function startDropLoop() {
  stopDropLoop();
  dropTimer = setInterval(tick, DROP_INTERVAL);
}

function stopDropLoop() {
  if (dropTimer) {
    clearInterval(dropTimer);
    dropTimer = null;
  }
}

function resetGame() {
  stopDropLoop();
  isGameOver = false;
  score = 0;
  board = createEmptyBoard();
  currentPiece = null;
  hideGameOver();
  updateScoreDisplay();
  spawnPiece();
  renderBoard();
  startDropLoop();
}

startBtn.addEventListener("click", resetGame);
restartBtn.addEventListener("click", resetGame);

initBoardElement();
initKeyboardControls();
resetGame();
