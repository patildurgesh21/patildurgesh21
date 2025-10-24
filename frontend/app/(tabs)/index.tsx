import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { router } from 'expo-router';

interface DashboardData {
  totalSubjects: number;
  totalTopics: number;
  pendingRevisionsToday: number;
  averageRetention: number;
  recentTopics: any[];
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get('/api/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E8BC0" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name}!</Text>
        <Text style={styles.subtitle}>Track your learning journey</Text>
      </View>

      <View style={styles.statsGrid}>
        <TouchableOpacity 
          style={[styles.statCard, { backgroundColor: '#2E8BC0' }]}
          onPress={() => router.push('/(tabs)/subjects')}
        >
          <Ionicons name="book" size={32} color="#fff" />
          <Text style={styles.statNumber}>{data?.totalSubjects || 0}</Text>
          <Text style={styles.statLabel}>Subjects</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.statCard, { backgroundColor: '#145DA0' }]}
          onPress={() => router.push('/all-topics')}
        >
          <Ionicons name="list" size={32} color="#fff" />
          <Text style={styles.statNumber}>{data?.totalTopics || 0}</Text>
          <Text style={styles.statLabel}>Topics</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.statCard, { backgroundColor: '#FF6B6B' }]}
          onPress={() => router.push('/(tabs)/revisions')}
        >
          <Ionicons name="alarm" size={32} color="#fff" />
          <Text style={styles.statNumber}>{data?.pendingRevisionsToday || 0}</Text>
          <Text style={styles.statLabel}>Due Today</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.statCard, { backgroundColor: '#51CF66' }]}
          onPress={() => router.push('/(tabs)/analytics')}
        >
          <Ionicons name="trending-up" size={32} color="#fff" />
          <Text style={styles.statNumber}>{data?.averageRetention?.toFixed(0) || 0}%</Text>
          <Text style={styles.statLabel}>Avg Retention</Text>
        </TouchableOpacity>
      </View>

      {data?.recentTopics && data.recentTopics.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Topics</Text>
          {data.recentTopics.map((topic) => (
            <TouchableOpacity 
              key={topic.id} 
              style={styles.topicCard}
              onPress={() => router.push(`/topic-details/${topic.id}`)}
            >
              <View style={styles.topicHeader}>
                <Text style={styles.topicName}>{topic.name}</Text>
                <View style={styles.retentionBadge}>
                  <Text style={styles.retentionText}>{topic.memoryRetentionScore.toFixed(0)}%</Text>
                </View>
              </View>
              <Text style={styles.topicSubject}>{topic.subjectName}</Text>
              <Text style={styles.topicDate}>
                Next Revision: {format(new Date(topic.nextRevisionDate), 'MMM dd, yyyy')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.motivationalCard}>
        <Ionicons name="trophy" size={40} color="#FFD700" />
        <Text style={styles.motivationalText}>
          "Success is the sum of small efforts repeated day in and day out."
        </Text>
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-topic')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </ScrollView>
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
    backgroundColor: '#F6F9FC',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  topicCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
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
  topicSubject: {
    fontSize: 14,
    color: '#2E8BC0',
    marginBottom: 4,
  },
  topicDate: {
    fontSize: 12,
    color: '#666',
  },
  motivationalCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 16,
    padding: 24,
    margin: 24,
    alignItems: 'center',
  },
  motivationalText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2E8BC0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
