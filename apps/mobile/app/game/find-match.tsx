import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/store/auth.store';
import api from '../../src/lib/api';

export default function FindMatchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const user = useAuthStore((state: any) => state.user);
  const game = params.game as string || 'chess';

  const [selectedTimeControl, setSelectedTimeControl] = useState('10+0');
  const [isSearching, setIsSearching] = useState(false);
  const [searchTime, setSearchTime] = useState(0);
  const pulseAnim = useState(new Animated.Value(1))[0];

  const timeControls = [
    { id: '1+0', label: '1+0', description: 'Bullet' },
    { id: '3+0', label: '3+0', description: 'Blitz' },
    { id: '5+0', label: '5+0', description: 'Blitz' },
    { id: '10+0', label: '10+0', description: 'Rapid' },
    { id: '15+10', label: '15+10', description: 'Rapid' },
    { id: '30+0', label: '30+0', description: 'Classical' },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSearching) {
      interval = setInterval(() => {
        setSearchTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSearching]);

  useEffect(() => {
    if (isSearching) {
      const pulse = Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]);
      Animated.loop(pulse).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isSearching, pulseAnim]);

  const handleFindMatch = async () => {
    setIsSearching(true);
    try {
      const response = await api.post('/api/v1/matchmaking/join_queue', {
        game_type: game,
        time_control: selectedTimeControl,
      });

      // Simulate match found after 3 seconds
      setTimeout(() => {
        setIsSearching(false);
        router.push(`/game/chess/${(response as any).match_id}`);
      }, 3000);
    } catch (error: any) {
      setIsSearching(false);
      alert(error.message || 'Failed to find match');
    }
  };

  const handleCancel = () => {
    setIsSearching(false);
    router.back();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {!isSearching ? (
        <View style={styles.content}>
          <Text style={styles.title}>Find Match</Text>
          <Text style={styles.subtitle}>{game.toUpperCase()}</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Time Control</Text>
            <View style={styles.timeControls}>
              {timeControls.map((tc) => (
                <TouchableOpacity
                  key={tc.id}
                  style={[
                    styles.timeControl,
                    selectedTimeControl === tc.id && styles.selectedTimeControl,
                  ]}
                  onPress={() => setSelectedTimeControl(tc.id)}
                >
                  <Text
                    style={[
                      styles.timeControlLabel,
                      selectedTimeControl === tc.id && styles.selectedTimeControlLabel,
                    ]}
                  >
                    {tc.label}
                  </Text>
                  <Text
                    style={[
                      styles.timeControlDesc,
                      selectedTimeControl === tc.id && styles.selectedTimeControlDesc,
                    ]}
                  >
                    {tc.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.findButton} onPress={handleFindMatch}>
            <Text style={styles.findButtonText}>FIND MATCH</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.searchingContainer}>
          <Animated.View
            style={[
              styles.searchingCircle,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Text style={styles.searchingIcon}>⚔️</Text>
          </Animated.View>
          <Text style={styles.searchingText}>Searching for opponent...</Text>
          <Text style={styles.searchingTime}>{formatTime(searchTime)}</Text>
          <TouchableOpacity style={styles.cancelSearchButton} onPress={handleCancel}>
            <Text style={styles.cancelSearchButtonText}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7faf5',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#004328',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#404942',
    textAlign: 'center',
    marginTop: 8,
  },
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191d19',
    marginBottom: 16,
  },
  timeControls: {
    gap: 12,
  },
  timeControl: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedTimeControl: {
    backgroundColor: '#0a5c3a',
    borderColor: '#0a5c3a',
  },
  timeControlLabel: {
    fontSize: 20,
    fontWeight: '800',
    color: '#191d19',
  },
  selectedTimeControlLabel: {
    color: '#ffffff',
  },
  timeControlDesc: {
    fontSize: 14,
    fontWeight: '700',
    color: '#404942',
  },
  selectedTimeControlDesc: {
    color: '#89d2a7',
  },
  findButton: {
    backgroundColor: '#0a5c3a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
    borderWidth: 2,
    borderColor: '#191d19',
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  findButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ba1a1a',
  },
  searchingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  searchingCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#0a5c3a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#191d19',
  },
  searchingIcon: {
    fontSize: 48,
  },
  searchingText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#191d19',
    marginTop: 24,
  },
  searchingTime: {
    fontSize: 48,
    fontWeight: '800',
    color: '#004328',
    marginTop: 8,
  },
  cancelSearchButton: {
    backgroundColor: '#ba1a1a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
    borderWidth: 2,
    borderColor: '#191d19',
    width: '100%',
  },
  cancelSearchButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
});
