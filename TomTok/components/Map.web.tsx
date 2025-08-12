import React from 'react';
import { View } from 'react-native';
import { Card } from 'react-native-paper';
import type { Place } from '../src/types';

// Keep the same props signature for platform resolution
export type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export default function MapWeb({}: { initialRegion: Region; places: Place[] }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Card mode="outlined" style={{ width: '90%' }}>
        <Card.Title title="Harita web'de desteklenmiyor" subtitle="Lütfen yerleri liste görünümünde inceleyin." />
      </Card>
    </View>
  );
}