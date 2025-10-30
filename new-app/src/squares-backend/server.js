const express = require('express');
const bodyParser = require('body-parser');
const { getNextMove, getGameStatus } = require('./engine');

const app = express();
const cors = require('cors');
app.use(cors());
app.use(bodyParser.json());

app.post('/move', (req, res) => {
  const { board, currentPlayer, players } = req.body;
  const statusInfo = getGameStatus(board, players);
  let move = null;
  if (statusInfo.status === 'playing') {
    move = getNextMove(board, currentPlayer.color);
  }
  res.json({
    move,
    status: statusInfo.status,
    winner: statusInfo.winner || null
  });
});

app.listen(3000, () => console.log('API started on port 3000'));