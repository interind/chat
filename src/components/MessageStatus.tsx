import React from 'react';
import { Text, StyleSheet } from 'react-native';

interface Props {
  status?: 'sent' | 'delivered' | 'read';
}

export function MessageStatus({ status }: Props) {
  if (status === 'sent') {
    return <Text style={styles.status}>✓</Text>;
  }
  if (status === 'delivered') {
    return <Text style={styles.status}>✓✓</Text>;
  }
  if (status === 'read') {
    return <Text style={styles.statusRead}>✓✓</Text>;
  }
  return null;
}

const styles = StyleSheet.create({
  status: {
    fontSize: 11,
    color: '#999',
    marginLeft: 4,
  },
  statusRead: {
    fontSize: 11,
    color: '#4FC3F7',
    marginLeft: 4,
  },
});
