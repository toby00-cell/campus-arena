import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function RankingScreen() {
  const [activeTab, setActiveTab] = useState<'global' | 'national' | 'my_uni'>('global');
  const [activeFilter, setActiveFilter] = useState('all');

  const tabs = [
    { id: 'global', label: 'Global' },
    { id: 'national', label: 'National' },
    { id: 'my_uni', label: 'My Uni' },
  ];

  const gameFilters = ['All', 'Chess', 'Whot!', 'Ludo', 'CoD', 'Free Fire'];

  const leaderboard = [
    { rank: 1, username: 'ChampionX', rating: 2450, trend: '↑', university: 'UNILAG' },
    { rank: 2, username: 'ProGamer', rating: 2380, trend: '↓', university: 'UI' },
    { rank: 3, username: 'MasterMind', rating: 2310, trend: '↑', university: 'OAU' },
    { rank: 4, username: 'ElitePlayer', rating: 2250, trend: '→', university: 'UNN' },
    { rank: 5, username: 'SkillKing', rating: 2190, trend: '↑', university: 'ABU' },
    { rank: 6, username: 'GameMaster', rating: 2120, trend: '↓', university: 'FUTA' },
    { rank: 7, username: 'TopRanker', rating: 2050, trend: '↑', university: 'LAUTECH' },
    { rank: 8, username: 'Challenger', rating: 1980, trend: '→', university: 'UNILORIN' },
    { rank: 9, username: 'VictorySeeker', rating: 1910, trend: '↓', university: 'BUI' },
    { rank: 10, username: 'Competitor', rating: 1850, trend: '↑', university: 'CU' },
  ];

  const myRank = { rank: 42, rating: 1450, trend: '↑' };

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id as any)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.id && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Game Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContainer}
      >
        {gameFilters.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterChip,
              activeFilter === filter.toLowerCase() && styles.activeFilterChip,
            ]}
            onPress={() => setActiveFilter(filter.toLowerCase())}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === filter.toLowerCase() && styles.activeFilterText,
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Leaderboard */}
      <ScrollView style={styles.leaderboard}>
        {leaderboard.map((player) => (
          <View key={player.rank} style={styles.playerRow}>
            <View style={styles.rankContainer}>
              <Text style={[styles.rank, player.rank <= 3 && styles.topRank]}>
                {player.rank}
              </Text>
            </View>
            <View style={styles.playerInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{player.username[0]}</Text>
              </View>
              <View style={styles.playerDetails}>
                <Text style={styles.username}>{player.username}</Text>
                <Text style={styles.university}>{player.university}</Text>
              </View>
            </View>
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}>{player.rating}</Text>
              <Text
                style={[
                  styles.trend,
                  player.trend === '↑' && styles.trendUp,
                  player.trend === '↓' && styles.trendDown,
                ]}
              >
                {player.trend}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* My Rank Footer */}
      <View style={styles.myRankFooter}>
        <View style={styles.myRankInfo}>
          <Text style={styles.myRankLabel}>My Rank</Text>
          <Text style={styles.myRankValue}>#{myRank.rank}</Text>
        </View>
        <View style={styles.myRatingInfo}>
          <Text style={styles.myRatingValue}>{myRank.rating}</Text>
          <Text
            style={[
              styles.myTrend,
              myRank.trend === '↑' && styles.trendUp,
              myRank.trend === '↓' && styles.trendDown,
            ]}
          >
            {myRank.trend}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7faf5',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 2,
    borderBottomColor: '#191d19',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#004328',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#404942',
  },
  activeTabText: {
    color: '#004328',
  },
  filterScroll: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e3de',
  },
  filterContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#e0e3de',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeFilterChip: {
    backgroundColor: '#004328',
    borderColor: '#004328',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#191d19',
  },
  activeFilterText: {
    color: '#ffffff',
  },
  leaderboard: {
    flex: 1,
    padding: 16,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rank: {
    fontSize: 18,
    fontWeight: '800',
    color: '#404942',
  },
  topRank: {
    color: '#F5A623',
    fontSize: 22,
  },
  playerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0a5c3a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#191d19',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  playerDetails: {
    gap: 2,
  },
  username: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191d19',
  },
  university: {
    fontSize: 12,
    color: '#404942',
  },
  ratingContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  rating: {
    fontSize: 16,
    fontWeight: '800',
    color: '#004328',
  },
  trend: {
    fontSize: 14,
    fontWeight: '700',
    color: '#404942',
  },
  trendUp: {
    color: '#004328',
  },
  trendDown: {
    color: '#ba1a1a',
  },
  myRankFooter: {
    backgroundColor: '#0a5c3a',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#191d19',
  },
  myRankInfo: {
    gap: 4,
  },
  myRankLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#89d2a7',
  },
  myRankValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  myRatingInfo: {
    alignItems: 'flex-end',
    gap: 4,
  },
  myRatingValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
  },
  myTrend: {
    fontSize: 16,
    fontWeight: '700',
    color: '#89d2a7',
  },
});
