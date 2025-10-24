import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function NotificationsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [dailyReminder, setDailyReminder] = useState(false);
  const [revisionAlerts, setRevisionAlerts] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');

  useEffect(() => {
    checkNotificationPermission();
    loadSettings();
  }, []);

  const checkNotificationPermission = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionStatus(status);
      setNotificationsEnabled(status === 'granted');
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const dailyReminderSetting = await AsyncStorage.getItem('dailyReminder');
      const revisionAlertsSetting = await AsyncStorage.getItem('revisionAlerts');
      
      if (dailyReminderSetting !== null) setDailyReminder(dailyReminderSetting === 'true');
      if (revisionAlertsSetting !== null) setRevisionAlerts(revisionAlertsSetting === 'true');
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const requestPermission = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setPermissionStatus(status);
      setNotificationsEnabled(status === 'granted');
      
      if (status === 'granted') {
        Alert.alert('Success', 'Notifications enabled successfully!');
      } else {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings.'
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert('Error', 'Failed to request notification permissions');
    }
  };

  const toggleNotifications = async (value: boolean) => {
    if (value && permissionStatus !== 'granted') {
      await requestPermission();
    } else {
      setNotificationsEnabled(value);
      if (!value) {
        await Notifications.cancelAllScheduledNotificationsAsync();
        Alert.alert('Notifications Disabled', 'All scheduled notifications have been cancelled');
      }
    }
  };

  const toggleDailyReminder = async (value: boolean) => {
    try {
      setDailyReminder(value);
      await AsyncStorage.setItem('dailyReminder', value.toString());
      
      if (value && notificationsEnabled) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '📚 Daily Study Reminder',
            body: 'Check your revision schedule for today!',
            sound: true,
          },
          trigger: {
            hour: 9,
            minute: 0,
            repeats: true,
          },
        });
        Alert.alert('Success', 'Daily reminder set for 9:00 AM every day');
      } else if (!value) {
        await Notifications.cancelAllScheduledNotificationsAsync();
        Alert.alert('Disabled', 'Daily reminder has been turned off');
      }
    } catch (error) {
      console.error('Error toggling daily reminder:', error);
      Alert.alert('Error', 'Failed to set daily reminder');
    }
  };

  const toggleRevisionAlerts = async (value: boolean) => {
    try {
      setRevisionAlerts(value);
      await AsyncStorage.setItem('revisionAlerts', value.toString());
      Alert.alert(
        value ? 'Enabled' : 'Disabled',
        value
          ? 'You will receive alerts when topics are due for revision'
          : 'Revision alerts have been turned off'
      );
    } catch (error) {
      console.error('Error toggling revision alerts:', error);
    }
  };

  const testNotification = async () => {
    if (!notificationsEnabled) {
      Alert.alert('Enable Notifications', 'Please enable notifications first');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎯 Test Notification',
          body: 'Notifications are working! You will receive reminders for due revisions.',
          sound: true,
        },
        trigger: {
          seconds: 2,
        },
      });
      
      Alert.alert('Test Scheduled', 'You will receive a test notification in 2 seconds');
    } catch (error) {
      console.error('Error sending test notification:', error);
      Alert.alert('Error', 'Failed to send test notification');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="notifications" size={24} color="#2E8BC0" />
          <Text style={styles.sectionTitle}>Notification Settings</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Enable Notifications</Text>
            <Text style={styles.settingDescription}>
              {permissionStatus === 'granted'
                ? 'Notifications are enabled'
                : 'Allow app to send notifications'}
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: '#E0E0E0', true: '#2E8BC0' }}
            thumbColor={notificationsEnabled ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Daily Study Reminder</Text>
            <Text style={styles.settingDescription}>Remind me at 9:00 AM every day</Text>
          </View>
          <Switch
            value={dailyReminder}
            onValueChange={toggleDailyReminder}
            disabled={!notificationsEnabled}
            trackColor={{ false: '#E0E0E0', true: '#2E8BC0' }}
            thumbColor={dailyReminder ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Revision Alerts</Text>
            <Text style={styles.settingDescription}>Notify when topics are due for revision</Text>
          </View>
          <Switch
            value={revisionAlerts}
            onValueChange={toggleRevisionAlerts}
            disabled={!notificationsEnabled}
            trackColor={{ false: '#E0E0E0', true: '#2E8BC0' }}
            thumbColor={revisionAlerts ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.testButton, !notificationsEnabled && styles.testButtonDisabled]}
        onPress={testNotification}
        disabled={!notificationsEnabled}
      >
        <Ionicons name="flash" size={20} color="#fff" />
        <Text style={styles.testButtonText}>Send Test Notification</Text>
      </TouchableOpacity>

      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color="#2E8BC0" />
        <Text style={styles.infoText}>
          Enable notifications to receive timely reminders for your revision schedule based on the
          Ebbinghaus forgetting curve.
        </Text>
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
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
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
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 8,
  },
  testButton: {
    backgroundColor: '#2E8BC0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  testButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.5,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
});