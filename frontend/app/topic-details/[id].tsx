import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import api from '../../utils/api';
import { format } from 'date-fns';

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
  attachments?: any[];
  revisionPattern?: number[];
}

export default function TopicDetailsScreen() {
  const { id } = useLocalSearchParams();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviseModalVisible, setReviseModalVisible] = useState(false);
  const [confidence, setConfidence] = useState(3);

  useEffect(() => {
    loadTopic();
  }, []);

  const loadTopic = async () => {
    try {
      const response = await api.get('/api/topics');
      const allTopics = response.data;
      const foundTopic = allTopics.find((t: Topic) => t.id === id);
      if (foundTopic) {
        console.log('Topic loaded:', foundTopic.name);
        console.log('Revision Pattern:', foundTopic.revisionPattern);
        setTopic(foundTopic);
        setConfidence(foundTopic.confidenceLevel);
      }
    } catch (error) {
      console.error('Error loading topic:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevise = async () => {
    try {
      await api.put(`/api/topics/${id}/revise`, null, {
        params: { confidence },
      });
      setReviseModalVisible(false);
      Alert.alert('Success', 'Topic revised successfully!', [
        {
          text: 'OK',
          onPress: () => loadTopic(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to revise topic');
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Topic', 'Are you sure you want to delete this topic?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/topics/${id}`);
            Alert.alert('Success', 'Topic deleted successfully', [
              {
                text: 'OK',
                onPress: () => router.back(),
              },
            ]);
          } catch (error) {
            Alert.alert('Error', 'Failed to delete topic');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E8BC0" />
      </View>
    );
  }

  if (!topic) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Topic not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isDue = new Date(topic.nextRevisionDate) <= new Date();
  const daysSinceStudied = Math.floor(
    (new Date().getTime() - new Date(topic.studiedDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Topic Details</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
          <Ionicons name="trash-outline" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainCard}>
          <View style={styles.titleSection}>
            <Text style={styles.topicName}>{topic.name}</Text>
            <View style={styles.subjectBadge}>
              <Ionicons name="book" size={16} color="#2E8BC0" />
              <Text style={styles.subjectText}>{topic.subjectName}</Text>
            </View>
          </View>

          {isDue && (
            <View style={styles.dueAlert}>
              <Ionicons name="alarm" size={24} color="#FF6B6B" />
              <Text style={styles.dueAlertText}>This topic is due for revision!</Text>
            </View>
          )}

          <View style={styles.retentionCard}>
            <Text style={styles.retentionLabel}>Memory Retention</Text>
            <Text style={styles.retentionScore}>{topic.memoryRetentionScore.toFixed(1)}%</Text>
            <View style={styles.retentionBar}>
              <View
                style={[
                  styles.retentionProgress,
                  { width: `${topic.memoryRetentionScore}%` },
                ]}
              />
            </View>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="calendar" size={20} color="#666" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Studied On</Text>
                  <Text style={styles.infoValue}>
                    {format(new Date(topic.studiedDate), 'MMM dd, yyyy')}
                  </Text>
                  <Text style={styles.infoSubtext}>{daysSinceStudied} days ago</Text>
                </View>
              </View>

              <View style={styles.infoItem}>
                <Ionicons name="refresh-circle" size={20} color="#666" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Next Revision</Text>
                  <Text style={styles.infoValue}>
                    {format(new Date(topic.nextRevisionDate), 'MMM dd, yyyy')}
                  </Text>
                  <Text style={[styles.infoSubtext, isDue && { color: '#FF6B6B' }]}>
                    {isDue ? 'Overdue' : 'Upcoming'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.confidenceSection}>
              <Text style={styles.confidenceLabel}>Confidence Level</Text>
              <View style={styles.confidenceStars}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <Ionicons
                    key={level}
                    name={level <= topic.confidenceLevel ? 'star' : 'star-outline'}
                    size={28}
                    color="#FFD700"
                  />
                ))}
              </View>
              <Text style={styles.confidenceText}>{topic.confidenceLevel} out of 5</Text>
            </View>
          </View>

          {topic.notes && (
            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{topic.notes}</Text>
            </View>
          )}

          {/* Debug: Show revision pattern status */}
          <View style={styles.debugSection}>
            <Text style={styles.debugText}>
              Debug: Has revisionPattern: {topic.revisionPattern ? 'YES' : 'NO'}
            </Text>
            {topic.revisionPattern && (
              <Text style={styles.debugText}>
                Pattern: {JSON.stringify(topic.revisionPattern)}
              </Text>
            )}
          </View>

          {topic.revisionPattern && topic.revisionPattern.length > 0 && (
            <View style={styles.revisionPatternSection}>
              <Text style={styles.revisionPatternLabel}>📅 Revision Schedule</Text>
              <Text style={styles.revisionPatternDescription}>
                Following {topic.revisionPattern.join('→')} day pattern
              </Text>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timelineContainer}>
                <View style={styles.timeline}>
                  {topic.revisionPattern.map((days: number, index: number) => {
                    const studyDate = new Date(topic.studiedDate);
                    const revisionDate = new Date(studyDate.getTime() + days * 24 * 60 * 60 * 1000);
                    const isPast = revisionDate < new Date();
                    const isNext = index === 0; // First revision is the next one
                    
                    return (
                      <View key={index} style={styles.timelineItem}>
                        {/* Connector Line */}
                        {index > 0 && (
                          <View style={[styles.connector, isPast && styles.connectorCompleted]} />
                        )}
                        
                        {/* Revision Box */}
                        <View style={[
                          styles.revisionBox,
                          isPast && styles.revisionBoxCompleted,
                          isNext && !isPast && styles.revisionBoxNext
                        ]}>
                          <View style={styles.revisionNumber}>
                            <Text style={[
                              styles.revisionNumberText,
                              isPast && styles.revisionNumberTextCompleted,
                              isNext && !isPast && styles.revisionNumberTextNext
                            ]}>
                              {index + 1}
                            </Text>
                          </View>
                          
                          <Text style={[
                            styles.revisionDays,
                            isPast && styles.revisionDaysCompleted,
                            isNext && !isPast && styles.revisionDaysNext
                          ]}>
                            Day {days}
                          </Text>
                          
                          <Text style={[
                            styles.revisionDate,
                            isPast && styles.revisionDateCompleted,
                            isNext && !isPast && styles.revisionDateNext
                          ]}>
                            {format(revisionDate, 'MMM dd')}
                          </Text>
                          
                          {isPast && (
                            <View style={styles.completedBadge}>
                              <Ionicons name="checkmark-circle" size={16} color="#51CF66" />
                            </View>
                          )}
                          
                          {isNext && !isPast && (
                            <View style={styles.nextBadge}>
                              <Ionicons name="alarm" size={16} color="#FF6B6B" />
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
              
              <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#51CF66" />
                  <Text style={styles.legendText}>Completed</Text>
                </View>
                <View style={styles.legendItem}>
                  <Ionicons name="alarm" size={16} color="#FF6B6B" />
                  <Text style={styles.legendText}>Next</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={styles.pendingDot} />
                  <Text style={styles.legendText}>Upcoming</Text>
                </View>
              </View>
            </View>
          )}

          {topic.attachments && topic.attachments.length > 0 && (
            <View style={styles.attachmentsSection}>
              <Text style={styles.attachmentsLabel}>Attachments ({topic.attachments.length})</Text>
              <View style={styles.attachmentsGrid}>
                {topic.attachments.map((file: any, index: number) => (
                  <TouchableOpacity key={index} style={styles.attachmentCard}>
                    <Ionicons
                      name={file.type === 'image' ? 'image' : 'document-text'}
                      size={32}
                      color="#2E8BC0"
                    />
                    <Text style={styles.attachmentFileName} numberOfLines={2}>
                      {file.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.reviseButton} onPress={() => setReviseModalVisible(true)}>
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.reviseButtonText}>Mark as Revised</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={reviseModalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Revise Topic</Text>
            <Text style={styles.modalSubtitle}>{topic.name}</Text>

            <Text style={styles.modalLabel}>How confident are you now?</Text>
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
                      styles.confidenceButtonText,
                      confidence === level && styles.confidenceButtonTextActive,
                    ]}
                  >
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setReviseModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleRevise}
              >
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
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#2E8BC0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContent: {
    padding: 16,
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  titleSection: {
    marginBottom: 16,
  },
  topicName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F4F8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  subjectText: {
    fontSize: 14,
    color: '#2E8BC0',
    fontWeight: '600',
  },
  dueAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF5F5',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    marginBottom: 16,
  },
  dueAlertText: {
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  retentionCard: {
    backgroundColor: '#F6F9FC',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  retentionLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  retentionScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2E8BC0',
    marginBottom: 12,
  },
  retentionBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  retentionProgress: {
    height: '100%',
    backgroundColor: '#2E8BC0',
  },
  infoSection: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F6F9FC',
    padding: 16,
    borderRadius: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  infoSubtext: {
    fontSize: 12,
    color: '#666',
  },
  confidenceSection: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  confidenceStars: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  notesSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  notesLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  debugSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#FFF9E6',
    padding: 16,
    borderRadius: 8,
  },
  debugText: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  revisionPatternSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  revisionPatternLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  revisionPatternDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  timelineContainer: {
    marginVertical: 16,
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connector: {
    width: 40,
    height: 3,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 4,
  },
  connectorCompleted: {
    backgroundColor: '#51CF66',
  },
  revisionBox: {
    width: 100,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  revisionBoxCompleted: {
    borderColor: '#51CF66',
    backgroundColor: '#F0FFF4',
  },
  revisionBoxNext: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  revisionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  revisionNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  revisionNumberTextCompleted: {
    color: '#51CF66',
  },
  revisionNumberTextNext: {
    color: '#FF6B6B',
  },
  revisionDays: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  revisionDaysCompleted: {
    color: '#51CF66',
  },
  revisionDaysNext: {
    color: '#FF6B6B',
  },
  revisionDate: {
    fontSize: 12,
    color: '#666',
  },
  revisionDateCompleted: {
    color: '#51CF66',
  },
  revisionDateNext: {
    color: '#FF6B6B',
  },
  completedBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  nextBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  pendingDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  attachmentsSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  attachmentsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  attachmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  attachmentCard: {
    width: '48%',
    backgroundColor: '#F6F9FC',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  attachmentFileName: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  reviseButton: {
    backgroundColor: '#51CF66',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },
  reviseButtonText: {
    color: '#fff',
    fontSize: 16,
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
  modalLabel: {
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
  confidenceButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  confidenceButtonTextActive: {
    color: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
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