import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AppTheme } from '../constants/AppTheme';
import { userLoginAPI } from '../utils/api';

export default function UserLoginScreen() {
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!loginId || !password) {
      Alert.alert('Error', 'Please enter your Login ID and Password.');
      return;
    }

    try {
      setLoading(true);
      const res = await userLoginAPI(loginId, password);
      
      // If the backend auto-redirects upon successful credentials...
      if (res.success) {
        Alert.alert('Success', 'Login Successful!');
        router.push('/Prediction'); // Jump to prediction screen!
      } else {
        Alert.alert('Login Failed', 'Incorrect details, or Admin has not Activated you yet.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred during network request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>👤</Text>
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Enter your credentials to access AES</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>LOGIN ID</Text>
          <TextInput 
            style={styles.input} 
            placeholder="your_username" 
            value={loginId}
            onChangeText={setLoginId}
            autoCapitalize="none"
          />

          <Text style={styles.label}>PASSWORD</Text>
          <TextInput 
            style={styles.input} 
            placeholder="••••••••" 
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginBtnText}>Sign In to Dashboard ➔</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/Register')}>
            <Text style={styles.linkText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: AppTheme.colors.cardBackground,
    borderRadius: AppTheme.borderRadius.lg,
    padding: 32,
    ...AppTheme.shadows.card,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(8, 102, 255, 0.1)',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: AppTheme.colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: AppTheme.typography.bodySize,
    color: AppTheme.colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: AppTheme.colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 1,
  },
  input: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.borderRadius.sm,
    padding: 16,
    fontSize: AppTheme.typography.bodySize,
    color: AppTheme.colors.textPrimary,
    marginBottom: 20,
  },
  loginBtn: {
    backgroundColor: AppTheme.colors.primary,
    paddingVertical: 16,
    borderRadius: AppTheme.borderRadius.md,
    alignItems: 'center',
    marginTop: 10,
    ...AppTheme.shadows.button,
  },
  loginBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 14,
  },
  linkText: {
    color: AppTheme.colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  }
});
