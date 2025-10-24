import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../utils/api';

interface Subject {
  id: string;
  name: string;
}

export default function AddTopicScreen() {
  const params = useLocalSearchParams();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [topicName, setTopicName] = useState('');
  const [studiedDate, setStudiedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [confidence, setConfidence] = useState(3);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);

  useEffect(() => {
    loadSubjects();
    if (params.subjectId) {
      setSelectedSubject(params.subjectId as string);
    }
  }, []);

  const loadSubjects = async () => {
    try {
      const response = await api.get('/api/subjects');
      setSubjects(response.data);
      if (response.data.length > 0 && !selectedSubject) {
        setSelectedSubject(response.data[0].id);
      }
    } catch (error) {
      console.error('Error loading subjects:', error);
    }
  };

  const handleSubmit = async () => {
    if (!topicName.trim()) {
      Alert.alert('Error', 'Please enter a topic name');
      return;
    }

    if (!selectedSubject) {
      Alert.alert('Error', 'Please select a subject');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/topics', {
        subjectId: selectedSubject,
        name: topicName,
        studiedDate: studiedDate.toISOString(),
        confidenceLevel: confidence,
        notes: notes,
        level: 0,
        attachments: attachments,
      });

      Alert.alert('Success', 'Topic added successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add topic');
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStudiedDate(selectedDate);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>Add New Topic</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Subject</Text>
          <View style={styles.subjectList}>
            {subjects.map((subject) => (
              <TouchableOpacity
                key={subject.id}
                style={[
                  styles.subjectChip,
                  selectedSubject === subject.id && styles.subjectChipActive,
                ]}
                onPress={() => setSelectedSubject(subject.id)}
              >
                <Text
                  style={[
                    styles.subjectChipText,
                    selectedSubject === subject.id && styles.subjectChipTextActive,
                  ]}
                >
                  {subject.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Topic Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Photosynthesis"
            value={topicName}
            onChangeText={setTopicName}
          />

          <Text style={styles.label}>Date Studied</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={20} color="#2E8BC0" />
            <Text style={styles.dateText}>
              {studiedDate.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={studiedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}

          <Text style={styles.label}>Confidence Level</Text>
          <View style={styles.confidenceContainer}>
            {[1, 2, 3, 4, 5].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.confidenceButton,
                  confidence === level && styles.confidenceButtonActive,
                ]}
                onPress={() => setConfidence(level)}
              >
                <Text
                  style={[
                    styles.confidenceText,
                    confidence === level && styles.confidenceTextActive,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.confidenceDescription}>
            1 = Barely remember, 5 = Completely confident
          </Text>

          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add any notes or key points..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Attachments (Optional)</Text>
          <View style={styles.attachmentButtons}>
            <TouchableOpacity
              style={styles.attachButton}
              onPress={async () => {
                const { pickImage } = require('./upload-functions');
                const image = await pickImage();
                if (image) {
                  setAttachments([...attachments, image]);
                  Alert.alert('Success', 'Image added');
                }
              }}
            >
              <Ionicons name="image" size={20} color="#2E8BC0" />
              <Text style={styles.attachButtonText}>Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.attachButton}
              onPress={async () => {
                const { pickDocument } = require('./upload-functions');
                const doc = await pickDocument();
                if (doc) {
                  setAttachments([...attachments, doc]);
                  Alert.alert('Success', 'Document added');
                }
              }}
            >
              <Ionicons name="document" size={20} color="#2E8BC0" />
              <Text style={styles.attachButtonText}>Document</Text>
            </TouchableOpacity>
          </View>

          {attachments.length > 0 && (
            <View style={styles.attachmentsList}>
              {attachments.map((file, index) => (
                <View key={index} style={styles.attachmentItem}>
                  <Ionicons
                    name={file.type === 'image' ? 'image' : 'document'}
                    size={16}
                    color="#2E8BC0"
                  />
                  <Text style={styles.attachmentName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <TouchableOpacity onPress={() => setAttachments(attachments.filter((_, i) => i !== index))}>
                    <Ionicons name="close-circle" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Adding...' : 'Add Topic'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F9FC',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    padding: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    minHeight: 100,
  },
  subjectList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  subjectChip: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  subjectChipActive: {
    backgroundColor: '#2E8BC0',
    borderColor: '#2E8BC0',
  },
  subjectChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  subjectChipTextActive: {
    color: '#fff',
  },
  dateButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  confidenceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  confidenceButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confidenceButtonActive: {
    backgroundColor: '#2E8BC0',
    borderColor: '#2E8BC0',
  },
  confidenceText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
  },
  confidenceTextActive: {
    color: '#fff',
  },
  confidenceDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 16,
    textAlign: 'center',
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  attachButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#2E8BC0',
    borderRadius: 8,
    paddingVertical: 12,
  },
  attachButtonText: {
    fontSize: 14,
    color: '#2E8BC0',
    fontWeight: '600',
  },
  attachmentsList: {
    marginBottom: 16,
    gap: 8,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F9FC',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  attachmentName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  submitButton: {
    backgroundColor: '#2E8BC0',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
