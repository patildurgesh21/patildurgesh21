import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function AboutScreen() {
  const openLink = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>About</Text>
      </View>

      <View style={styles.logoSection}>
        <View style={styles.logoCircle}>
          <Ionicons name="calendar" size={60} color="#2E8BC0" />
        </View>
        <Text style={styles.appName}>DayByDay</Text>
        <Text style={styles.tagline}>Master your memory, one day at a time</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About DayByDay</Text>
        <Text style={styles.description}>
          DayByDay uses the scientifically-proven Ebbinghaus Forgetting Curve (1885) and SM-2 
          inspired spaced repetition to optimize your study schedule. By reviewing material at 
          calculated intervals (1→3→7→15→30→60 days), you combat memory decay and achieve 
          long-term retention with minimal effort.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Features</Text>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Authentic Ebbinghaus Forgetting Curve (R = e^(-t/S))</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>SM-2 inspired spaced repetition intervals</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Confidence-based easiness factor adjustment</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Real-time memory retention tracking</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Upload and attach study materials</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Smart notifications for optimal review timing</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>The Science</Text>
        <Text style={styles.description}>
          <Text style={{fontWeight: 'bold'}}>Ebbinghaus Forgetting Curve (1885):{'\n'}</Text>
          Memory retention follows the formula R = e^(-t/S), where retention decreases 
          exponentially over time. Without review, we forget up to 50% of new information 
          within 24 hours.{'\n\n'}
          
          <Text style={{fontWeight: 'bold'}}>Spaced Repetition (SM-2 Algorithm):{'\n'}</Text>
          By reviewing at scientifically-proven intervals (1, 3, 7, 15, 30, 60 days), 
          each successful review strengthens the memory trace and extends its lifespan. 
          This technique achieves 89-92% retention rates with minimal reviews.{'\n\n'}
          
          <Text style={{fontWeight: 'bold'}}>Confidence as Easiness Factor:{'\n'}</Text>
          Your confidence level (1-5) adjusts the review schedule. Higher confidence means 
          stronger initial encoding, allowing longer intervals between reviews.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Developer</Text>
        <Text style={styles.description}>Built with ❤️ using React Native & Expo</Text>
      </View>

      <View style={styles.linksSection}>
        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="mail" size={20} color="#2E8BC0" />
          <Text style={styles.linkText}>Contact Support</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="star" size={20} color="#2E8BC0" />
          <Text style={styles.linkText}>Rate This App</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="shield-checkmark" size={20} color="#2E8BC0" />
          <Text style={styles.linkText}>Privacy Policy</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="document-text" size={20} color="#2E8BC0" />
          <Text style={styles.linkText}>Terms of Service</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.copyright}>© 2025 DayByDay. All rights reserved.</Text>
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
  logoSection: {
    alignItems: 'center',
    padding: 32,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F4F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2E8BC0',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  version: {
    fontSize: 14,
    color: '#999',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    color: '#666',
  },
  linksSection: {
    margin: 16,
    gap: 12,
  },
  linkButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  linkText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  copyright: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    padding: 24,
  },
});