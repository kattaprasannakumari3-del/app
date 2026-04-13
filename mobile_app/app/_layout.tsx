import { Stack } from 'expo-router';
import { AppTheme } from '../constants/AppTheme';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: AppTheme.colors.cardBackground,
        },
        headerTintColor: AppTheme.colors.primary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        contentStyle: {
          backgroundColor: AppTheme.colors.background,
        }
      }}>
      <Stack.Screen name="index" options={{ title: 'AES Score', headerShown: false }} />
      <Stack.Screen name="UserLogin" options={{ title: 'User Login', presentation: 'modal' }} />
      <Stack.Screen name="AdminLogin" options={{ title: 'Admin Login', presentation: 'modal' }} />
      <Stack.Screen name="AdminDashboard" options={{ title: 'Admin Panel', headerShown: false }} />
      <Stack.Screen name="Register" options={{ title: 'Register Account', presentation: 'modal' }} />
      <Stack.Screen name="Prediction" options={{ title: 'Prediction Core', headerShown: false }} />
    </Stack>
  );
}
