import { Text, View } from 'react-native';
export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0a0a0a', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>CampusArena</Text>
      <Text style={{ color: '#888', marginTop: 8 }}>Compete. Climb. Represent.</Text>
    </View>
  );
}
