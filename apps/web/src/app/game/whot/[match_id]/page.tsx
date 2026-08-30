'use client';

import { useQuery } from '@tanstack/react-query';
import { get } from '@/lib/api';
import { useWhotGame } from '@/hooks/useWhotGame';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Card {
  suit: 'circle' | 'triangle' | 'cross' | 'square' | 'star' | 'whot';
  value: number;
}

interface Match {
  id: string;
  player_1_id: string;
  player_2_id: string;
  player_1_name: string;
  player_2_name: string;
  player_1_university: string;
  player_2_university: string;
  game_type: string;
}

interface User {
  id: string;
  username: string;
  university_name: string;
  university_short_name: string;
}

const SUIT_COLORS: Record<string, string> = {
  circle: 'bg-blue-500',
  triangle: 'bg-green-500',
  cross: 'bg-red-500',
  square: 'bg-purple-500',
  star: 'bg-yellow-500',
  whot: 'bg-gradient-to-r from-blue-500 via-green-500 to-red-500',
};

const SUIT_ICONS: Record<string, string> = {
  circle: 'circle',
  triangle: 'change_history',
  cross: 'close',
  square: 'square',
  star: 'star',
  whot: 'ifl',
};

export default function WhotGamePage({ params }: { params: { match_id: string } }) {
  const router = useRouter();

  // Redirect if match_id is 'find'
  useEffect(() => {
    if (params.match_id === 'find') {
      router.push('/game/whot/find');
    }
  }, [params.match_id, router]);

  if (params.match_id === 'find') {
    return null;
  }

  const { data: match } = useQuery<Match>({
    queryKey: ['match', params.match_id],
    queryFn: () => get<Match>(`/api/v1/matches/${params.match_id}`),
  });

  const { data: user } = useQuery<User>({
    queryKey: ['user'],
    queryFn: () => get<User>('/api/v1/users/me'),
  });

  const {
    gameState,
    myHand,
    opponentCardCount,
    isMyTurn,
    playCard,
    drawCard,
    opponentDisconnected,
    disconnectCountdown,
    gameOver,
    result,
  } = useWhotGame({
    matchId: params.match_id,
    userId: user?.id || '',
  });

  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showSuitSelector, setShowSuitSelector] = useState(false);

  if (!match || !user) {
    return (
      <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const isPlayer1 = user.id === match.player_1_id;
  const opponent = isPlayer1 ? match.player_2_name : match.player_1_name;
  const opponentUniversity = isPlayer1 ? match.player_2_university : match.player_1_university;

  const handleCardClick = (card: Card) => {
    if (!isMyTurn) return;
    if (card.suit === 'whot') {
      setSelectedCard(card);
      setShowSuitSelector(true);
    } else {
      playCard(card);
    }
  };

  const handleSuitSelect = (suit: string) => {
    if (selectedCard) {
      playCard(selectedCard, suit);
    }
    setShowSuitSelector(false);
    setSelectedCard(null);
  };

  const handleDrawCard = () => {
    if (!isMyTurn) return;
    drawCard();
  };

  const getValidMoves = () => {
    if (!gameState) return [];
    return myHand.filter((card) => {
      const topCard = gameState.discard_pile[gameState.discard_pile.length - 1];
      if (card.suit === 'whot') return true;
      if (card.suit === topCard.suit) return true;
      if (card.value === topCard.value) return true;
      return false;
    });
  };

  const validMoves = getValidMoves();

  return (
    <div className="min-h-screen bg-[#f7faf5] text-[#191d19] pb-24">
      {/* Player Info Bars */}
      <div className="grid grid-cols-2 gap-4 p-4">
        <div className={`p-3 border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${isMyTurn ? 'bg-[#0a5c3a] text-white' : 'bg-[#ecefe9]'}`}>
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 border-2 border-white rounded-lg bg-white flex items-center justify-center text-2xl font-bold text-[#191d19]">
              {user.university_short_name?.[0] || '?'}
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">{user.username}</p>
              <p className="font-mono text-xs opacity-80">{myHand.length} cards</p>
            </div>
          </div>
        </div>
        <div className="p-3 bg-[#ecefe9] border-4 border-[#191d19] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 border-2 border-[#191d19] rounded-lg bg-white flex items-center justify-center text-2xl font-bold">
              {opponentUniversity?.[0] || '?'}
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">{opponent}</p>
              <p className="font-mono text-xs text-[#404942]">{opponentCardCount} cards</p>
            </div>
          </div>
        </div>
      </div>

      {/* Central Arena */}
      <div className="flex gap-4 px-4 mt-2">
        {/* Draw Pile */}
        <div className="flex flex-col items-center gap-2">
          <div
            onClick={handleDrawCard}
            className="w-24 h-32 bg-[#ecefe9] border-4 border-[#191d19] rounded-xl flex items-center justify-center cursor-pointer hover:-translate-y-2 transition-transform shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="text-center">
              <span className="material-symbols-outlined text-4xl text-[#004328]">shopping_bag</span>
              <p className="text-xs font-bold mt-1">MARKET</p>
            </div>
          </div>
          <button
            onClick={handleDrawCard}
            className="bg-[#feae2c] text-[#291800] font-bold py-2 px-4 border-2 border-[#191d19] rounded shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-sm"
          >
            DRAW
          </button>
        </div>

        {/* Discard Pile */}
        <div className="flex-1 flex flex-col items-center justify-center">
          {gameState?.last_card && (
            <div className="w-32 h-44 bg-white border-4 border-[#191d19] rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col p-4 relative">
              <div className="flex justify-between items-start">
                <span className="text-2xl font-bold text-[#004328]">{gameState.last_card.value}</span>
                <span className="material-symbols-outlined text-3xl text-[#004328]">{SUIT_ICONS[gameState.last_card.suit]}</span>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <span className="material-symbols-outlined text-6xl text-[#004328]">{SUIT_ICONS[gameState.last_card.suit]}</span>
              </div>
              <div className="flex justify-between items-end rotate-180">
                <span className="text-2xl font-bold text-[#004328]">{gameState.last_card.value}</span>
                <span className="material-symbols-outlined text-3xl text-[#004328]">{SUIT_ICONS[gameState.last_card.suit]}</span>
              </div>
            </div>
          )}
          {gameState?.pending_action && (
            <div className="mt-2 bg-[#ba1a1a] text-white px-4 py-2 rounded-full font-bold text-sm border-2 border-[#191d19]">
              {gameState.pending_action.toUpperCase()}!
            </div>
          )}
          {gameState?.called_suit && (
            <div className="mt-2 bg-[#feae2c] text-[#291800] px-4 py-2 rounded-full font-bold text-sm border-2 border-[#191d19]">
              CALLED: {gameState.called_suit.toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* Player Hand */}
      <div className="fixed bottom-0 left-0 w-full bg-[#ecefe9] border-t-4 border-[#191d19] pt-4 pb-24 z-40">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-xs uppercase">YOUR HAND ({myHand.length} CARDS)</span>
            {myHand.length === 1 && (
              <span className="bg-[#ba1a1a] text-white px-3 py-1 rounded font-bold text-xs border-2 border-[#191d19]">
                LAST CARD!
              </span>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-4">
            {myHand.map((card, index) => {
              const isValid = validMoves.some((c) => c.suit === card.suit && c.value === card.value);
              return (
                <div
                  key={index}
                  onClick={() => handleCardClick(card)}
                  className={`min-w-[100px] h-36 bg-white border-2 border-[#191d19] rounded-lg p-2 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-4 ${
                    !isMyTurn ? 'opacity-50 cursor-not-allowed' : ''
                  } ${isValid ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'opacity-60'}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xl font-bold text-[#191d19]">{card.value}</span>
                    <span className="material-symbols-outlined text-xl text-[#191d19]">{SUIT_ICONS[card.suit]}</span>
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-[#191d19]">{SUIT_ICONS[card.suit]}</span>
                  </div>
                  <div className="flex justify-between items-end rotate-180">
                    <span className="text-xl font-bold text-[#191d19]">{card.value}</span>
                    <span className="material-symbols-outlined text-xl text-[#191d19]">{SUIT_ICONS[card.suit]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Suit Selector Modal */}
      {showSuitSelector && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-6 text-center max-w-md mx-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-bold mb-4">CALL A SUIT</h2>
            <div className="grid grid-cols-2 gap-4">
              {Object.keys(SUIT_ICONS).filter((s) => s !== 'whot').map((suit) => (
                <button
                  key={suit}
                  onClick={() => handleSuitSelect(suit)}
                  className={`p-4 border-2 border-[#191d19] rounded-lg hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all ${SUIT_COLORS[suit]} text-white font-bold`}
                >
                  {suit.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Opponent Disconnected Overlay */}
      {opponentDisconnected && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-8 text-center max-w-md mx-4">
            <h2 className="text-2xl font-bold mb-4">Opponent Disconnected</h2>
            <p className="text-lg mb-4">Waiting for reconnection...</p>
            <p className="text-4xl font-mono font-bold text-[#ba1a1a]">{disconnectCountdown}</p>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameOver && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#f7faf5] border-4 border-[#191d19] p-8 text-center max-w-md mx-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-4xl font-bold mb-4 uppercase">
              {result === 'win' ? 'Victory!' : result === 'loss' ? 'Defeat' : 'Draw'}
            </h2>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <button className="bg-[#feae2c] text-[#291800] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
                Rematch
              </button>
              <button className="bg-[#ecefe9] text-[#191d19] font-bold py-3 border-2 border-[#191d19] rounded hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm">
                New Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
