import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { reportService } from '../../src/services/reportService';
import { useRouter } from 'expo-router';

export default function ManagerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await reportService.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Welcome Section */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Manager Dashboard</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <MaterialIcons name="people" size={32} color="#2196F3" />
            <Text style={styles.statValue}>{stats.total_workers || 0}</Text>
            <Text style={styles.statLabel}>Total Workers</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
            <MaterialIcons name="location-city" size={32} color="#4CAF50" />
            <Text style={styles.statValue}>{stats.total_sites || 0}</Text>
            <Text style={styles.statLabel}>Active Sites</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
            <MaterialIcons name="access-time" size={32} color="#FF9800" />
            <Text style={styles.statValue}>{stats.clocked_in_workers || 0}</Text>
            <Text style={styles.statLabel}>Clocked In</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FCE4EC' }]}>
            <MaterialIcons name="pending-actions" size={32} color="#E91E63" />
            <Text style={styles.statValue}>{stats.pending_safety_documents || 0}</Text>
            <Text style={styles.statLabel}>Pending Reviews</Text>
          </View>
        </View>

        {/* Today's Activity */}
        <View style={styles.section}>
          <View style={styles.activityCard}>
            <View style={styles.activityHeader}>
              <MaterialIcons name="today" size={24} color="#FF6B35" />
              <Text style={styles.activityTitle}>Today's Activity</Text>
            </View>
            <View style={styles.activityRow}>
              <Text style={styles.activityLabel}>Clock Records</Text>
              <Text style={styles.activityValue}>{stats.today_clock_records || 0}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/manager/workers')}
            >
              <MaterialIcons name="person-add" size={28} color="#FF6B35" />
              <Text style={styles.actionText}>Add Worker</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/manager/timesheets')}
            >
              <MaterialIcons name="download" size={28} color="#FF6B35" />
              <Text style={styles.actionText}>Export Reports</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/manager/safety')}
            >
              <MaterialIcons name="verified-user" size={28} color="#FF6B35" />
              <Text style={styles.actionText}>Review Safety</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/manager/announcements')}
            >
              <MaterialIcons name="campaign" size={28} color="#FF6B35" />
              <Text style={styles.actionText}>Post Announcement</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 12,
  },
  statCard: {
    width: '47%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 16,
  },
  activityCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  activityLabel: {
    fontSize: 16,
    color: '#666',
  },
  activityValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: '47%',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
});