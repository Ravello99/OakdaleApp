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
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { clockService } from '../../src/services/clockService';
import { siteService } from '../../src/services/siteService';
import { format } from 'date-fns';
import { ClockRecord, Site } from '../../src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { COLORS } from '../../src/constants/colors';
import Footer from '../../src/components/Footer';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || '';

export default function TimesheetsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [records, setRecords] = useState<ClockRecord[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [showSiteModal, setShowSiteModal] = useState(false);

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

  const handleFilterBySite = async (site: Site | null) => {
    setSelectedSite(site);
    setShowSiteModal(false);
    try {
      const recordsRes = await clockService.getAllRecords(
        site ? site.id : undefined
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
      if (!token) {
        Alert.alert('Error', 'Not authenticated');
        setDownloading(false);
        return;
      }

      const params = selectedSite ? `?site_id=${selectedSite.id}` : '';
      const baseUrl = API_URL || '/api';
      const url = `${baseUrl}/reports/timesheet${params}`;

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
          await Sharing.shareAsync(downloadResult.uri, {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Timesheet Report',
            UTI: 'com.microsoft.excel.xlsx',
          });
          Alert.alert('Success', 'Report exported successfully!');
        } else {
          Alert.alert('Success', `Report saved to: ${downloadResult.uri}`);
        }
      } else {
        throw new Error(`Download failed with status: ${downloadResult.status}`);
      }
    } catch (error: any) {
      console.error('Error downloading report:', error);
      Alert.alert('Error', `Failed to download report: ${error.message}`);
    } finally {
      setDownloading(false);
    }
  };

  const filteredRecords = selectedSite
    ? records.filter((r) => r.site_id === selectedSite.id)
    : records;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <View style={styles.filterSection}>
          <Text style={styles.label}>Filter by Site:</Text>
          <TouchableOpacity
            style={styles.siteSelector}
            onPress={() => setShowSiteModal(true)}
          >
            <MaterialIcons name="location-city" size={20} color={COLORS.primary} />
            <Text style={styles.siteSelectorText}>
              {selectedSite ? selectedSite.name : 'All Sites'}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.gray500} />
          </TouchableOpacity>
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
                <MaterialIcons name="person" size={24} color={COLORS.primary} />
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
                  <MaterialIcons name="schedule" size={20} color={COLORS.primary} />
                  <Text style={styles.hoursText}>
                    Total Hours: <Text style={styles.hoursBold}>{record.total_hours.toFixed(2)}</Text>
                  </Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <MaterialIcons name="assignment" size={64} color={COLORS.gray300} />
            <Text style={styles.emptyTitle}>No Timesheet Records</Text>
            <Text style={styles.emptyText}>Clock records will appear here</Text>
          </View>
        )}

        <Footer />
      </ScrollView>

      {/* Site Filter Modal */}
      <Modal visible={showSiteModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter by Site</Text>
              <TouchableOpacity onPress={() => setShowSiteModal(false)}>
                <MaterialIcons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.siteOption, !selectedSite && styles.siteOptionSelected]}
              onPress={() => handleFilterBySite(null)}
            >
              <MaterialIcons name="apps" size={24} color={!selectedSite ? COLORS.primary : COLORS.gray500} />
              <Text style={[styles.siteOptionText, !selectedSite && styles.siteOptionTextSelected]}>
                All Sites
              </Text>
              {!selectedSite && <MaterialIcons name="check" size={24} color={COLORS.primary} />}
            </TouchableOpacity>
            <FlatList
              data={sites}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.siteOption, selectedSite?.id === item.id && styles.siteOptionSelected]}
                  onPress={() => handleFilterBySite(item)}
                >
                  <MaterialIcons
                    name="location-city"
                    size={24}
                    color={selectedSite?.id === item.id ? COLORS.primary : COLORS.gray500}
                  />
                  <View style={styles.siteOptionInfo}>
                    <Text style={[styles.siteOptionText, selectedSite?.id === item.id && styles.siteOptionTextSelected]}>
                      {item.name}
                    </Text>
                    <Text style={styles.siteOptionAddress}>{item.address}</Text>
                  </View>
                  {selectedSite?.id === item.id && <MaterialIcons name="check" size={24} color={COLORS.primary} />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  filterSection: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  siteSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.background,
    gap: 8,
  },
  siteSelectorText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    padding: 14,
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
    backgroundColor: COLORS.white,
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
    color: COLORS.textPrimary,
  },
  siteName: {
    fontSize: 14,
    color: COLORS.textSecondary,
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
    color: COLORS.success,
  },
  completeStatusText: {
    color: COLORS.info,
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
    color: COLORS.textLight,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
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
    color: COLORS.textSecondary,
  },
  hoursBold: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    padding: 48,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textLight,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  siteOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    gap: 12,
  },
  siteOptionSelected: {
    backgroundColor: COLORS.primary + '10',
  },
  siteOptionInfo: {
    flex: 1,
  },
  siteOptionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
  },
  siteOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  siteOptionAddress: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
