import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { userService } from '../../src/services/userService';
import { siteService } from '../../src/services/siteService';
import { User, Site } from '../../src/types';

export default function WorkersScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [workers, setWorkers] = useState<User[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [showAddSite, setShowAddSite] = useState(false);
  const [showEditWorker, setShowEditWorker] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<User | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Worker form
  const [workerName, setWorkerName] = useState('');
  const [workerEmail, setWorkerEmail] = useState('');
  const [workerPassword, setWorkerPassword] = useState('');
  const [selectedSites, setSelectedSites] = useState<string[]>([]);

  // Site form
  const [siteName, setSiteName] = useState('');
  const [siteAddress, setSiteAddress] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [workersRes, sitesRes] = await Promise.all([
        userService.getUsers(),
        siteService.getSites(),
      ]);
      setWorkers(workersRes);
      setSites(sitesRes);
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

  const resetWorkerForm = () => {
    setWorkerName('');
    setWorkerEmail('');
    setWorkerPassword('');
    setSelectedSites([]);
    setSelectedWorker(null);
  };

  const handleAddWorker = async () => {
    if (!workerName || !workerEmail || !workerPassword) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setActionLoading(true);
    try {
      await userService.createUser({
        name: workerName,
        email: workerEmail,
        password: workerPassword,
        role: 'worker',
        assigned_sites: selectedSites,
      });

      Alert.alert('Success', 'Worker added successfully!');
      setShowAddWorker(false);
      resetWorkerForm();
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add worker');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditWorker = (worker: User) => {
    setSelectedWorker(worker);
    setWorkerName(worker.name);
    setWorkerEmail(worker.email);
    setSelectedSites(worker.assigned_sites || []);
    setShowEditWorker(true);
  };

  const handleUpdateWorker = async () => {
    if (!selectedWorker) return;

    setActionLoading(true);
    try {
      await userService.updateUser(selectedWorker.id, {
        name: workerName,
        email: workerEmail,
        assigned_sites: selectedSites,
        ...(workerPassword && { password: workerPassword }),
      });

      Alert.alert('Success', 'Worker updated successfully!');
      setShowEditWorker(false);
      resetWorkerForm();
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update worker');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteWorker = (worker: User) => {
    Alert.alert(
      'Delete Worker',
      `Are you sure you want to delete ${worker.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteUser(worker.id);
              Alert.alert('Success', 'Worker deleted');
              loadData();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to delete worker');
            }
          },
        },
      ]
    );
  };

  const handleAddSite = async () => {
    if (!siteName || !siteAddress) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setActionLoading(true);
    try {
      await siteService.createSite({
        name: siteName,
        address: siteAddress,
        status: 'active',
      });

      Alert.alert('Success', 'Site added successfully!');
      setShowAddSite(false);
      setSiteName('');
      setSiteAddress('');
      loadData();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to add site');
    } finally {
      setActionLoading(false);
    }
  };

  const toggleSiteSelection = (siteId: string) => {
    setSelectedSites((prev) =>
      prev.includes(siteId) ? prev.filter((id) => id !== siteId) : [...prev, siteId]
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
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Sites Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sites ({sites.length})</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddSite(true)}
            >
              <MaterialIcons name="add" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
          {sites.map((site) => (
            <View key={site.id} style={styles.siteCard}>
              <MaterialIcons name="location-city" size={24} color="#FF6B35" />
              <View style={styles.siteInfo}>
                <Text style={styles.siteName}>{site.name}</Text>
                <Text style={styles.siteAddress}>{site.address}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Workers Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Workers ({workers.length})</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddWorker(true)}
            >
              <MaterialIcons name="person-add" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
          {workers.map((worker) => (
            <View key={worker.id} style={styles.workerCard}>
              <View style={styles.workerHeader}>
                <MaterialIcons name="person" size={32} color="#FF6B35" />
                <View style={styles.workerInfo}>
                  <Text style={styles.workerName}>{worker.name}</Text>
                  <Text style={styles.workerEmail}>{worker.email}</Text>
                  <Text style={styles.workerSites}>
                    {worker.assigned_sites?.length || 0} site(s) assigned
                  </Text>
                </View>
              </View>
              <View style={styles.workerActions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleEditWorker(worker)}
                >
                  <MaterialIcons name="edit" size={20} color="#2196F3" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleDeleteWorker(worker)}
                >
                  <MaterialIcons name="delete" size={20} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add Site Modal */}
      <Modal visible={showAddSite} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Site</Text>
            <TextInput
              style={styles.input}
              placeholder="Site Name"
              value={siteName}
              onChangeText={setSiteName}
            />
            <TextInput
              style={styles.input}
              placeholder="Site Address"
              value={siteAddress}
              onChangeText={setSiteAddress}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddSite(false);
                  setSiteName('');
                  setSiteAddress('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleAddSite}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.submitButtonText}>Add Site</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add/Edit Worker Modal */}
      <Modal visible={showAddWorker || showEditWorker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScrollContent}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {showEditWorker ? 'Edit Worker' : 'Add New Worker'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={workerName}
                onChangeText={setWorkerName}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={workerEmail}
                onChangeText={setWorkerEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={styles.input}
                placeholder={showEditWorker ? 'New Password (optional)' : 'Password'}
                value={workerPassword}
                onChangeText={setWorkerPassword}
                secureTextEntry
              />
              
              <Text style={styles.label}>Assign Sites:</Text>
              {sites.map((site) => (
                <TouchableOpacity
                  key={site.id}
                  style={styles.checkboxRow}
                  onPress={() => toggleSiteSelection(site.id)}
                >
                  <MaterialIcons
                    name={selectedSites.includes(site.id) ? 'check-box' : 'check-box-outline-blank'}
                    size={24}
                    color={selectedSites.includes(site.id) ? '#FF6B35' : '#999'}
                  />
                  <Text style={styles.checkboxLabel}>{site.name}</Text>
                </TouchableOpacity>
              ))}
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddWorker(false);
                    setShowEditWorker(false);
                    resetWorkerForm();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={showEditWorker ? handleUpdateWorker : handleAddWorker}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {showEditWorker ? 'Update' : 'Add Worker'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#FF6B35',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  siteCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  siteInfo: {
    marginLeft: 12,
    flex: 1,
  },
  siteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  siteAddress: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  workerCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  workerHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  workerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  workerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  workerEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  workerSites: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  workerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  actionBtn: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalScrollContent: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  submitButton: {
    backgroundColor: '#FF6B35',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});