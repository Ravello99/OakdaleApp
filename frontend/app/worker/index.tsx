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
import { clockService } from '../../src/services/clockService';
import { format } from 'date-fns';

export default function WorkerDashboard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeRecord, setActiveRecord] = useState<any>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [activeRes, recordsRes] = await Promise.all([
        clockService.getActiveRecord(),
        clockService.getMyRecords(),
      ]);
      
      setActiveRecord(activeRes.status === 'clocked_in' ? activeRes.record : null);
      setRecentRecords(recordsRes.slice(0, 5));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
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
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </View>

        {/* Active Clock Status */}
        {activeRecord ? (
          <View style={[styles.card, styles.activeCard]}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="work" size={24} color="#4CAF50" />
              <Text style={styles.activeTitle}>Currently Clocked In</Text>
            </View>
            <View style={styles.activeDetails}>
              <Text style={styles.activeLabel}>Site:</Text>
              <Text style={styles.activeValue}>{activeRecord.site_name}</Text>
            </View>
            <View style={styles.activeDetails}>
              <Text style={styles.activeLabel}>Clock In:</Text>
              <Text style={styles.activeValue}>
                {format(new Date(activeRecord.clock_in), 'MMM dd, yyyy h:mm a')}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.card, styles.inactiveCard]}>
            <MaterialIcons name="access-time" size={24} color="#999" />
            <Text style={styles.inactiveText}>Not clocked in</Text>
            <Text style={styles.inactiveSubtext}>Use Clock In/Out tab to start your shift</Text>
          </View>
        )}

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentRecords.length > 0 ? (
            recentRecords.map((record) => (
              <View key={record.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <Text style={styles.recordSite}>{record.site_name}</Text>
                  <Text
                    style={[
                      styles.recordStatus,
                      record.status === 'clocked_in' ? styles.statusActive : styles.statusComplete,
                    ]}
                  >
                    {record.status === 'clocked_in' ? 'Active' : 'Complete'}
                  </Text>
                </View>
                <Text style={styles.recordDate}>
                  {format(new Date(record.clock_in), 'MMM dd, yyyy')}
                </Text>
                <View style={styles.recordTime}>
                  <Text style={styles.recordTimeText}>
                    {format(new Date(record.clock_in), 'h:mm a')}
                  </Text>
                  {record.clock_out && (
                    <>
                      <MaterialIcons name="arrow-forward" size={16} color="#999" />
                      <Text style={styles.recordTimeText}>
                        {format(new Date(record.clock_out), 'h:mm a')}
                      </Text>
                      <Text style={styles.recordHours}>
                        ({record.total_hours?.toFixed(1)} hrs)
                      </Text>
                    </>
                  )}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <MaterialIcons name="history" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No recent activity</Text>
            </View>
          )}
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
  card: {
    margin: 16,
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activeCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginLeft: 12,
  },
  activeDetails: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  activeLabel: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  activeValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  inactiveCard: {
    alignItems: 'center',
  },
  inactiveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 12,
  },
  inactiveSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  recordCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordSite: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  recordStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#E8F5E9',
    color: '#4CAF50',
  },
  statusComplete: {
    backgroundColor: '#E3F2FD',
    color: '#2196F3',
  },
  recordDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  recordTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordTimeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  recordHours: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#FFF',
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});