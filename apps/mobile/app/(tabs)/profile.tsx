import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../src/store/auth.store';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  const handleEditProfile = () => {
    router.push('/profile/edit');
  };

  const gameRatings = [
    { game: 'Chess', rating: 1450, rank: 'Gold II' },
    { game: 'Whot!', rating: 1320, rank: 'Silver I' },
    { game: 'Ludo', rating: 1180, rank: 'Silver III' },
    { game: 'CoD', rating: 980, rank: 'Bronze I' },
    { game: 'Free Fire', rating: 850, rank: 'Bronze II' },
  ];

  const matchHistory = [
    { id: '1', game: 'Chess', opponent: 'Tunde', result: 'Win', date: '2 hours ago' },
    { id: '2', game: 'Whot!', opponent: 'Ada', result: 'Loss', date: '5 hours ago' },
    { id: '3', game: 'Ludo', opponent: 'Emeka', result: 'Win', date: '1 day ago' },
    { id: '4', game: 'Chess', opponent: 'Funmi', result: 'Draw', date: '2 days ago' },
    { id: '5', game: 'CoD', opponent: 'Olu', result: 'Win', date: '3 days ago' },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.username?.[0] || 'U'}</Text>
          </View>
          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Text style={styles.editButtonText}>EDIT</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.username}>{user?.username || 'Player'}</Text>
        <Text style={styles.university}>{user?.university_name || 'University'}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>1450</Text>
            <Text style={styles.statLabel}>ELO</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>42</Text>
            <Text style={styles.statLabel}>Rank</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>156</Text>
            <Text style={styles.statLabel}>Matches</Text>
          </View>
        </View>
      </View>

      {/* Game Ratings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Ratings</Text>
        {gameRatings.map((rating) => (
          <View key={rating.game} style={styles.ratingCard}>
            <Text style={styles.gameName}>{rating.game}</Text>
            <View style={styles.ratingInfo}>
              <Text style={styles.ratingValue}>{rating.rating}</Text>
              <Text style={styles.rankBadge}>{rating.rank}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Match History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Match History</Text>
        {matchHistory.map((match) => (
          <View key={match.id} style={styles.matchCard}>
            <View style={styles.matchInfo}>
              <Text style={styles.matchGame}>{match.game}</Text>
              <Text style={styles.matchOpponent}>vs {match.opponent}</Text>
              <Text style={styles.matchDate}>{match.date}</Text>
            </View>
            <Text
              style={[
                styles.matchResult,
                match.result === 'Win' && styles.win,
                match.result === 'Loss' && styles.loss,
              ]}
            >
              {match.result}
            </Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.actionButton} onPress={handleEditProfile}>
          <Text style={styles.actionButtonText}>EDIT PROFILE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.logoutButton]} onPress={handleLogout}>
          <Text style={[styles.actionButtonText, styles.logoutButtonText]}>LOGOUT</Text>
        </TouchableOpacity>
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
    backgroundColor: '#0a5c3a',
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderColor: '#F5A623',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#191d19',
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#feae2c',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editButtonText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#291800',
  },
  username: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  university: {
    fontSize: 16,
    color: '#89d2a7',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 8,
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#89d2a7',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#89d2a7',
  },
  section: {
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191d19',
    marginBottom: 8,
  },
  ratingCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gameName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191d19',
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#004328',
  },
  rankBadge: {
    backgroundColor: '#feae2c',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '700',
    color: '#291800',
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
  },
  matchInfo: {
    gap: 4,
  },
  matchGame: {
    fontSize: 14,
    fontWeight: '700',
    color: '#004328',
  },
  matchOpponent: {
    fontSize: 12,
    color: '#404942',
  },
  matchDate: {
    fontSize: 10,
    color: '#707972',
  },
  matchResult: {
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
  actionButton: {
    backgroundColor: '#0a5c3a',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#191d19',
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  logoutButton: {
    backgroundColor: '#ba1a1a',
  },
  logoutButtonText: {
    color: '#ffffff',
  },
});
