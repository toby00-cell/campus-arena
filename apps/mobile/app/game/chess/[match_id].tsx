import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../../src/store/auth.store';

export default function ChessGameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const matchId = params.match_id as string;
  const user = useAuthStore((state: any) => state.user);

  const [fen, setFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [player1Time, setPlayer1Time] = useState(600);
  const [player2Time, setPlayer2Time] = useState(600);
  const [isMyTurn, setIsMyTurn] = useState(true);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMyTurn) {
      interval = setInterval(() => {
        setPlayer1Time((prev) => Math.max(0, prev - 1));
      }, 1000);
    } else {
      interval = setInterval(() => {
        setPlayer2Time((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isMyTurn]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSquarePress = (square: string) => {
    if (selectedSquare) {
      // Move piece (simplified)
      setSelectedSquare(null);
    } else {
      setSelectedSquare(square);
    }
  };

  const renderBoard = () => {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const pieces: Record<string, string> = {
      r: '♜', n: '♞', b: '♝', q: '♛', k: '♚', p: '♟',
      R: '♖', N: '♘', B: '♗', Q: '♕', K: '♙', P: '♙',
    };

    const board = [];
    for (let rank of ranks) {
      const row = [];
      for (let file of files) {
        const square = file + rank;
        const isLight = (files.indexOf(file) + ranks.indexOf(rank)) % 2 === 0;
        const isSelected = selectedSquare === square;
        
        row.push(
          <TouchableOpacity
            key={square}
            style={[
              styles.square,
              isLight ? styles.lightSquare : styles.darkSquare,
              isSelected && styles.selectedSquare,
            ]}
            onPress={() => handleSquarePress(square)}
          >
            <Text style={styles.piece}>♟</Text>
          </TouchableOpacity>
        );
      }
      board.push(
        <View key={rank} style={styles.row}>
          {row}
        </View>
      );
    }
    return board;
  };

  return (
    <View style={styles.container}>
      {/* Opponent Info */}
      <View style={styles.playerInfo}>
        <View style={styles.playerDetails}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>O</Text>
          </View>
          <View style={styles.playerText}>
            <Text style={styles.playerName}>Opponent</Text>
            <Text style={styles.playerRating}>1450</Text>
          </View>
        </View>
        <View style={styles.clock}>
          <Text style={styles.clockText}>{formatTime(player2Time)}</Text>
        </View>
      </View>

      {/* Chess Board */}
      <View style={styles.boardContainer}>
        <View style={styles.board}>{renderBoard()}</View>
      </View>

      {/* Player Info */}
      <View style={styles.playerInfo}>
        <View style={styles.playerDetails}>
          <View style={[styles.avatar, styles.myAvatar]}>
            <Text style={styles.avatarText}>{user?.username?.[0] || 'Y'}</Text>
          </View>
          <View style={styles.playerText}>
            <Text style={styles.playerName}>{user?.username || 'You'}</Text>
            <Text style={styles.playerRating}>{user?.rating || 1200}</Text>
          </View>
        </View>
        <View style={[styles.clock, styles.myClock]}>
          <Text style={[styles.clockText, styles.myClockText]}>{formatTime(player1Time)}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>RESIGN</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>DRAW</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7faf5',
    padding: 16,
  },
  playerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ecefe9',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  playerDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    justifyContent: 'center',
    alignItems: 'center',
  },
  myAvatar: {
    backgroundColor: '#0a5c3a',
    borderColor: '#F5A623',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191d19',
  },
  playerText: {
    gap: 2,
  },
  playerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191d19',
  },
  playerRating: {
    fontSize: 12,
    color: '#404942',
  },
  clock: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  myClock: {
    backgroundColor: '#0a5c3a',
    borderColor: '#0a5c3a',
  },
  clockText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191d19',
  },
  myClockText: {
    color: '#ffffff',
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  board: {
    borderWidth: 4,
    borderColor: '#191d19',
    borderRadius: 4,
  },
  row: {
    flexDirection: 'row',
  },
  square: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightSquare: {
    backgroundColor: '#F0D9B5',
  },
  darkSquare: {
    backgroundColor: '#B58863',
  },
  selectedSquare: {
    backgroundColor: '#004328',
  },
  piece: {
    fontSize: 28,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ba1a1a',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#191d19',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
