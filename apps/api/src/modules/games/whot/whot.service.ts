import { Injectable } from '@nestjs/common';

export type Suit = 'circle' | 'triangle' | 'cross' | 'square' | 'star' | 'whot';

export interface Card {
  suit: Suit;
  value: number;
}

export interface WhotGameState {
  deck: Card[];
  discard_pile: Card[];
  hands: { player1: Card[]; player2: Card[] };
  current_turn: 'player1' | 'player2';
  called_suit?: string;
  pending_action?: 'pick2' | 'pick3' | 'general_market' | 'hold_on';
  last_card: Card;
  status: 'active' | 'finished';
  winner?: 'player1' | 'player2';
}

@Injectable()
export class WhotService {
  private readonly SUIT_VALUES: Record<Suit, number[]> = {
    circle: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    triangle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14],
    cross: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    square: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    star: [1, 2, 3, 4, 5, 6, 7, 8],
    whot: [20, 20, 20],
  };

  createDeck(): Card[] {
    const deck: Card[] = [];
    for (const [suit, values] of Object.entries(this.SUIT_VALUES)) {
      for (const value of values) {
        deck.push({ suit: suit as Suit, value });
      }
    }
    return deck;
  }

  shuffleDeck(deck: Card[]): Card[] {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  createGame(): WhotGameState {
    const deck = this.shuffleDeck(this.createDeck());
    const player1Hand = deck.splice(0, 5);
    const player2Hand = deck.splice(0, 5);
    const firstCard = deck.splice(0, 1)[0];

    return {
      deck,
      discard_pile: [firstCard],
      hands: {
        player1: player1Hand,
        player2: player2Hand,
      },
      current_turn: 'player1',
      last_card: firstCard,
      status: 'active',
    };
  }

  isValidPlay(state: WhotGameState, card: Card, player: 'player1' | 'player2'): boolean {
    const topCard = state.discard_pile[state.discard_pile.length - 1];
    
    // If called_suit is active, must match called_suit
    if (state.called_suit && card.suit !== state.called_suit && card.suit !== 'whot') {
      return false;
    }

    // Whot card is always valid
    if (card.suit === 'whot') {
      return true;
    }

    // Match suit
    if (card.suit === topCard.suit) {
      return true;
    }

    // Match value
    if (card.value === topCard.value) {
      return true;
    }

    return false;
  }

  playCard(
    state: WhotGameState,
    player: 'player1' | 'player2',
    card: Card,
    called_suit?: string,
  ): WhotGameState {
    const newState = JSON.parse(JSON.stringify(state)) as WhotGameState;
    const playerHand = newState.hands[player];
    
    // Remove card from hand
    const cardIndex = playerHand.findIndex(
      (c) => c.suit === card.suit && c.value === card.value,
    );
    if (cardIndex === -1) {
      throw new Error('Card not in hand');
    }
    playerHand.splice(cardIndex, 1);

    // Add to discard pile
    newState.discard_pile.push(card);
    newState.last_card = card;

    // Handle called_suit for Whot
    if (card.suit === 'whot' && called_suit) {
      newState.called_suit = called_suit;
    } else if (card.suit !== 'whot') {
      newState.called_suit = undefined;
    }

    // Handle special card effects
    if (card.value === 1) {
      // Hold On - next player skips turn
      newState.pending_action = 'hold_on';
      newState.current_turn = player; // Same player goes again
    } else if (card.value === 2) {
      // Pick Two - next player draws 2
      newState.pending_action = 'pick2';
      newState.current_turn = player === 'player1' ? 'player2' : 'player1';
    } else if (card.value === 5) {
      // Pick Three - next player draws 3
      newState.pending_action = 'pick3';
      newState.current_turn = player === 'player1' ? 'player2' : 'player1';
    } else if (card.value === 14) {
      // General Market - both players draw 1
      newState.pending_action = 'general_market';
      newState.current_turn = player === 'player1' ? 'player2' : 'player1';
    } else {
      // Normal card - next player's turn
      newState.current_turn = player === 'player1' ? 'player2' : 'player1';
      newState.pending_action = undefined;
    }

    // Check win condition
    if (playerHand.length === 0) {
      newState.status = 'finished';
      newState.winner = player;
    }

    return newState;
  }

  drawCard(state: WhotGameState, player: 'player1' | 'player2', count: number = 1): WhotGameState {
    const newState = JSON.parse(JSON.stringify(state)) as WhotGameState;
    const playerHand = newState.hands[player];

    for (let i = 0; i < count; i++) {
      if (newState.deck.length === 0) {
        // Reshuffle discard pile into deck
        if (newState.discard_pile.length > 1) {
          const topCard = newState.discard_pile.pop()!;
          newState.deck = this.shuffleDeck(newState.discard_pile);
          newState.discard_pile = [topCard];
        } else {
          break; // No cards left
        }
      }

      if (newState.deck.length > 0) {
        playerHand.push(newState.deck.pop()!);
      }
    }

    // Clear pending action after drawing
    if (newState.pending_action) {
      newState.pending_action = undefined;
      newState.current_turn = player === 'player1' ? 'player2' : 'player1';
    }

    return newState;
  }

  getValidMoves(state: WhotGameState, player: 'player1' | 'player2'): Card[] {
    const playerHand = state.hands[player];
    return playerHand.filter((card) => this.isValidPlay(state, card, player));
  }
}
