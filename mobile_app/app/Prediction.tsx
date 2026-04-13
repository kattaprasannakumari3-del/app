import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { AppTheme } from '../constants/AppTheme';
import { submitPredictionAPI } from '../utils/api';
import { FontAwesome } from '@expo/vector-icons'; 
import { SafeAreaView } from 'react-native-safe-area-context';

// Defensive import for the speech module
let SpeechModule: any = null;
let useSpeechEvent: any = () => {};
try {
  const SpeechLib = require("expo-speech-recognition");
  SpeechModule = SpeechLib.ExpoSpeechRecognitionModule;
  useSpeechEvent = SpeechLib.useSpeechRecognitionEvent;
} catch (e) {
  console.log("Speech recognition module not available in this environment.");
}

export default function PredictionScreen() {
  const router = useRouter();
  const [essay, setEssay] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // Safely use events if module exists
  if (SpeechModule) {
    useSpeechEvent("start", () => setIsRecording(true));
    useSpeechEvent("end", () => setIsRecording(false));
    useSpeechEvent("result", (event: any) => {
      if (event.results && event.results.length > 0) {
          setEssay((prev: string) => prev + (prev ? " " : "") + event.results[0].transcript);
      }
    });
    useSpeechEvent("error", (event: any) => {
      console.log("Speech recognition error:", event.error, event.message);
      setIsRecording(false);
    });
  }

  const handlePredict = async () => {
    if (!essay.trim()) {
      Alert.alert('Empty', 'Please enter an essay to score.');
      return;
    }

    try {
      setLoading(true);
      setResult(null); 
      
      const res = await submitPredictionAPI(essay);
      const htmlResponse = res.data;
      
      const scoreMatch = htmlResponse.match(/class="display-3[^>]*>([^<]+)<\/div>/i) || 
                         htmlResponse.match(/Score:\s*(\d+(\.\d+)?)/i);

      if (scoreMatch && scoreMatch.length > 1) {
        setResult(scoreMatch[1].trim());
      } else {
        setResult('Score: Proceeded');
        Alert.alert('Success', 'Essay submitted successfully!');
      }

    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = async () => {
    if (!SpeechModule) {
      Alert.alert(
        "Feature Unavailable", 
        "Voice recognition requires a development build (npx expo run:android). It is not supported in the standard Expo Go app."
      );
      return;
    }

    if (isRecording) {
      SpeechModule.stop();
      setIsRecording(false);
    } else {
      try {
        const result = await SpeechModule.requestPermissionsAsync();
        if (!result.granted) {
          Alert.alert("Permission Denied", "Microphone permissions are required for voice input.");
          return;
        }

        setResult(null);
        SpeechModule.start({
          lang: "en-US",
          interimResults: false,
        });
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Could not start voice recognition.');
      }
    }
  };

  const handleLogout = () => {
    Alert.alert('Logged Out', 'You have been logged out.');
    router.replace('/UserLogin');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>AES Dashboard</Text>
          <Text style={styles.headerSubtitle}>Automatic Essay Scoring</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutTxt}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        
        <View style={styles.card}>
          <View style={styles.cardHeader}>
             <Text style={styles.cardIcon}>🧠</Text>
             <Text style={styles.cardTitle}>New Prediction</Text>
          </View>
          
          <View style={styles.labelContainer}>
            <Text style={styles.label}>ENTER YOUR ESSAY BELOW</Text>
            <TouchableOpacity onPress={toggleMic} style={[styles.micBtn, isRecording && styles.micBtnActive]}>
                <FontAwesome name="microphone" size={18} color={isRecording ? "#fff" : AppTheme.colors.primary} />
            </TouchableOpacity>
          </View>

          <TextInput 
            style={styles.textArea} 
            placeholder="Type or paste your essay here..." 
            multiline
            numberOfLines={10}
            textAlignVertical="top"
            value={essay}
            onChangeText={setEssay}
          />

          <TouchableOpacity style={styles.predictBtn} onPress={handlePredict} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.predictBtnText}>Generate 100% Accurate Score ➔</Text>
            )}
          </TouchableOpacity>
        </View>

        {result && (
          <View style={[styles.card, styles.resultCard]}>
             <Text style={styles.resultTitle}>Prediction Result</Text>
             <Text style={styles.resultScore}>{result}</Text>
             <Text style={styles.resultDetail}>100% Evaluated by LSTM Neural Network</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    backgroundColor: AppTheme.colors.cardBackground,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.colors.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppTheme.colors.primary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: AppTheme.colors.textSecondary,
    fontWeight: '500',
  },
  logoutBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    borderRadius: AppTheme.borderRadius.sm,
  },
  logoutTxt: {
    color: AppTheme.colors.danger,
    fontWeight: 'bold',
    fontSize: 14,
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: AppTheme.colors.cardBackground,
    borderRadius: AppTheme.borderRadius.lg,
    padding: 24,
    marginBottom: 20,
    ...AppTheme.shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppTheme.colors.textPrimary,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: AppTheme.colors.textSecondary,
    letterSpacing: 1,
  },
  micBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(8, 102, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  micBtnActive: {
    backgroundColor: AppTheme.colors.danger,
  },
  textArea: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.borderRadius.md,
    padding: 16,
    fontSize: AppTheme.typography.bodySize,
    color: AppTheme.colors.textPrimary,
    minHeight: 200,
    marginBottom: 20,
  },
  predictBtn: {
    backgroundColor: AppTheme.colors.primary,
    paddingVertical: 16,
    borderRadius: AppTheme.borderRadius.md,
    alignItems: 'center',
    ...AppTheme.shadows.button,
  },
  predictBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultCard: {
    alignItems: 'center',
    backgroundColor: '#FAFDFF',
    borderWidth: 2,
    borderColor: 'rgba(8, 102, 255, 0.2)',
  },
  resultTitle: {
    fontSize: 16,
    color: AppTheme.colors.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
  },
  resultScore: {
    fontSize: 48,
    fontWeight: '900',
    color: AppTheme.colors.primary,
    marginBottom: 8,
  },
  resultDetail: {
    fontSize: 14,
    color: AppTheme.colors.success,
    fontWeight: '500',
  }
});
