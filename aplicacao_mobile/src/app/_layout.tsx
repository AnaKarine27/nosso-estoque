import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../components/ui';
import { InventoryProvider } from '../lib/inventory';

export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  return <InventoryProvider>
    <StatusBar style="light" />
    <Stack screenOptions={{
      headerStyle: { backgroundColor: colors.green },
      headerTintColor: colors.white,
      headerTitleStyle: { fontWeight: '800' },
      headerBackTitle: 'Voltar',
      contentStyle: { backgroundColor: colors.background },
    }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="produto/novo" options={{ title: 'Novo produto' }} />
      <Stack.Screen name="produto/[id]/index" options={{ title: 'Detalhes' }} />
      <Stack.Screen name="produto/[id]/editar" options={{ title: 'Editar produto' }} />
      <Stack.Screen name="categoria" options={{ title: 'Nova categoria' }} />
    </Stack>
  </InventoryProvider>;
}
