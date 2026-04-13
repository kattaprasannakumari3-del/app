import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { AppTheme } from '../constants/AppTheme';
import { userRegisterAPI } from '../utils/api';

export default function RegisterScreen() {
  const router = useRouter();
  
  // All fields exactly as Django UserRegister page expects
  const [formData, setFormData] = useState({
    name: '',
    loginid: '',
    password: '',
    confirmPswd: '',
    mobile: '',
    email: '',
    city: '',
    state: '',
    locality: '',
    address: '',
    status: 'waiting' // Hidden field value
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // Basic validation
    if (!formData.name || !formData.loginid || !formData.password || !formData.email) {
      Alert.alert('Error', 'Please fill the required fields correctly.');
      return;
    }
    if (formData.password !== formData.confirmPswd) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      // We pass the exact payload matching standard HTML form names
      const payload = {
        name: formData.name,
        loginid: formData.loginid,
        password: formData.password,
        mobile: formData.mobile,
        email: formData.email,
        city: formData.city,
        state: formData.state,
        locality: formData.locality,
        address: formData.address,
        status: formData.status
      };
      
      const res = await userRegisterAPI(payload);
      console.log('[REGISTRATION RESULT]', { success: res.success, error: res.error });
      
      if (res.success) {
        Alert.alert(
          'Registration Successful!', 
          'Your account is created and marked as "waiting". Please wait for an Admin to activate your account.'
        );
        router.replace('/UserLogin');
      } else {
        // If it doesn't redirect, there's likely a validation error or duplicate
        const errorDetail = res.error || 'Double check if ID/Email already exists or try different ones.';
        Alert.alert('Registration Failed', errorDetail);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>✨</Text>
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join AES to get started</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>FULL NAME</Text>
            <TextInput style={styles.input} placeholder="John Doe" value={formData.name} onChangeText={(txt) => updateField('name', txt)} />

            <Text style={styles.label}>LOGIN ID</Text>
            <TextInput style={styles.input} placeholder="Choose a username" value={formData.loginid} onChangeText={(txt) => updateField('loginid', txt)} autoCapitalize="none" />

            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput style={styles.input} placeholder="you@example.com" keyboardType="email-address" value={formData.email} onChangeText={(txt) => updateField('email', txt)} autoCapitalize="none" />

            <Text style={styles.label}>MOBILE NUMBER</Text>
            <TextInput style={styles.input} placeholder="1234567890" keyboardType="phone-pad" value={formData.mobile} onChangeText={(txt) => updateField('mobile', txt)} />

            <Text style={styles.label}>CITY</Text>
            <TextInput style={styles.input} placeholder="City name" value={formData.city} onChangeText={(txt) => updateField('city', txt)} />

            <Text style={styles.label}>STATE</Text>
            <TextInput style={styles.input} placeholder="State name" value={formData.state} onChangeText={(txt) => updateField('state', txt)} />

            <Text style={styles.label}>LOCALITY</Text>
            <TextInput style={styles.input} placeholder="Locality" value={formData.locality} onChangeText={(txt) => updateField('locality', txt)} />

            <Text style={styles.label}>ADDRESS</Text>
            <TextInput style={[styles.input, { height: 80 }]} placeholder="Full Address..." value={formData.address} onChangeText={(txt) => updateField('address', txt)} multiline />

            <Text style={styles.label}>PASSWORD</Text>
            <TextInput style={styles.input} placeholder="••••••••" secureTextEntry value={formData.password} onChangeText={(txt) => updateField('password', txt)} />

            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <TextInput style={styles.input} placeholder="••••••••" secureTextEntry value={formData.confirmPswd} onChangeText={(txt) => updateField('confirmPswd', txt)} />

            <TouchableOpacity style={styles.loginBtn} onPress={handleRegister} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginBtnText}>Register Now ➔</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/UserLogin')}>
              <Text style={styles.linkText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingTop: 60,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: AppTheme.colors.cardBackground,
    borderRadius: AppTheme.borderRadius.lg,
    padding: 24,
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
    marginBottom: 6,
    letterSpacing: 1,
  },
  input: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.borderRadius.sm,
    padding: 12,
    fontSize: AppTheme.typography.bodySize,
    color: AppTheme.colors.textPrimary,
    marginBottom: 16,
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
