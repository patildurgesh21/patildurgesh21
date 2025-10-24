import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import api from '../../utils/api';
import { format } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';

interface Topic {
  id: string;
  subjectId: string;
  name: string;
  studiedDate: string;
  confidenceLevel: number;
  notes: string;
  nextRevisionDate: string;
  memoryRetentionScore: number;
  subjectName: string;
}

export default function RevisionsScreen() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [dueTopics, setDueTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviseModalVisible, setReviseModalVisible] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [confidence, setConfidence] = useState(3);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await api.get('/api/topics');
      const allTopics = response.data;
      setTopics(allTopics);

      // Filter due topics
      const today = new Date();
      const due = allTopics.filter((topic: Topic) => {
        const revisionDate = new Date(topic.nextRevisionDate);
        return revisionDate <= today;
      });
      setDueTopics(due);
    } catch (error) {
      console.error('Error loading topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevise = (topic: Topic) => {
    setSelectedTopic(topic);
    setConfidence(3);
    setReviseModalVisible(true);
  };

  const submitRevision = async () => {
    if (!selectedTopic) return;

    try {
      await api.put(`/api/topics/${selectedTopic.id}/revise`, null, {
        params: { confidence },
      });
      setReviseModalVisible(false);
      loadTopics();
      Alert.alert('Success', 'Topic revised successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to revise topic');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E8BC0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Revision Schedule</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{dueTopics.length} Due</Text>
        </View>
      </View>

      {topics.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No topics yet</Text>
          <Text style={styles.emptySubtext}>Add topics to start tracking revisions</Text>
        </View>
      ) : (
        <FlatList
          data={topics}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isDue = new Date(item.nextRevisionDate) <= new Date();
            return (
              <TouchableOpacity 
                style={[styles.topicCard, isDue && styles.topicCardDue]}
                onPress={() => router.push(`/topic-details/${item.id}`)}
              >
                <View style={styles.topicHeader}>
                  <View style={styles.topicInfo}>
                    <Text style={styles.topicName}>{item.name}</Text>
                    <Text style={styles.topicSubject}>{item.subjectName}</Text>
                  </View>
                  <View style={styles.retentionBadge}>
                    <Text style={styles.retentionText}>{item.memoryRetentionScore.toFixed(0)}%</Text>
                  </View>
                </View>

                <View style={styles.topicMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar" size={16} color="#666" />
                    <Text style={styles.metaText}>
                      Next: {format(new Date(item.nextRevisionDate), 'MMM dd')}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={styles.metaText}>Confidence: {item.confidenceLevel}/5</Text>
                  </View>
                </View>

                {isDue && (
                  <TouchableOpacity 
                    style={styles.reviseButton} 
                    onPress={(e) => {
                      e.stopPropagation();
                      handleRevise(item);
                    }}
                  >
                    <Text style={styles.reviseButtonText}>Revise Now</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}

      <Modal visible={reviseModalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Revise Topic</Text>
            <Text style={styles.modalSubtitle}>{selectedTopic?.name}</Text>

            <Text style={styles.label}>How confident are you now?</Text>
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

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setReviseModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={submitRevision}>
                <Text style={styles.saveButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F9FC',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  badge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  topicCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  topicCardDue: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  topicInfo: {
    flex: 1,
  },
  topicName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  topicSubject: {
    fontSize: 14,
    color: '#2E8BC0',
    marginTop: 4,
  },
  retentionBadge: {
    backgroundColor: '#2E8BC0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  retentionText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  topicMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  reviseButton: {
    backgroundColor: '#51CF66',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  reviseButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#2E8BC0',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  confidenceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  confidenceButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confidenceButtonActive: {
    backgroundColor: '#2E8BC0',
  },
  confidenceText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  confidenceTextActive: {
    color: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#2E8BC0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
