'use client';

interface CapturedPiecesProps {
  capturedByWhite: string[];
  capturedByBlack: string[];
}

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
};

export default function CapturedPieces({ capturedByWhite, capturedByBlack }: CapturedPiecesProps) {
  const calculateMaterial = (pieces: string[]): number => {
    return pieces.reduce((total, piece) => {
      const type = piece.toLowerCase();
      return total + (PIECE_VALUES[type] || 0);
    }, 0);
  };

  const whiteMaterial = calculateMaterial(capturedByWhite);
  const blackMaterial = calculateMaterial(capturedByBlack);
  const advantage = whiteMaterial - blackMaterial;

  const getAdvantageText = (): string | null => {
    if (advantage === 0) return null;
    const sign = advantage > 0 ? '+' : '';
    return `${sign}${advantage}`;
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex gap-1">
        {capturedByWhite.map((piece, index) => (
          <span key={index} className="text-xl">{piece}</span>
        ))}
      </div>
      {getAdvantageText() && (
        <div className="px-2 py-1 bg-[#004328] text-white text-xs font-bold rounded border border-[#191d19]">
          {getAdvantageText()}
        </div>
      )}
      <div className="flex gap-1">
        {capturedByBlack.map((piece, index) => (
          <span key={index} className="text-xl">{piece}</span>
        ))}
      </div>
    </div>
  );
}
