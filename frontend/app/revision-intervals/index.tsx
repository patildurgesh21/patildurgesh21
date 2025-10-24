import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import api from '../../utils/api';

export default function RevisionIntervalsScreen() {
  const [useCustomIntervals, setUseCustomIntervals] = useState(false);
  const [intervals, setIntervals] = useState<string[]>(['1', '3', '7', '15', '30', '60']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await api.get('/api/settings');
      setUseCustomIntervals(response.data.useCustomIntervals);
      setIntervals(response.data.customIntervals.map((i: number) => i.toString()));
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const addInterval = () => {
    setIntervals([...intervals, '']);
  };

  const removeInterval = (index: number) => {
    if (intervals.length <= 2) {
      Alert.alert('Minimum Intervals', 'You must have at least 2 intervals');
      return;
    }
    const newIntervals = intervals.filter((_, i) => i !== index);
    setIntervals(newIntervals);
  };

  const updateInterval = (index: number, value: string) => {
    const newIntervals = [...intervals];
    newIntervals[index] = value;
    setIntervals(newIntervals);
  };

  const saveSettings = async () => {
    // Validate intervals
    const numericIntervals = intervals
      .filter(i => i.trim() !== '')
      .map(i => parseInt(i, 10));

    if (numericIntervals.some(isNaN)) {
      Alert.alert('Invalid Input', 'All intervals must be valid numbers');
      return;
    }

    if (numericIntervals.some(i => i <= 0)) {
      Alert.alert('Invalid Input', 'All intervals must be positive numbers');
      return;
    }

    if (numericIntervals.length < 2) {
      Alert.alert('Minimum Intervals', 'You must have at least 2 intervals');
      return;
    }

    try {
      await api.put('/api/settings', {
        customIntervals: numericIntervals,
        useCustomIntervals,
      });
      Alert.alert('Success', 'Revision intervals updated successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update settings');
    }
  };

  const resetToDefault = () => {
    Alert.alert(
      'Reset to Default',
      'This will reset intervals to SM-2 standard (1, 3, 7, 15, 30, 60 days)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: () => {
            setIntervals(['1', '3', '7', '15', '30', '60']);
            setUseCustomIntervals(false);
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Revision Intervals</Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color="#2E8BC0" />
        <Text style={styles.infoText}>
          Customize when you want to revise topics. Default SM-2 intervals (1→3→7→15→30→60 days)
          are scientifically proven for optimal retention.
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Use Custom Intervals</Text>
            <Text style={styles.settingDescription}>
              {useCustomIntervals
                ? 'Using your custom revision schedule'
                : 'Using standard SM-2 intervals'}
            </Text>
          </View>
          <Switch
            value={useCustomIntervals}
            onValueChange={setUseCustomIntervals}
            trackColor={{ false: '#E0E0E0', true: '#2E8BC0' }}
            thumbColor={useCustomIntervals ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Revision Schedule (Days)</Text>
        <Text style={styles.sectionDescription}>
          Set the number of days after studying when you want to revise.
        </Text>

        {intervals.map((interval, index) => (
          <View key={index} style={styles.intervalRow}>
            <View style={styles.intervalNumber}>
              <Text style={styles.intervalNumberText}>{index + 1}</Text>
            </View>
            <TextInput
              style={styles.intervalInput}
              value={interval}
              onChangeText={(value) => updateInterval(index, value)}
              keyboardType="number-pad"
              placeholder="Days"
              editable={useCustomIntervals}
            />
            <Text style={styles.daysLabel}>days</Text>
            {useCustomIntervals && intervals.length > 2 && (
              <TouchableOpacity onPress={() => removeInterval(index)} style={styles.removeButton}>
                <Ionicons name="close-circle" size={24} color="#FF6B6B" />
              </TouchableOpacity>
            )}
          </View>
        ))}

        {useCustomIntervals && (
          <TouchableOpacity style={styles.addButton} onPress={addInterval}>
            <Ionicons name="add-circle" size={24} color="#2E8BC0" />
            <Text style={styles.addButtonText}>Add Interval</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.exampleCard}>
        <Text style={styles.exampleTitle}>Example Schedule</Text>
        <Text style={styles.exampleText}>
          With intervals: {intervals.filter(i => i.trim()).join(' → ')} days
        </Text>
        <Text style={styles.exampleSubtext}>
          You'll revise a topic {intervals.filter(i => i.trim()).length} times over{' '}
          {intervals.filter(i => i.trim()).slice(-1)[0] || 60} days
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.button, styles.resetButton]} onPress={resetToDefault}>
          <Text style={styles.resetButtonText}>Reset to Default</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={saveSettings}>
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F9FC',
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
  infoCard: {
    backgroundColor: '#E8F4F8',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    flexDirection: 'row',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#2E8BC0',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  intervalNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2E8BC0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  intervalNumberText: {
    color: '#fff',
    fontWeight: '600',
  },
  intervalInput: {
    flex: 1,
    backgroundColor: '#F6F9FC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  daysLabel: {
    fontSize: 14,
    color: '#666',
  },
  removeButton: {
    padding: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    marginTop: 8,
  },
  addButtonText: {
    fontSize: 16,
    color: '#2E8BC0',
    fontWeight: '600',
  },
  exampleCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 16,
    margin: 16,
  },
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  exampleSubtext: {
    fontSize: 12,
    color: '#999',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#E0E0E0',
  },
  resetButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2E8BC0',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
