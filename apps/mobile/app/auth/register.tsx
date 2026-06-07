import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/auth.store';
import api from '../../src/lib/api';

interface University {
  id: string;
  name: string;
  short_name: string;
}

const STUDENT_LEVELS = ['100', '200', '300', '400', '500', '600', 'Postgraduate'];

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [studentLevel, setStudentLevel] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [universities, setUniversities] = useState<University[]>([]);
  const [showUniversityPicker, setShowUniversityPicker] = useState(false);
  const { login } = useAuthStore();

  const fetchUniversities = async () => {
    try {
      const data = await api.get<University[]>('/api/v1/universities');
      setUniversities(data);
    } catch (error) {
      console.error('Failed to fetch universities:', error);
    }
  };

  const handleRegister = async () => {
    if (!email || !username || !password || !university || !studentLevel) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/api/v1/auth/register', {
        email,
        username,
        password,
        university_id: university,
        student_level: studentLevel,
      });

      // Auto login after registration
      await login(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUniversityFocus = () => {
    if (universities.length === 0) {
      fetchUniversities();
    }
    setShowUniversityPicker(true);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Join CampusArena</Text>
        <Text style={styles.subtitle}>Create your account</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#404942"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#404942"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#404942"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.input}
          onPress={handleUniversityFocus}
        >
          <Text style={university ? styles.inputText : styles.placeholder}>
            {university || 'Select University'}
          </Text>
        </TouchableOpacity>

        {showUniversityPicker && universities.length > 0 && (
          <View style={styles.picker}>
            <ScrollView style={styles.pickerScroll}>
              {universities.map((uni) => (
                <TouchableOpacity
                  key={uni.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setUniversity(uni.id);
                    setShowUniversityPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{uni.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.levelContainer}>
          <Text style={styles.label}>Student Level:</Text>
          <View style={styles.levelButtons}>
            {STUDENT_LEVELS.map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.levelButton,
                  studentLevel === level && styles.levelButtonActive,
                ]}
                onPress={() => setStudentLevel(level)}
              >
                <Text
                  style={[
                    styles.levelButtonText,
                    studentLevel === level && styles.levelButtonTextActive,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/auth/login')}>
          <Text style={styles.linkText}>
            Already have an account? <Text style={styles.link}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7faf5',
    padding: 24,
  },
  header: {
    marginTop: 48,
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#004328',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#404942',
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#191d19',
  },
  inputText: {
    fontSize: 16,
    color: '#191d19',
  },
  placeholder: {
    fontSize: 16,
    color: '#404942',
  },
  picker: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    maxHeight: 200,
  },
  pickerScroll: {
    padding: 8,
  },
  pickerItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e3de',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#191d19',
  },
  levelContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191d19',
  },
  levelButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  levelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#191d19',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  levelButtonActive: {
    backgroundColor: '#0a5c3a',
    borderColor: '#0a5c3a',
  },
  levelButtonText: {
    fontSize: 14,
    color: '#191d19',
    fontWeight: '700',
  },
  levelButtonTextActive: {
    color: '#ffffff',
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#191d19',
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#0a5c3a',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  linkText: {
    textAlign: 'center',
    color: '#404942',
    fontSize: 14,
    marginTop: 16,
  },
  link: {
    color: '#004328',
    fontWeight: '700',
  },
});
