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
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { safetyService } from '../../src/services/safetyService';
import { siteService } from '../../src/services/siteService';
import { format } from 'date-fns';
import { SafetyDocument, Site } from '../../src/types';

export default function SafetyReviewScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [documents, setDocuments] = useState<SafetyDocument[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDoc, setSelectedDoc] = useState<SafetyDocument | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sitesRes, docsRes] = await Promise.all([
        siteService.getSites(),
        safetyService.getAllDocuments(),
      ]);
      setSites(sitesRes);
      setDocuments(docsRes);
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

  const handleFilterChange = async () => {
    try {
      const docsRes = await safetyService.getAllDocuments(
        selectedSite === 'all' ? undefined : selectedSite,
        statusFilter === 'all' ? undefined : statusFilter
      );
      setDocuments(docsRes);
    } catch (error) {
      console.error('Error filtering documents:', error);
    }
  };

  useEffect(() => {
    if (!loading) {
      handleFilterChange();
    }
  }, [selectedSite, statusFilter]);

  const handleReview = (doc: SafetyDocument, status: string) => {
    Alert.alert(
      `${status === 'approved' ? 'Approve' : 'Reject'} Document`,
      `Are you sure you want to ${status} this document?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: status === 'approved' ? 'Approve' : 'Reject',
          style: status === 'approved' ? 'default' : 'destructive',
          onPress: async () => {
            setReviewing(true);
            try {
              await safetyService.reviewDocument(doc.id, status);
              Alert.alert('Success', `Document ${status}`);
              loadData();
              setShowPreview(false);
            } catch (error: any) {
              Alert.alert('Error', 'Failed to review document');
            } finally {
              setReviewing(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      default:
        return '#FF9800';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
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
      <View style={styles.header}>
        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Text style={styles.label}>Site:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedSite}
                onValueChange={setSelectedSite}
                style={styles.picker}
              >
                <Picker.Item label="All Sites" value="all" />
                {sites.map((site) => (
                  <Picker.Item key={site.id} label={site.name} value={site.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.label}>Status:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={statusFilter}
                onValueChange={setStatusFilter}
                style={styles.picker}
              >
                <Picker.Item label="All" value="all" />
                <Picker.Item label="Pending" value="pending" />
                <Picker.Item label="Approved" value="approved" />
                <Picker.Item label="Rejected" value="rejected" />
              </Picker>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.content}
      >
        {documents.length > 0 ? (
          documents.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.documentCard}
              onPress={() => {
                setSelectedDoc(doc);
                setShowPreview(true);
              }}
            >
              <View style={styles.documentHeader}>
                <MaterialIcons
                  name={doc.document_type === 'pdf' ? 'picture-as-pdf' : 'image'}
                  size={32}
                  color="#FF6B35"
                />
                <View style={styles.documentInfo}>
                  <Text style={styles.workerName}>{doc.user_name}</Text>
                  <Text style={styles.siteName}>{doc.site_name}</Text>
                  <Text style={styles.fileName}>{doc.file_name}</Text>
                  <Text style={styles.date}>
                    {format(new Date(doc.created_at), 'MMM dd, yyyy h:mm a')}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(doc.status) + '20' },
                  ]}
                >
                  <Text style={[styles.statusText, { color: getStatusColor(doc.status) }]}>
                    {getStatusLabel(doc.status)}
                  </Text>
                </View>
              </View>

              {doc.status === 'pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => handleReview(doc, 'approved')}
                  >
                    <MaterialIcons name="check" size={20} color="#FFF" />
                    <Text style={styles.actionButtonText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleReview(doc, 'rejected')}
                  >
                    <MaterialIcons name="close" size={20} color="#FFF" />
                    <Text style={styles.actionButtonText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}

              {doc.reviewed_by && (
                <Text style={styles.reviewInfo}>Reviewed by: {doc.reviewed_by}</Text>
              )}
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <MaterialIcons name="verified-user" size={64} color="#CCC" />
            <Text style={styles.emptyTitle}>No Documents</Text>
            <Text style={styles.emptyText}>Safety documents will appear here for review</Text>
          </View>
        )}
      </ScrollView>

      {/* Document Preview Modal */}
      <Modal visible={showPreview} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Document Preview</Text>
              <TouchableOpacity onPress={() => setShowPreview(false)}>
                <MaterialIcons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            {selectedDoc && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Worker:</Text>
                  <Text style={styles.detailValue}>{selectedDoc.user_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Site:</Text>
                  <Text style={styles.detailValue}>{selectedDoc.site_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>File:</Text>
                  <Text style={styles.detailValue}>{selectedDoc.file_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{selectedDoc.document_type}</Text>
                </View>

                {selectedDoc.document_type === 'photo' && (
                  <Image
                    source={{ uri: `data:image/jpeg;base64,${selectedDoc.file_data}` }}
                    style={styles.previewImage}
                    resizeMode="contain"
                  />
                )}

                {selectedDoc.status === 'pending' && (
                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={() => handleReview(selectedDoc, 'approved')}
                      disabled={reviewing}
                    >
                      {reviewing ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <MaterialIcons name="check" size={20} color="#FFF" />
                          <Text style={styles.actionButtonText}>Approve</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => handleReview(selectedDoc, 'rejected')}
                      disabled={reviewing}
                    >
                      {reviewing ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <MaterialIcons name="close" size={20} color="#FFF" />
                          <Text style={styles.actionButtonText}>Reject</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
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
  header: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterItem: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  picker: {
    height: 40,
  },
  content: {
    padding: 16,
  },
  documentCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  documentHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  documentInfo: {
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
  fileName: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    height: 32,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  reviewInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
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
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  previewImage: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    marginVertical: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
});