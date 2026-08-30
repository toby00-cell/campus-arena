import { Stack } from 'expo-router';
import { useAuthStore } from '../src/store/auth.store';

export default function RootLayout() {
  const token = useAuthStore((state: any) => state.token);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="auth/login" options={{ headerShown: false }} />
      <Stack.Screen name="auth/register" options={{ headerShown: false }} />
      <Stack.Screen name="game/find-match" options={{ headerShown: false }} />
      <Stack.Screen name="game/chess/[match_id]" options={{ headerShown: false }} />
    </Stack>
  );
}
