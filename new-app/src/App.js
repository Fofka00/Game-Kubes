import React, { useState, useEffect } from 'react';
import Board from './Board';
import { checkSquare2x2 } from './squares-backend/engine';


function isDraw(board) {
  return board.flat().every(cell => cell !== null);
}

function getRandomMove(board) {
  const free = [];
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board.length; x++) {
      if (!board[y][x]) free.push([x, y]);
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

function parseGameCommand(cmd) {
  const match = cmd.match(/^GAME\s+(\d+)\s*,\s*(user|comp)\s+(W|B)\s*,\s*(user|comp)\s+(W|B)$/i);
  if (!match) return null;
  const size = parseInt(match[1]);
  const u1 = { type: match[2].toLowerCase(), color: match[3].toUpperCase() };
  const u2 = { type: match[4].toLowerCase(), color: match[5].toUpperCase() };
  if (u1.color === u2.color) return null;
  return { size, players: [u1, u2] };
}

function App() {
  const [board, setBoard] = useState([]);
  const [players, setPlayers] = useState([
    { type: 'user', color: 'W' },
    { type: 'user', color: 'B' }
  ]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('Введите команду: GAME N, user W, comp B');
  const [boardSize, setBoardSize] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [status, setStatus] = useState('playing');
  const [winner, setWinner] = useState(null);

  const currentPlayer = players[currentPlayerIdx];


  useEffect(() => {
    if (
      board.length > 0 &&
      players.length === 2 &&
      status === 'playing' &&
      players[currentPlayerIdx].type === 'comp'
    ) {
     const timer = setTimeout(() => {
      fetch('http://localhost:3000/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          board,
          currentPlayer: players[currentPlayerIdx],
          players
        })
      })
        .then(res => res.json())
        .then(data => {
          if (data.move) {
            const newBoard = board.map(row => row.slice());
            newBoard[data.move.y][data.move.x] = players[currentPlayerIdx].color;
            setBoard(newBoard);
            setStatus(data.status);
            setWinner(data.winner);
            setCurrentPlayerIdx((currentPlayerIdx + 1) % 2);
            setMessage(
              `${players[currentPlayerIdx].color === 'W' ? 'Белые' : 'Чёрные'} (компьютер) сходили: (${data.move.x}, ${data.move.y})`
            );
          } else {
            setStatus(data.status);
            setWinner(data.winner);
            if (data.status === 'win') {
              setMessage(`Победа! ${data.winner === 'W' ? 'Белые' : 'Чёрные'} выиграли!`);
            } else if (data.status === 'draw') {
              setMessage('Игра окончена. Ничья!');
            }
          }
        });
    }, 800);

    return () => clearTimeout(timer);
    }
  }, [board, players, currentPlayerIdx, status]);

  function handleMove(x, y) {
    if (gameOver || !board.length) return;
    if (x < 0 || x >= boardSize || y < 0 || y >= boardSize) {
      setMessage('Координаты вне поля');
      return;
    }
    if (board[y][x]) {
      setMessage('Клетка уже занята');
      return;
    }
    const color = currentPlayer.color;
    const newBoard = board.map(row => row.slice());
    newBoard[y][x] = color;

  if (checkSquare2x2(newBoard, color)) {
    setBoard(newBoard);
    setMessage(`Победа! ${color === 'W' ? 'Белые' : 'Чёрные'} выиграли!`);
    setGameOver(true);
    return; 
  }
  

  if (isDraw(newBoard)) {
    setBoard(newBoard);
    setMessage('Игра окончена. Ничья!');
    setGameOver(true);
  } else {
    setBoard(newBoard);
    setCurrentPlayerIdx((currentPlayerIdx + 1) % 2);
    const next = players[(currentPlayerIdx + 1) % 2];
    if (next.type === 'comp') {
      setMessage(`Компьютер (${next.color === 'W' ? 'Белые' : 'Чёрные'}) думает...`);
    } else {
      setMessage(`Ход принят. Теперь ходят ${next.color === 'W' ? 'белые' : 'чёрные'}.`);
    }
  }
}

  function handleCommand() {
    const trimmed = input.trim();
    const parsed = parseGameCommand(trimmed);
    if (parsed) {
      if (parsed.size < 3) {
        setMessage('Размер поля должен быть больше 2');
      } else {
        setBoard(Array(parsed.size).fill(null).map(() => Array(parsed.size).fill(null)));
        setBoardSize(parsed.size);
        setPlayers(parsed.players);
        setCurrentPlayerIdx(parsed.players[0].color === 'W' ? 0 : 1); 
        setGameOver(false);
        setStatus('playing');      
        setWinner(null);           
        setMessage(`Новая игра ${parsed.size}x${parsed.size}. Ходят ${parsed.players[0].color === 'W' ? 'белые' : 'чёрные'}.`);
      }
    } else if (/^MOVE\s+\d+\s*,\s*\d+$/i.test(trimmed)) {
      if (!board.length) {
        setMessage('Сначала начните игру командой GAME');
      } else if (gameOver) {
        setMessage('Игра окончена. Начните новую игру командой GAME.');
      } else if (currentPlayer.type !== 'user') {
        setMessage('Сейчас ход компьютера!');
      } else {
        const match = trimmed.match(/^MOVE\s+(\d+)\s*,\s*(\d+)$/i);
        const x = parseInt(match[1]);
        const y = parseInt(match[2]);
        handleMove(x, y);
      }
    } else if (trimmed.toUpperCase() === 'HELP') {
      setMessage(
        'Доступные команды:\n' +
        'GAME N, user W, comp B — новая игра (N > 2)\n' +
        'MOVE X, Y — сделать ход\n' +
        'HELP — справка\n' +
        'EXIT — выход'
      );
    } else if (trimmed.toUpperCase() === 'EXIT') {
      setMessage('Спасибо за игру!');
      setTimeout(() => window.close(), 1000);
    } else {
      setMessage('Некорректная команда');
    }
    setInput('');
  }

   return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #b2f5ea 0%, #63b3ed 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Segoe UI, Arial, sans-serif',
      }}
    >
      <h1 style={{
        color: '#234e52',
        letterSpacing: 2,
        marginBottom: 14,
        textShadow: '0 2px 8px #e6fffa'
      }}>
        Игра Квадраты
      </h1>
      <div style={{ marginBottom: 18 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCommand()}
          placeholder="Введите команду (например, GAME 5, user W, comp B)"
          style={{
            padding: '10px 14px',
            fontSize: 17,
            borderRadius: 8,
            border: '1.5px solid #319795',
            marginRight: 10,
            outline: 'none',
            width: 320,
            boxSizing: 'border-box',
            background: '#e6fffa',
            color: '#234e52'
          }}
        />
        <button
          onClick={handleCommand}
          style={{
            padding: '10px 22px',
            fontSize: 17,
            borderRadius: 8,
            border: 'none',
            background: 'linear-gradient(135deg, #319795 0%, #3182ce 100%)',
            color: '#e6fffa',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(49,151,149,0.10)',
            transition: 'background 0.2s'
          }}
        >
          OK
        </button>
      </div>
      <pre
        style={{
          background: 'linear-gradient(135deg, #e0f7fa 0%, #b2ebf2 100%)',
          color: '#234e52',
          padding: 14,
          borderRadius: 10,
          minHeight: 48,
          width: 400,
          textAlign: 'center',
          fontSize: 17,
          marginBottom: 18,
          boxShadow: '0 2px 8px rgba(49,151,149,0.06)'
        }}
      >
        {message}
      </pre>
      {board.length > 0 && (
        <>
          <p style={{
            fontSize: 19,
            fontWeight: 'bold',
            color: '#3182ce',
            marginBottom: 10,
            textShadow: '0 1px 4px #b2f5ea'
          }}>
            Ходит: {currentPlayer.color === 'W' ? 'Белые' : 'Чёрные'} ({currentPlayer.type === 'user' ? 'игрок' : 'компьютер'})
          </p>
          <Board board={board} onCellClick={handleMove} disabled={currentPlayer.type !== 'user' || gameOver} />
        </>
      )}
    </div>
  );
}

export default App;