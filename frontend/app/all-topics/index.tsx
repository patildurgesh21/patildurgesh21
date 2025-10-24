import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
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

export default function AllTopicsScreen() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await api.get('/api/topics');
      setTopics(response.data);
    } catch (error) {
      console.error('Error loading topics:', error);
    } finally {
      setLoading(false);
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>All Topics</Text>
          <Text style={styles.subtitle}>{topics.length} total</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-topic')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {topics.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No topics yet</Text>
          <Text style={styles.emptySubtext}>Add your first topic to start tracking</Text>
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
                    <View style={styles.subjectBadge}>
                      <Ionicons name="book" size={12} color="#2E8BC0" />
                      <Text style={styles.subjectText}>{item.subjectName}</Text>
                    </View>
                  </View>
                  <View style={styles.retentionBadge}>
                    <Text style={styles.retentionText}>{item.memoryRetentionScore.toFixed(0)}%</Text>
                  </View>
                </View>

                <View style={styles.topicMeta}>
                  <View style={styles.metaRow}>
                    <Ionicons name="calendar" size={14} color="#666" />
                    <Text style={styles.metaText}>
                      Studied: {format(new Date(item.studiedDate), 'MMM dd, yyyy')}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="refresh" size={14} color="#666" />
                    <Text style={styles.metaText}>
                      Next: {format(new Date(item.nextRevisionDate), 'MMM dd, yyyy')}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={styles.metaText}>Confidence: {item.confidenceLevel}/5</Text>
                  </View>
                </View>

                {isDue && (
                  <View style={styles.dueTag}>
                    <Ionicons name="alarm" size={14} color="#FF6B6B" />
                    <Text style={styles.dueTagText}>Due for revision</Text>
                  </View>
                )}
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
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  subjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F4F8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  subjectText: {
    fontSize: 11,
    color: '#2E8BC0',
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
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  dueTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#FFE0E0',
  },
  dueTagText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
  },
});