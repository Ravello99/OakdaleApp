import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';
import { clockService } from '../../src/services/clockService';
import { siteService } from '../../src/services/siteService';
import { format } from 'date-fns';
import { Site } from '../../src/types';
import { COLORS } from '../../src/constants/colors';
import Footer from '../../src/components/Footer';

export default function ClockScreen() {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [activeRecord, setActiveRecord] = useState<any>(null);
  const [location, setLocation] = useState<any>(null);

  useEffect(() => {
    loadData();
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for clock in/out');
        return;
      }
      
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Could not get your location');
    }
  };

  const loadData = async () => {
    try {
      const [sitesRes, activeRes] = await Promise.all([
        siteService.getSites(),
        clockService.getActiveRecord(),
      ]);
      
      setSites(sitesRes);
      if (sitesRes.length > 0 && !selectedSite) {
        setSelectedSite(sitesRes[0].id);
      }
      
      setActiveRecord(activeRes.status === 'clocked_in' ? activeRes.record : null);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    if (!selectedSite) {
      Alert.alert('Error', 'Please select a site');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Getting your location, please wait...');
      await requestLocationPermission();
      return;
    }

    setActionLoading(true);
    try {
      const record = await clockService.clockIn(selectedSite, {
        latitude: location.latitude,
        longitude: location.longitude,
      });
      
      setActiveRecord(record);
      Alert.alert('Success', 'Clocked in successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to clock in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!location) {
      Alert.alert('Error', 'Getting your location, please wait...');
      await requestLocationPermission();
      return;
    }

    Alert.alert(
      'Clock Out',
      'Are you sure you want to clock out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clock Out',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              await clockService.clockOut({
                latitude: location.latitude,
                longitude: location.longitude,
              });
              
              setActiveRecord(null);
              Alert.alert('Success', 'Clocked out successfully!');
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.detail || 'Failed to clock out');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Current Status */}
        {activeRecord ? (
          <View style={[styles.statusCard, styles.activeStatus]}>
            <MaterialIcons name="check-circle" size={48} color={COLORS.success} />
            <Text style={styles.statusTitle}>Currently Clocked In</Text>
            <Text style={styles.statusSite}>{activeRecord.site_name}</Text>
            <Text style={styles.statusTime}>
              Since {format(new Date(activeRecord.clock_in), 'h:mm a')}
            </Text>
          </View>
        ) : (
          <View style={[styles.statusCard, styles.inactiveStatus]}>
            <MaterialIcons name="schedule" size={48} color={COLORS.gray400} />
            <Text style={styles.statusTitle}>Not Clocked In</Text>
            <Text style={styles.statusSubtitle}>Select a site to start your shift</Text>
          </View>
        )}

        {/* Site Selection (only when not clocked in) */}
        {!activeRecord && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Select Site</Text>
            {sites.length > 0 ? (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedSite}
                  onValueChange={(value) => setSelectedSite(value)}
                  style={styles.picker}
                >
                  {sites.map((site) => (
                    <Picker.Item key={site.id} label={site.name} value={site.id} />
                  ))}
                </Picker>
              </View>
            ) : (
              <View style={styles.noSitesContainer}>
                <MaterialIcons name="warning" size={24} color={COLORS.warning} />
                <Text style={styles.noSitesText}>No sites assigned to you</Text>
                <Text style={styles.noSitesSubtext}>Contact your manager to get assigned to a site</Text>
              </View>
            )}
          </View>
        )}

        {/* Location Status */}
        <View style={styles.locationCard}>
          <MaterialIcons
            name="location-on"
            size={24}
            color={location ? COLORS.success : COLORS.gray400}
          />
          <Text style={styles.locationText}>
            {location
              ? `Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
              : 'Getting location...'}
          </Text>
        </View>

        {/* Action Button */}
        {activeRecord ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.clockOutButton]}
            onPress={handleClockOut}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <MaterialIcons name="exit-to-app" size={24} color={COLORS.white} />
                <Text style={styles.buttonText}>Clock Out</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionButton, styles.clockInButton, !selectedSite && styles.buttonDisabled]}
            onPress={handleClockIn}
            disabled={actionLoading || !selectedSite}
          >
            {actionLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <MaterialIcons name="work" size={24} color={COLORS.white} />
                <Text style={styles.buttonText}>Clock In</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <Footer />
      </ScrollView>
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
  content: {
    padding: 16,
  },
  statusCard: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 24,
  },
  activeStatus: {
    borderWidth: 2,
    borderColor: COLORS.success,
  },
  inactiveStatus: {},
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    color: COLORS.textPrimary,
  },
  statusSite: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  statusTime: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 4,
  },
  statusSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 8,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  picker: {
    height: 50,
  },
  noSitesContainer: {
    alignItems: 'center',
    padding: 20,
  },
  noSitesText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  noSitesSubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  locationText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 12,
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 12,
    gap: 12,
  },
  clockInButton: {
    backgroundColor: COLORS.success,
  },
  clockOutButton: {
    backgroundColor: COLORS.error,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
