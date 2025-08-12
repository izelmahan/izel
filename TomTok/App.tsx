import { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, View, FlatList, Linking } from 'react-native';
import * as Location from 'expo-location';
import { MD3LightTheme as DefaultTheme, PaperProvider, Appbar, Searchbar, Card, Text, ActivityIndicator, IconButton, Avatar, Button, Chip } from 'react-native-paper';
import Map from './components/Map';
import type { Coordinates, Place } from './src/types';

type PlaceCategory = Place['category'];

const ORANGE = '#FF6B00';
const ORANGE_DARK = '#E85D00';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: ORANGE,
    secondary: ORANGE_DARK,
    outline: '#FFD8B8',
    surface: '#fff9f3',
  },
  roundness: 10,
};

const MOCK_PLACES: Place[] = [
  {
    id: '1',
    name: 'Kahve Noktası',
    category: 'cafe',
    priceLevel: 2,
    rating: 4.5,
    distanceMeters: 180,
    location: { latitude: 41.0082, longitude: 28.9784 },
    address: 'İstiklal Cd. No:123, Beyoğlu',
    url: 'https://maps.google.com',
  },
  {
    id: '2',
    name: 'Anadolu Sofrası',
    category: 'yemek',
    priceLevel: 3,
    rating: 4.3,
    distanceMeters: 420,
    location: { latitude: 41.0092, longitude: 28.9764 },
    address: 'Cumhuriyet Mh. 45/A',
  },
  {
    id: '3',
    name: 'Sütlü Tatlılar',
    category: 'tatlıcı',
    priceLevel: 2,
    rating: 4.7,
    distanceMeters: 260,
    location: { latitude: 41.0069, longitude: 28.9794 },
    address: 'Galata Kule Sk. No:5',
  },
  {
    id: '4',
    name: 'Deniz Restoran',
    category: 'restoran',
    priceLevel: 4,
    rating: 4.6,
    distanceMeters: 950,
    location: { latitude: 41.012, longitude: 28.98 },
    address: 'Karaköy Sahil',
  },
];

function formatDistance(meters?: number): string {
  if (!meters && meters !== 0) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function priceToSymbols(level?: number): string {
  if (!level) return '—';
  return '₺'.repeat(level);
}

export default function App() {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'list' | 'map'>('list');
  const [category, setCategory] = useState<'all' | PlaceCategory>('all');
  const [maxPrice, setMaxPrice] = useState<1 | 2 | 3 | 4 | undefined>();

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        setLoading(false);
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = position.coords;
      setCoords({ latitude, longitude });
      setLoading(false);
    })();
  }, []);

  const filteredPlaces = useMemo(() => {
    let results = [...MOCK_PLACES];
    if (coords) {
      results = results.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
    }
    if (category !== 'all') {
      results = results.filter((p) => p.category === category);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter((p) => p.name.toLowerCase().includes(q) || (p.address ?? '').toLowerCase().includes(q));
    }
    if (maxPrice) {
      results = results.filter((p) => (p.priceLevel ?? 4) <= maxPrice);
    }
    return results;
  }, [coords, query, category, maxPrice]);

  const initialRegion = useMemo(() => {
    const base = coords ?? { latitude: 41.0082, longitude: 28.9784 };
    return {
      ...base,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    } as any;
  }, [coords]);

  const LeftAction = (props: { size: number }) => (
    <Avatar.Icon {...props} icon="silverware-fork-knife" color="#fff" style={{ backgroundColor: ORANGE }} />
  );

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.surface }}>
        <Appbar.Header mode="small" elevated>
          <Appbar.Content title="TomTok" titleStyle={{ fontWeight: '700', color: ORANGE }} />
          <IconButton icon={mode === 'map' ? 'format-list-bulleted' : 'map'} onPress={() => setMode(mode === 'map' ? 'list' : 'map')} accessibilityLabel="Görünümü değiştir" />
        </Appbar.Header>

        <View style={{ paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}>
          <Searchbar
            placeholder="Yakınlarda ara (ör. cafe, tatlı)"
            value={query}
            onChangeText={setQuery}
            style={{ backgroundColor: 'white' }}
            inputStyle={{ fontSize: 16 }}
          />

          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip selected={category === 'all'} onPress={() => setCategory('all')} icon="select-all">Hepsi</Chip>
            <Chip selected={category === 'cafe'} onPress={() => setCategory('cafe')} icon="coffee">Cafe</Chip>
            <Chip selected={category === 'restoran'} onPress={() => setCategory('restoran')} icon="food">Restoran</Chip>
            <Chip selected={category === 'tatlıcı'} onPress={() => setCategory('tatlıcı')} icon="cupcake">Tatlıcı</Chip>
            <Chip selected={category === 'yemek'} onPress={() => setCategory('yemek')} icon="silverware-fork-knife">Yemek</Chip>
            <Chip selected={!!maxPrice} onPress={() => setMaxPrice(maxPrice ? undefined : 2)} icon="cash">Bütçe {maxPrice ? `≤ ${priceToSymbols(maxPrice)}` : ''}</Chip>
          </View>

          {permissionDenied && (
            <Card mode="outlined">
              <Card.Title
                title="Konum izni gerekli"
                subtitle="Yakındakileri göstermek için konum iznine ihtiyaç var."
                left={LeftAction}
              />
              <Card.Actions>
                <Button onPress={() => Location.requestForegroundPermissionsAsync()}>İzin ver</Button>
              </Card.Actions>
            </Card>
          )}
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator animating color={ORANGE} />
            <Text style={{ marginTop: 8 }}>Yükleniyor…</Text>
          </View>
        ) : mode === 'map' ? (
          <Map initialRegion={initialRegion as any} places={filteredPlaces} />
        ) : (
          <FlatList
            data={filteredPlaces}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
            renderItem={({ item }) => (
              <Card mode="elevated" style={{ marginBottom: 12 }}>
                <Card.Title
                  title={item.name}
                  subtitle={`${item.category} • ${priceToSymbols(item.priceLevel)} • ${item.rating ?? '—'}★ • ${formatDistance(item.distanceMeters)}`}
                  left={(props) => <Avatar.Icon {...props} icon={
                    item.category === 'cafe' ? 'coffee' :
                    item.category === 'tatlıcı' ? 'cupcake' :
                    item.category === 'restoran' ? 'food' : 'silverware-fork-knife'
                  } style={{ backgroundColor: ORANGE }} color="#fff" />}
                />
                {item.address ? (
                  <Card.Content>
                    <Text>{item.address}</Text>
                  </Card.Content>
                ) : null}
                <Card.Actions>
                  <Button
                    mode="contained"
                    buttonColor={ORANGE}
                    onPress={() => {
                      const url = item.url ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name)}&query_place_id=${item.id}`;
                      Linking.openURL(url);
                    }}
                  >
                    Yol tarifi
                  </Button>
                </Card.Actions>
              </Card>
            )}
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 32 }}>Sonuç bulunamadı</Text>}
          />
        )}

        <StatusBar style="dark" />
      </SafeAreaView>
    </PaperProvider>
  );
}
