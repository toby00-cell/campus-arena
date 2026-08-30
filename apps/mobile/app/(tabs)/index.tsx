import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../src/store/auth.store';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const user = useAuthStore((state: any) => state.user);
  const router = useRouter();

  const quickPlayGames = [
    { id: 'chess', name: 'Chess', icon: '♟', color: '#004328' },
    { id: 'whot', name: 'Whot!', icon: '🃏', color: '#835500' },
    { id: 'ludo', name: 'Ludo', icon: '🎲', color: '#ba1a1a' },
    { id: 'cod', name: 'CoD', icon: '🎮', color: '#632526' },
    { id: 'freefire', name: 'Free Fire', icon: '🔥', color: '#feae2c' },
  ];

  const liveMatches = [
    { id: '1', game: 'Chess', player1: 'Chidi', player2: 'Tunde', time: '14:02' },
    { id: '2', game: 'Whot!', player1: 'Ada', player2: 'Emeka', time: '13:45' },
    { id: '3', game: 'Ludo', player1: 'Funmi', player2: 'Olu', time: '12:30' },
  ];

  const recentResults = [
    { id: '1', game: 'Chess', opponent: 'Tunde', result: 'Win', ratingChange: '+12' },
    { id: '2', game: 'Whot!', opponent: 'Ada', result: 'Loss', ratingChange: '-8' },
    { id: '3', game: 'Ludo', opponent: 'Emeka', result: 'Win', ratingChange: '+5' },
    { id: '4', game: 'Chess', opponent: 'Funmi', result: 'Draw', ratingChange: '+0' },
    { id: '5', game: 'CoD', opponent: 'Olu', result: 'Win', ratingChange: '+15' },
  ];

  const handleGamePress = (gameId: string) => {
    router.push(`/game/find-match?game=${gameId}`);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Welcome Banner */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeText}>Welcome, {user?.username || 'Player'}!</Text>
        <View style={styles.eloContainer}>
          <Text style={styles.eloLabel}>ELO</Text>
          <Text style={styles.eloValue}>{user?.rating || 1200}</Text>
        </View>
      </View>

      {/* Quick Play */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Play</Text>
        <View style={styles.gameGrid}>
          {quickPlayGames.map((game) => (
            <TouchableOpacity
              key={game.id}
              style={[styles.gameCard, { borderColor: game.color }]}
              onPress={() => handleGamePress(game.id)}
            >
              <Text style={styles.gameIcon}>{game.icon}</Text>
              <Text style={styles.gameName}>{game.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* University Rank */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My University Rank</Text>
        <View style={styles.rankCard}>
          <View style={styles.rankInfo}>
            <Text style={styles.rankNumber}>#42</Text>
            <Text style={styles.rankLabel}>in {user?.university_name || 'Your University'}</Text>
          </View>
          <View style={styles.rankTrend}>
            <Text style={styles.rankTrendText}>↑ 5</Text>
          </View>
        </View>
      </View>

      {/* Live Matches */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Live Matches</Text>
        {liveMatches.map((match) => (
          <View key={match.id} style={styles.matchCard}>
            <View style={styles.matchInfo}>
              <Text style={styles.matchGame}>{match.game}</Text>
              <Text style={styles.matchPlayers}>
                {match.player1} vs {match.player2}
              </Text>
            </View>
            <Text style={styles.matchTime}>{match.time}</Text>
          </View>
        ))}
      </View>

      {/* Recent Results */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Results</Text>
        {recentResults.map((result) => (
          <View key={result.id} style={styles.resultCard}>
            <View style={styles.resultInfo}>
              <Text style={styles.resultGame}>{result.game}</Text>
              <Text style={styles.resultOpponent}>vs {result.opponent}</Text>
            </View>
            <View style={styles.resultOutcome}>
              <Text
                style={[
                  styles.resultText,
                  result.result === 'Win' && styles.win,
                  result.result === 'Loss' && styles.loss,
                ]}
              >
                {result.result}
              </Text>
              <Text
                style={[
                  styles.ratingChange,
                  result.ratingChange.startsWith('+') && styles.positive,
                  result.ratingChange.startsWith('-') && styles.negative,
                ]}
              >
                {result.ratingChange}
              </Text>
            </View>
          </View>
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
  welcomeBanner: {
    backgroundColor: '#0a5c3a',
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  eloContainer: {
    backgroundColor: '#feae2c',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  eloLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#291800',
  },
  eloValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#291800',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191d19',
    marginBottom: 12,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gameCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  gameIcon: {
    fontSize: 32,
  },
  gameName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191d19',
  },
  rankCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankInfo: {
    gap: 4,
  },
  rankNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#004328',
  },
  rankLabel: {
    fontSize: 14,
    color: '#404942',
  },
  rankTrend: {
    backgroundColor: '#004328',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rankTrendText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  matchCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  matchInfo: {
    gap: 4,
  },
  matchGame: {
    fontSize: 14,
    fontWeight: '700',
    color: '#004328',
  },
  matchPlayers: {
    fontSize: 12,
    color: '#404942',
  },
  matchTime: {
    fontSize: 12,
    fontWeight: '700',
    color: '#835500',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultInfo: {
    gap: 4,
  },
  resultGame: {
    fontSize: 14,
    fontWeight: '700',
    color: '#004328',
  },
  resultOpponent: {
    fontSize: 12,
    color: '#404942',
  },
  resultOutcome: {
    gap: 4,
    alignItems: 'flex-end',
  },
  resultText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191d19',
  },
  win: {
    color: '#004328',
  },
  loss: {
    color: '#ba1a1a',
  },
  ratingChange: {
    fontSize: 12,
    fontWeight: '700',
    color: '#191d19',
  },
  positive: {
    color: '#004328',
  },
  negative: {
    color: '#ba1a1a',
  },
});
