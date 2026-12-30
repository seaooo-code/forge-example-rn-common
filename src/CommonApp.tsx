import React from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import moduleConfig from '../forge.module.json';

export default function CommonApp() {
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>COMMON</Text>
      </View>
      <Text style={styles.title}>Forge RN Common</Text>
      <Text style={styles.description}>
        Public React Native artifact for the Forge delivery contract.
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>Runtime</Text>
        <Text style={styles.value}>{moduleConfig.runtimeVersion}</Text>
        <Text style={styles.label}>Capability</Text>
        <Text style={styles.value}>commonApi {moduleConfig.provides.commonApi}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#173f35',
    borderRadius: 999,
    marginBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {color: '#9ef0d2', fontSize: 12, fontWeight: '700'},
  card: {
    backgroundColor: '#17211f',
    borderColor: '#2b3b37',
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 28,
    padding: 20,
    width: '100%',
  },
  description: {color: '#a8b5b1', fontSize: 17, lineHeight: 26},
  label: {color: '#71807c', fontSize: 12, marginBottom: 4, textTransform: 'uppercase'},
  screen: {backgroundColor: '#0c1311', flex: 1, justifyContent: 'center', padding: 28},
  title: {color: '#f5faf8', fontSize: 34, fontWeight: '700', marginBottom: 12},
  value: {color: '#dce8e4', fontSize: 17, marginBottom: 18},
});
