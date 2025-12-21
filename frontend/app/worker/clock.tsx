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
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Current Status */}
        {activeRecord ? (
          <View style={[styles.statusCard, styles.activeStatus]}>
            <MaterialIcons name="check-circle" size={48} color="#4CAF50" />
            <Text style={styles.statusTitle}>Currently Clocked In</Text>
            <Text style={styles.statusSite}>{activeRecord.site_name}</Text>
            <Text style={styles.statusTime}>
              Since {format(new Date(activeRecord.clock_in), 'h:mm a')}
            </Text>
          </View>
        ) : (
          <View style={[styles.statusCard, styles.inactiveStatus]}>
            <MaterialIcons name="schedule" size={48} color="#999" />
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
              <Text style={styles.noSitesText}>No sites assigned to you</Text>
            )}
          </View>
        )}

        {/* Location Status */}
        <View style={styles.locationCard}>
          <MaterialIcons
            name="location-on"
            size={24}
            color={location ? '#4CAF50' : '#999'}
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
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <MaterialIcons name="exit-to-app" size={24} color="#FFF" />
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
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <MaterialIcons name="work" size={24} color="#FFF" />
                <Text style={styles.buttonText}>Clock In</Text>
              </>
            )}
          </TouchableOpacity>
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
  content: {
    padding: 16,
  },
  statusCard: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 24,
  },
  activeStatus: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  inactiveStatus: {},
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    color: '#333',
  },
  statusSite: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
  },
  statusTime: {
    fontSize: 16,
    color: '#999',
    marginTop: 4,
  },
  statusSubtitle: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  sectionCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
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
  noSitesText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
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
    backgroundColor: '#4CAF50',
  },
  clockOutButton: {
    backgroundColor: '#F44336',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});