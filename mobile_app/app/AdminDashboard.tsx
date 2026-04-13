import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { AppTheme } from '../constants/AppTheme';
import { fetchRegisteredUsersAPI, activateUserAPI } from '../utils/api';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchRegisteredUsersAPI();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    const data = await fetchRegisteredUsersAPI();
    setUsers(data);
    setRefreshing(false);
  };

  const handleLogout = () => {
    router.replace('/AdminLogin');
  };

  const handleActivate = async (uid: string, name: string) => {
    if (!uid) return;
    try {
      const res = await activateUserAPI(uid);
      if (res.success) {
        Alert.alert('Success', `${name} has been activated successfully.`);
        onRefresh(); // Refresh and see the change
      } else {
        Alert.alert('Failed', 'Could not activate user. Please try again.');
      }
    } catch (err) {
      Alert.alert('Error', 'An error occurred while activating.');
    }
  };

  const StatCard = ({ title, value, icon, color }: any) => (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSubtitle}>System Control Node • ONLINE</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutTxt}>Exit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={AppTheme.colors.primary} />
        }
      >
        <View style={styles.statsGrid}>
          <StatCard title="Total Users" value={users.length.toString()} icon="👥" color="#0866FF" />
          <StatCard title="Avg Score" value="8.4" icon="📈" color="#28A745" />
          <StatCard title="Pending" value={users.filter(u => u.status === 'Pending').length.toString()} icon="⏳" color="#FFC107" />
          <StatCard title="Uptime" value="99%" icon="⚙️" color="#6C757D" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Approvals & Management</Text>
          {loading && !refreshing ? (
            <ActivityIndicator size="large" color={AppTheme.colors.primary} style={{ marginTop: 20 }} />
          ) : users.length === 0 ? (
            <View style={styles.statusCard}>
               <Text style={{ textAlign: 'center', color: '#666' }}>No users found in the system.</Text>
            </View>
          ) : (
            users.map((user, idx) => (
              <View key={user.uid || idx} style={styles.userCard}>
                <View style={styles.userIcon}><Text style={{ fontWeight: 'bold' }}>{user.name[0] || 'U'}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionText}>{user.name}</Text>
                  <Text style={styles.actionTime}>ID: {user.loginid} • {user.status}</Text>
                </View>
                {user.status === 'Pending' && user.uid && (
                  <TouchableOpacity 
                    style={styles.activateBtnSmall} 
                    onPress={() => handleActivate(user.uid, user.name)}
                  >
                    <Text style={styles.activateBtnText}>Activate</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Engine Status</Text>
          <View style={styles.statusCard}>
             <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Database Server</Text>
                <View style={styles.statusBadge}><Text style={styles.statusBadgeTxt}>Operational</Text></View>
             </View>
             <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>LSTM Model Node</Text>
                <View style={styles.statusBadge}><Text style={styles.statusBadgeTxt}>Healthy</Text></View>
             </View>
          </View>
        </View>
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
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 24,
    backgroundColor: '#1C1E21',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#B0B3B8',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  logoutBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  logoutTxt: {
    color: '#FFF',
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: (width - 56) / 2,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 4,
    ...AppTheme.shadows.card,
  },
  statIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1E21',
  },
  statTitle: {
    fontSize: 12,
    color: '#65676B',
    fontWeight: '500',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1E21',
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    ...AppTheme.shadows.card,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B4D4F',
  },
  statusBadge: {
    backgroundColor: '#E7F4E8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeTxt: {
    color: '#28A745',
    fontSize: 11,
    fontWeight: 'bold',
  },
  userCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    ...AppTheme.shadows.card,
  },
  userIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(8, 102, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1E21',
  },
  actionTime: {
    fontSize: 12,
    color: '#65676B',
  },
  activateBtnSmall: {
    backgroundColor: AppTheme.colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  activateBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  }
});
