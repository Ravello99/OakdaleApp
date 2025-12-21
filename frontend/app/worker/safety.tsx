import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { safetyService } from '../../src/services/safetyService';
import { siteService } from '../../src/services/siteService';
import { format } from 'date-fns';
import { Site, SafetyDocument } from '../../src/types';
import { Picker } from '@react-native-picker/picker';

export default function SafetyScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [documents, setDocuments] = useState<SafetyDocument[]>([]);
  const [showUploadOptions, setShowUploadOptions] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sitesRes, docsRes] = await Promise.all([
        siteService.getSites(),
        safetyService.getMyDocuments(),
      ]);
      
      setSites(sitesRes);
      if (sitesRes.length > 0 && !selectedSite) {
        setSelectedSite(sitesRes[0].id);
      }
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

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required');
      return false;
    }
    return true;
  };

  const requestMediaPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Media library permission is required');
      return false;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    setShowUploadOptions(false);

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      uploadDocument('photo', result.assets[0].base64, 'camera_photo.jpg');
    }
  };

  const handlePickImage = async () => {
    const hasPermission = await requestMediaPermission();
    if (!hasPermission) return;

    setShowUploadOptions(false);

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const fileName = result.assets[0].uri.split('/').pop() || 'photo.jpg';
      uploadDocument('photo', result.assets[0].base64, fileName);
    }
  };

  const handlePickDocument = async () => {
    setShowUploadOptions(false);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        // Read file as base64
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        const reader = new FileReader();
        
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          uploadDocument('pdf', base64, result.assets[0].name);
        };
        
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const uploadDocument = async (type: string, base64Data: string, fileName: string) => {
    if (!selectedSite) {
      Alert.alert('Error', 'Please select a site first');
      return;
    }

    setUploading(true);
    try {
      await safetyService.uploadDocument({
        site_id: selectedSite,
        document_type: type,
        file_data: base64Data,
        file_name: fileName,
        description: `Uploaded via mobile app`,
      });

      Alert.alert('Success', 'Document uploaded successfully!');
      loadData();
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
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
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Upload Section */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>Upload Safety Documentation</Text>
          
          {/* Site Selector */}
          {sites.length > 0 && (
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Select Site:</Text>
              <View style={styles.pickerWrapper}>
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
            </View>
          )}

          {/* Upload Options */}
          {showUploadOptions ? (
            <View style={styles.uploadOptions}>
              <TouchableOpacity style={styles.optionButton} onPress={handleTakePhoto}>
                <MaterialIcons name="camera-alt" size={32} color="#FF6B35" />
                <Text style={styles.optionText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.optionButton} onPress={handlePickImage}>
                <MaterialIcons name="photo-library" size={32} color="#FF6B35" />
                <Text style={styles.optionText}>Choose Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.optionButton} onPress={handlePickDocument}>
                <MaterialIcons name="picture-as-pdf" size={32} color="#FF6B35" />
                <Text style={styles.optionText}>Upload PDF</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.optionButton, styles.cancelButton]}
                onPress={() => setShowUploadOptions(false)}
              >
                <MaterialIcons name="close" size={32} color="#999" />
                <Text style={[styles.optionText, { color: '#999' }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.uploadButton, uploading && styles.buttonDisabled]}
              onPress={() => setShowUploadOptions(true)}
              disabled={uploading || !selectedSite}
            >
              {uploading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <MaterialIcons name="cloud-upload" size={24} color="#FFF" />
                  <Text style={styles.uploadButtonText}>Upload Document</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Documents List */}
        <View style={styles.documentsSection}>
          <Text style={styles.sectionTitle}>My Documents</Text>
          {documents.length > 0 ? (
            documents.map((doc) => (
              <View key={doc.id} style={styles.documentCard}>
                <View style={styles.documentHeader}>
                  <MaterialIcons
                    name={doc.document_type === 'pdf' ? 'picture-as-pdf' : 'image'}
                    size={32}
                    color="#FF6B35"
                  />
                  <View style={styles.documentInfo}>
                    <Text style={styles.documentName}>{doc.file_name}</Text>
                    <Text style={styles.documentSite}>{doc.site_name}</Text>
                    <Text style={styles.documentDate}>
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
                {doc.reviewed_by && (
                  <Text style={styles.reviewInfo}>Reviewed by: {doc.reviewed_by}</Text>
                )}
              </View>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <MaterialIcons name="folder-open" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No documents uploaded yet</Text>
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
  uploadSection: {
    padding: 16,
    backgroundColor: '#FFF',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  picker: {
    height: 50,
  },
  uploadOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 12,
  },
  optionButton: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B35',
    width: '45%',
  },
  cancelButton: {
    borderColor: '#E0E0E0',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B35',
    marginTop: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  uploadButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  documentsSection: {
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
    alignItems: 'flex-start',
  },
  documentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  documentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  documentSite: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  documentDate: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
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