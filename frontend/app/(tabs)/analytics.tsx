import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-gifted-charts';
import api from '../../utils/api';

interface Topic {
  id: string;
  subjectId: string;
  name: string;
  studiedDate: string;
  memoryRetentionScore: number;
  subjectName: string;
}

export default function AnalyticsScreen() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await api.get('/api/topics');
      setTopics(response.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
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

  // Prepare retention trend data
  const retentionData = topics
    .sort((a, b) => new Date(a.studiedDate).getTime() - new Date(b.studiedDate).getTime())
    .slice(-10)
    .map((topic, index) => ({
      value: topic.memoryRetentionScore,
      label: `T${index + 1}`,
      dataPointText: `${topic.memoryRetentionScore.toFixed(0)}%`,
    }));

  // Prepare subject distribution data
  const subjectCounts: { [key: string]: number } = {};
  topics.forEach((topic) => {
    subjectCounts[topic.subjectName] = (subjectCounts[topic.subjectName] || 0) + 1;
  });

  const subjectData = Object.entries(subjectCounts).map(([subject, count]) => ({
    value: count,
    label: subject.substring(0, 8),
    frontColor: '#2E8BC0',
  }));

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
      </View>

      {topics.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No data yet</Text>
          <Text style={styles.emptySubtext}>Start adding topics to see analytics</Text>
        </View>
      ) : (
        <>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Memory Retention Trend</Text>
            <Text style={styles.chartSubtitle}>Last 10 topics studied</Text>
            {retentionData.length > 0 && (
              <LineChart
                data={retentionData}
                width={screenWidth - 80}
                height={220}
                spacing={40}
                initialSpacing={20}
                color="#2E8BC0"
                thickness={3}
                startFillColor="rgba(46, 139, 192, 0.3)"
                endFillColor="rgba(46, 139, 192, 0.01)"
                startOpacity={0.9}
                endOpacity={0.2}
                areaChart
                hideDataPoints={false}
                dataPointsColor="#2E8BC0"
                dataPointsRadius={4}
                textColor="#666"
                textFontSize={12}
                yAxisTextStyle={{ color: '#666' }}
                xAxisLabelTextStyle={{ color: '#666' }}
                maxValue={100}
                noOfSections={4}
                yAxisOffset={0}
              />
            )}
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Topics per Subject</Text>
            <Text style={styles.chartSubtitle}>Distribution across subjects</Text>
            {subjectData.length > 0 && (
              <BarChart
                data={subjectData}
                width={screenWidth - 100}
                height={220}
                barWidth={40}
                spacing={30}
                roundedTop
                xAxisThickness={0}
                yAxisThickness={0}
                yAxisTextStyle={{ color: '#666' }}
                noOfSections={4}
                maxValue={Math.max(...subjectData.map((d) => d.value)) + 2}
              />
            )}
          </View>

          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Study Statistics</Text>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Total Topics</Text>
              <Text style={styles.statValue}>{topics.length}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Average Retention</Text>
              <Text style={styles.statValue}>
                {(topics.reduce((sum, t) => sum + t.memoryRetentionScore, 0) / topics.length).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Highest Retention</Text>
              <Text style={styles.statValue}>
                {Math.max(...topics.map((t) => t.memoryRetentionScore)).toFixed(0)}%
              </Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Lowest Retention</Text>
              <Text style={styles.statValue}>
                {Math.min(...topics.map((t) => t.memoryRetentionScore)).toFixed(0)}%
              </Text>
            </View>
          </View>
        </>
      )}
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
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  statLabel: {
    fontSize: 16,
    color: '#666',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E8BC0',
  },
});
