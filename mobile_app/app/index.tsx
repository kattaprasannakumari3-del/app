import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { AppTheme } from '../constants/AppTheme';
// If vector icons aren't available immediately we'll use emojis or skip for now to ensure it works.

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* App Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoBg}>
            <Text style={styles.logoIcon}>📝</Text>
          </View>
          <Text style={styles.title}>Essay Scoring</Text>
          <Text style={styles.tagline}>Smart AI Evaluation System</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.btn, styles.btnPrimary]} 
            onPress={() => router.push('/UserLogin')}
            activeOpacity={0.8}
          >
            <Text style={styles.btnPrimaryText}>👤 User Login</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btn, styles.btnOutline]} 
            onPress={() => router.push('/Register')}
            activeOpacity={0.8}
          >
            <Text style={styles.btnOutlineText}>➕ Register Now</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btn, styles.btnDark]} 
            onPress={() => router.push('/AdminLogin')}
            activeOpacity={0.8}
          >
            <Text style={styles.btnDarkText}>🛡️ Admin Portal</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by LSTM Neural Networks</Text>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBg: {
    width: 120,
    height: 120,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: AppTheme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-5deg' }],
    ...AppTheme.shadows.button,
    marginBottom: 20,
  },
  logoIcon: {
    fontSize: 50,
  },
  title: {
    fontSize: AppTheme.typography.headingSize,
    fontWeight: '800',
    color: AppTheme.colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: AppTheme.typography.bodySize,
    color: AppTheme.colors.textSecondary,
    fontWeight: '500',
    marginTop: 8,
  },
  actionContainer: {
    width: '100%',
    maxWidth: 400,
    gap: 16,
  },
  btn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: AppTheme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  btnPrimary: {
    backgroundColor: AppTheme.colors.primary,
    ...AppTheme.shadows.button,
  },
  btnPrimaryText: {
    color: '#FFF',
    fontSize: AppTheme.typography.bodySize,
    fontWeight: '700',
  },
  btnOutline: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderColor: AppTheme.colors.primary,
  },
  btnOutlineText: {
    color: AppTheme.colors.primary,
    fontSize: AppTheme.typography.bodySize,
    fontWeight: '700',
  },
  btnDark: {
    backgroundColor: AppTheme.colors.textPrimary,
  },
  btnDarkText: {
    color: '#FFF',
    fontSize: AppTheme.typography.bodySize,
    fontWeight: '700',
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  footerText: {
    fontSize: AppTheme.typography.smallSize,
    color: AppTheme.colors.textSecondary,
    opacity: 0.7,
    fontWeight: '500',
  }
});
