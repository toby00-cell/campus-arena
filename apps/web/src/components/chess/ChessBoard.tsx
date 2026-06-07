'use client';

import { useState } from 'react';
import { Chess } from 'chess.js';

interface ChessBoardProps {
  fen: string;
  orientation: 'white' | 'black';
  onMove: (from: string, to: string, promotion?: string) => void;
  lastMove?: { from: string; to: string };
  isCheck: boolean;
  isMyTurn: boolean;
}

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
};

export default function ChessBoard({
  fen,
  orientation,
  onMove,
  lastMove,
  isCheck,
  isMyTurn,
}: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);

  const chess = new Chess(fen);
  const board = chess.board();

  const handleSquareClick = (square: string) => {
    if (!isMyTurn) return;

    if (selectedSquare) {
      if (validMoves.includes(square)) {
        const piece = chess.get(selectedSquare as any);
        if (piece?.type === 'p' && (square[1] === '8' || square[1] === '1')) {
          onMove(selectedSquare, square, 'q');
        } else {
          onMove(selectedSquare, square);
        }
        setSelectedSquare(null);
        setValidMoves([]);
      } else {
        const piece = chess.get(square as any);
        if (piece && piece.color === (orientation === 'white' ? 'w' : 'b')) {
          setSelectedSquare(square);
          const moves = chess.moves({ square: square as any, verbose: true });
          setValidMoves(moves.map((m: any) => m.to));
        } else {
          setSelectedSquare(null);
          setValidMoves([]);
        }
      }
    } else {
      const piece = chess.get(square as any);
      if (piece && piece.color === (orientation === 'white' ? 'w' : 'b')) {
        setSelectedSquare(square);
        const moves = chess.moves({ square: square as any, verbose: true });
        setValidMoves(moves.map((m: any) => m.to));
      }
    }
  };

  const getSquareColor = (row: number, col: number): string => {
    const isLight = (row + col) % 2 === 0;
    return isLight ? 'bg-[#f1f4ef]' : 'bg-[#0a5c3a]';
  };

  const getSquareHighlight = (square: string): string => {
    let classes = '';
    if (selectedSquare === square) {
      classes += ' ring-4 ring-[#feae2c] ring-inset';
    }
    if (lastMove && (lastMove.from === square || lastMove.to === square)) {
      classes += ' bg-[#feae2c]/30';
    }
    if (validMoves.includes(square)) {
      classes += ' relative';
    }
    return classes;
  };

  const getPieceAt = (row: number, col: number): string | null => {
    const piece = board[row][col];
    if (!piece) return null;
    return PIECE_SYMBOLS[piece.color][piece.type];
  };

  const getSquareName = (row: number, col: number): string => {
    const files = 'abcdefgh';
    const ranks = '87654321';
    return files[col] + ranks[row];
  };

  const isKingInCheck = (row: number, col: number): boolean => {
    const piece = board[row][col];
    return isCheck && piece?.type === 'k' && piece.color === chess.turn();
  };

  const renderBoard = () => {
    const rows = orientation === 'white' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    const cols = orientation === 'white' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

    return rows.map((row) =>
      cols.map((col) => {
        const square = getSquareName(row, col);
        const piece = getPieceAt(row, col);
        const squareColor = getSquareColor(row, col);
        const highlight = getSquareHighlight(square);
        const kingCheck = isKingInCheck(row, col);

        return (
          <div
            key={square}
            onClick={() => handleSquareClick(square)}
            className={`aspect-square flex items-center justify-center cursor-pointer hover:opacity-80 transition-all ${squareColor} ${highlight} ${kingCheck ? 'bg-[#ba1a1a]!' : ''}`}
          >
            {piece && <span className="text-3xl md:text-4xl">{piece}</span>}
            {validMoves.includes(square) && !piece && (
              <div className="absolute w-3 h-3 bg-[#004328] rounded-full opacity-60"></div>
            )}
            {validMoves.includes(square) && piece && (
              <div className="absolute inset-0 border-4 border-[#004328] opacity-40 rounded"></div>
            )}
          </div>
        );
      })
    );
  };

  return (
    <div className="border-4 border-[#191d19] rounded-lg overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="grid grid-cols-8 aspect-square">{renderBoard()}</div>
    </div>
  );
}
