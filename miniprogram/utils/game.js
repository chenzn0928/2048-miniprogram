// utils/game.js —— 2048 核心逻辑

/**
 * 初始化 4×4 棋盘，返回全 0 的二维数组
 */
function initBoard() {
  const board = Array.from({ length: 4 }, () => Array(4).fill(0));
  addRandomTile(board);
  addRandomTile(board);
  return board;
}

/**
 * 在随机空格处添加 2 或 4
 */
function addRandomTile(board) {
  const empty = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
}

/**
 * 向左合并一行，返回 { row, score }
 */
function mergeLeft(row) {
  const filtered = row.filter(v => v !== 0);
  let score = 0;
  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered.splice(i + 1, 1);
    }
  }
  while (filtered.length < 4) filtered.push(0);
  return { row: filtered, score };
}

/**
 * 对整个棋盘执行方向移动
 * direction: 'left' | 'right' | 'up' | 'down'
 * 返回 { board, score, moved }
 */
function move(board, direction) {
  let totalScore = 0;
  let moved = false;

  // 将棋盘转化为"向左合并"视角
  function getRows() {
    let rows = [];
    if (direction === 'left') {
      rows = board.map(r => [...r]);
    } else if (direction === 'right') {
      rows = board.map(r => [...r].reverse());
    } else if (direction === 'up') {
      for (let c = 0; c < 4; c++) {
        rows.push([board[0][c], board[1][c], board[2][c], board[3][c]]);
      }
    } else if (direction === 'down') {
      for (let c = 0; c < 4; c++) {
        rows.push([board[3][c], board[2][c], board[1][c], board[0][c]]);
      }
    }
    return rows;
  }

  function setRows(rows) {
    const newBoard = Array.from({ length: 4 }, () => Array(4).fill(0));
    if (direction === 'left') {
      for (let r = 0; r < 4; r++) newBoard[r] = rows[r];
    } else if (direction === 'right') {
      for (let r = 0; r < 4; r++) newBoard[r] = rows[r].reverse();
    } else if (direction === 'up') {
      for (let c = 0; c < 4; c++) {
        rows[c].forEach((v, r) => { newBoard[r][c] = v; });
      }
    } else if (direction === 'down') {
      for (let c = 0; c < 4; c++) {
        rows[c].forEach((v, i) => { newBoard[3 - i][c] = v; });
      }
    }
    return newBoard;
  }

  const rows = getRows();
  const mergedRows = rows.map(row => {
    const before = JSON.stringify(row);
    const { row: newRow, score } = mergeLeft(row);
    totalScore += score;
    if (JSON.stringify(newRow) !== before) moved = true;
    return newRow;
  });

  const newBoard = setRows(mergedRows);
  if (moved) addRandomTile(newBoard);

  return { board: newBoard, score: totalScore, moved };
}

/**
 * 判断是否还有合法移动（棋盘未满或有相邻相同）
 */
function hasMovesLeft(board) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

/**
 * 判断是否赢了（出现 2048）
 */
function hasWon(board) {
  return board.some(row => row.some(v => v >= 2048));
}

/**
 * 深拷贝棋盘
 */
function cloneBoard(board) {
  return board.map(row => [...row]);
}

module.exports = { initBoard, addRandomTile, move, hasMovesLeft, hasWon, cloneBoard };
