function checkSquare2x2(board, color) {
  const N = board.length;
  for (let y = 0; y < N - 1; y++) {
    for (let x = 0; x < N - 1; x++) {
      if (
        board[y][x] === color &&
        board[y][x + 1] === color &&
        board[y + 1][x] === color &&
        board[y + 1][x + 1] === color
      ) {
        return true;
      }
    }
  }
  return false;
}

function isDraw(board) {
  return board.flat().every(cell => cell !== null);
}

function getNextMove(board, color) {
  const free = [];
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board.length; x++) {
      if (!board[y][x]) free.push({ x, y });
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

function getGameStatus(board, players) {
  for (const p of players) {
    if (checkSquare2x2(board, p.color)) return { status: 'win', winner: p.color };
  }
  if (isDraw(board)) return { status: 'draw' };
  return { status: 'playing' };
}

module.exports = { checkSquare2x2, isDraw, getNextMove, getGameStatus };