import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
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
}

interface Subject {
  id: string;
  name: string;
  createdAt: string;
  topicCount: number;
}

export default function SubjectDetailsScreen() {
  const { id, name } = useLocalSearchParams();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await api.get(`/api/topics?subject_id=${id}`);
      setTopics(response.data);
    } catch (error) {
      console.error('Error loading topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTopic = (topicId: string) => {
    Alert.alert('Delete Topic', 'Are you sure you want to delete this topic?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/topics/${topicId}`);
            loadTopics();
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{name}</Text>
          <Text style={styles.subtitle}>{topics.length} topics</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push(`/add-topic?subjectId=${id}`)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {topics.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No topics yet</Text>
          <Text style={styles.emptySubtext}>Add your first topic to start tracking</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push(`/add-topic?subjectId=${id}`)}
          >
            <Text style={styles.emptyButtonText}>Add Topic</Text>
          </TouchableOpacity>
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
                    {isDue && (
                      <View style={styles.dueTag}>
                        <Ionicons name="alarm" size={12} color="#FF6B6B" />
                        <Text style={styles.dueTagText}>Due for revision</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.retentionBadge}>
                    <Text style={styles.retentionText}>{item.memoryRetentionScore.toFixed(0)}%</Text>
                  </View>
                </View>

                <View style={styles.topicMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar" size={16} color="#666" />
                    <Text style={styles.metaText}>
                      Studied: {format(new Date(item.studiedDate), 'MMM dd, yyyy')}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={styles.metaText}>Confidence: {item.confidenceLevel}/5</Text>
                  </View>
                </View>

                <View style={styles.metaItem}>
                  <Ionicons name="refresh" size={16} color="#666" />
                  <Text style={styles.metaText}>
                    Next: {format(new Date(item.nextRevisionDate), 'MMM dd, yyyy')}
                  </Text>
                </View>

                <View style={styles.topicActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      router.push(`/topic-details/${item.id}`);
                    }}
                  >
                    <Ionicons name="eye" size={18} color="#2E8BC0" />
                    <Text style={styles.actionText}>View</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleDeleteTopic(item.id);
                    }}
                  >
                    <Ionicons name="trash" size={18} color="#FF6B6B" />
                    <Text style={[styles.actionText, { color: '#FF6B6B' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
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
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#2E8BC0',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#2E8BC0',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 24,
  },
  emptyButtonText: {
    color: '#fff',
    fontWeight: '600',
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
    backgroundColor: '#FFF5F5',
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
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  dueTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  dueTagText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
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
    gap: 8,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#666',
  },
  topicActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F6F9FC',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E8BC0',
  },
});