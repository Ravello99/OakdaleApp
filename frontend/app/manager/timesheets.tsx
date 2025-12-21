import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { clockService } from '../../src/services/clockService';
import { siteService } from '../../src/services/siteService';
import { format } from 'date-fns';
import { ClockRecord, Site } from '../../src/types';
import axios from 'axios';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function TimesheetsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [records, setRecords] = useState<ClockRecord[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sitesRes, recordsRes] = await Promise.all([
        siteService.getSites(),
        clockService.getAllRecords(),
      ]);
      setSites(sitesRes);
      setRecords(recordsRes);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleFilterBySite = async (siteId: string) => {
    setSelectedSite(siteId);
    try {
      const recordsRes = await clockService.getAllRecords(
        siteId === 'all' ? undefined : siteId
      );
      setRecords(recordsRes);
    } catch (error) {
      console.error('Error filtering records:', error);
    }
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const params = selectedSite !== 'all' ? `?site_id=${selectedSite}` : '';
      const url = `${API_URL}/api/reports/timesheet${params}`;

      const fileUri = FileSystem.documentDirectory + `timesheet_${Date.now()}.xlsx`;
      
      const downloadResult = await FileSystem.downloadAsync(
        url,
        fileUri,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (downloadResult.status === 200) {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(downloadResult.uri);
        } else {
          Alert.alert('Success', `Report saved to: ${downloadResult.uri}`);
        }
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      Alert.alert('Error', 'Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  const filteredRecords = selectedSite === 'all'
    ? records
    : records.filter((r) => r.site_id === selectedSite);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <View style={styles.filterSection}>
          <Text style={styles.label}>Filter by Site:</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedSite}
              onValueChange={handleFilterBySite}
              style={styles.picker}
            >
              <Picker.Item label="All Sites" value="all" />
              {sites.map((site) => (
                <Picker.Item key={site.id} label={site.name} value={site.id} />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.downloadButton, downloading && styles.buttonDisabled]}
          onPress={handleDownloadReport}
          disabled={downloading}
        >
          {downloading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <MaterialIcons name="download" size={20} color="#FFF" />
              <Text style={styles.downloadButtonText}>Export Excel</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.content}
      >
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record) => (
            <View key={record.id} style={styles.recordCard}>
              <View style={styles.recordHeader}>
                <MaterialIcons name="person" size={24} color="#FF6B35" />
                <View style={styles.recordInfo}>
                  <Text style={styles.workerName}>{record.user_name}</Text>
                  <Text style={styles.siteName}>{record.site_name}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    record.status === 'clocked_in' ? styles.activeStatus : styles.completeStatus,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      record.status === 'clocked_in'
                        ? styles.activeStatusText
                        : styles.completeStatusText,
                    ]}
                  >
                    {record.status === 'clocked_in' ? 'Active' : 'Complete'}
                  </Text>
                </View>
              </View>

              <View style={styles.timeRow}>
                <View style={styles.timeColumn}>
                  <Text style={styles.timeLabel}>Clock In</Text>
                  <Text style={styles.timeValue}>
                    {format(new Date(record.clock_in), 'MMM dd, h:mm a')}
                  </Text>
                </View>
                {record.clock_out && (
                  <>
                    <MaterialIcons name="arrow-forward" size={20} color="#999" />
                    <View style={styles.timeColumn}>
                      <Text style={styles.timeLabel}>Clock Out</Text>
                      <Text style={styles.timeValue}>
                        {format(new Date(record.clock_out), 'MMM dd, h:mm a')}
                      </Text>
                    </View>
                  </>
                )}
              </View>

              {record.total_hours && (
                <View style={styles.hoursRow}>
                  <MaterialIcons name="schedule" size={20} color="#FF6B35" />
                  <Text style={styles.hoursText}>
                    Total Hours: <Text style={styles.hoursBold}>{record.total_hours.toFixed(2)}</Text>
                  </Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <MaterialIcons name="assignment" size={64} color="#CCC" />
            <Text style={styles.emptyTitle}>No Timesheet Records</Text>
            <Text style={styles.emptyText}>Clock records will appear here</Text>
          </View>
        )}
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
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterSection: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  picker: {
    height: 50,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  downloadButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  recordCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordInfo: {
    marginLeft: 12,
    flex: 1,
  },
  workerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  siteName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  activeStatus: {
    backgroundColor: '#E8F5E9',
  },
  completeStatus: {
    backgroundColor: '#E3F2FD',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeStatusText: {
    color: '#4CAF50',
  },
  completeStatusText: {
    color: '#2196F3',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 12,
    gap: 8,
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  hoursText: {
    fontSize: 14,
    color: '#666',
  },
  hoursBold: {
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  emptyCard: {
    backgroundColor: '#FFF',
    padding: 48,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';