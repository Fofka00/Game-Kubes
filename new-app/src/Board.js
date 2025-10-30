import React from 'react';

function Board({ board, onCellClick, disabled }) {
  return (
    <div style={{ display: 'inline-block', margin: 'auto' }}>
      {board.map((row, y) => (
        <div key={y} style={{ display: 'flex' }}>
          {row.map((cell, x) => (
            <button
              key={x}
              onClick={() => onCellClick(x, y)}
              disabled={disabled || cell !== null}
              style={{
                width: 40,
                height: 40,
                margin: 2,
                fontSize: 24,
                background: cell === 'W' ? '#fff' : cell === 'B' ? '#222' : '#eee',
                color: cell === 'B' ? '#fff' : '#222',
                border: '1px solid #888',
                cursor: disabled || cell !== null ? 'not-allowed' : 'pointer',
              }}
            >
              {cell ? cell : ''}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export default Board;