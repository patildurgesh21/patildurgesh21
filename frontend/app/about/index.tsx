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
          DayByDay is a scientifically-backed revision tracking app that uses the Ebbinghaus
          Forgetting Curve to optimize your study schedule. By spacing your revisions at optimal
          intervals, you can retain information longer and study more efficiently.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Features</Text>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Smart revision scheduling based on memory science</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Track memory retention with visual analytics</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Organize subjects and topics hierarchically</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Upload and attach study materials</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#51CF66" />
          <Text style={styles.featureText}>Local notifications for due revisions</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>The Science</Text>
        <Text style={styles.description}>
          The Ebbinghaus Forgetting Curve shows that we forget information exponentially over time.
          By reviewing material at calculated intervals (T+1, T+3, T+7, T+15, T+30, T+60 days),
          you can combat this forgetting and move information into long-term memory.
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