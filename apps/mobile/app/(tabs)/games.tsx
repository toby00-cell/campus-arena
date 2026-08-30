import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/auth.store';

export default function GamesScreen() {
  const router = useRouter();
  const user = useAuthStore((state: any) => state.user);

  const games = [
    {
      id: 'chess',
      name: 'Chess',
      icon: '♟',
      color: '#004328',
      online: 1247,
      yourRating: 1450,
    },
    {
      id: 'whot',
      name: 'Whot!',
      icon: '🃏',
      color: '#835500',
      online: 856,
      yourRating: 1320,
    },
    {
      id: 'ludo',
      name: 'Ludo',
      icon: '🎲',
      color: '#ba1a1a',
      online: 2341,
      yourRating: 1180,
    },
    {
      id: 'cod',
      name: 'Call of Duty',
      icon: '🎮',
      color: '#632526',
      online: 4521,
      yourRating: 980,
    },
    {
      id: 'freefire',
      name: 'Free Fire',
      icon: '🔥',
      color: '#feae2c',
      online: 6789,
      yourRating: 850,
    },
  ];

  const handleGamePress = (gameId: string) => {
    router.push(`/game/find-match?game=${gameId}`);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Game Lobby</Text>
        <Text style={styles.headerSubtitle}>Choose your arena</Text>
      </View>

      <View style={styles.gamesGrid}>
        {games.map((game) => (
          <TouchableOpacity
            key={game.id}
            style={[styles.gameCard, { borderColor: game.color }]}
            onPress={() => handleGamePress(game.id)}
          >
            <View style={[styles.iconContainer, { backgroundColor: game.color }]}>
              <Text style={styles.icon}>{game.icon}</Text>
            </View>
            <Text style={styles.gameName}>{game.name}</Text>
            <View style={styles.gameStats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Online</Text>
                <Text style={styles.statValue}>{game.online}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Your Rating</Text>
                <Text style={styles.statValue}>{game.yourRating}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.playButton, { backgroundColor: game.color }]}
              onPress={() => handleGamePress(game.id)}
            >
              <Text style={styles.playButtonText}>PLAY</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7faf5',
  },
  header: {
    padding: 24,
    backgroundColor: '#0a5c3a',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#89d2a7',
    marginTop: 4,
  },
  gamesGrid: {
    padding: 16,
    gap: 16,
  },
  gameCard: {
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  icon: {
    fontSize: 32,
  },
  gameName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#191d19',
    textAlign: 'center',
  },
  gameStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#404942',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#004328',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e0e3de',
  },
  playButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
});
