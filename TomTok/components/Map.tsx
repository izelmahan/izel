import React from 'react';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { Place } from '../src/types';

type Props = {
  initialRegion: Region;
  places: Place[];
};

export default function Map({ initialRegion, places }: Props) {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={{ flex: 1 }}
      initialRegion={initialRegion}
      showsUserLocation
      followsUserLocation
    >
      {places.map((p) => (
        <Marker
          key={p.id}
          coordinate={p.location}
          title={p.name}
          description={`${p.category} • ${'₺'.repeat(p.priceLevel ?? 0) || '—'} • ${p.rating ?? '—'}★`}
        />
      ))}
    </MapView>
  );
}