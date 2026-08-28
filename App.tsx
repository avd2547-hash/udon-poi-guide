import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  ListRenderItem,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Callout, MapMarker, Marker, Region } from 'react-native-maps';

import { Place, PLACES } from './src/data/places';

const COLORS = {
  background: '#F7F1E7',
  surface: '#FFFCF7',
  ink: '#2F2924',
  muted: '#7B6F65',
  terracotta: '#B75B3E',
  terracottaDark: '#8F3F2A',
  line: '#E8D9C9',
  chip: '#F3E2D2',
  white: '#FFFFFF',
};

const INITIAL_REGION: Region = {
  latitude: 17.4138,
  longitude: 102.789,
  latitudeDelta: 0.055,
  longitudeDelta: 0.055,
};

const regionFor = (place: Place): Region => ({
  latitude: place.latitude,
  longitude: place.longitude,
  latitudeDelta: 0.028,
  longitudeDelta: 0.028,
});

export default function App() {
  const mapRef = useRef<MapView>(null);
  const markerRef = useRef<MapMarker>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place>(PLACES[0]!);
  const [mapReady, setMapReady] = useState(false);

  const showSelectedPlace = (place: Place) => {
    setSelectedPlace(place);
    mapRef.current?.animateToRegion(regionFor(place), 650);
  };

  useEffect(() => {
    if (!mapReady) return;

    const timer = setTimeout(() => markerRef.current?.showCallout(), 720);
    return () => clearTimeout(timer);
  }, [mapReady, selectedPlace]);

  const renderPlace: ListRenderItem<Place> = ({ item, index }) => {
    const isSelected = item.id === selectedPlace.id;

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`แสดง ${item.name} บนแผนที่`}
        onPress={() => showSelectedPlace(item)}
        style={({ pressed }) => [
          styles.placeCard,
          isSelected && styles.placeCardSelected,
          pressed && styles.placeCardPressed,
        ]}
      >
        <View style={[styles.numberBadge, isSelected && styles.numberBadgeSelected]}>
          <Text style={[styles.numberText, isSelected && styles.numberTextSelected]}>
            {String(index + 1).padStart(2, '0')}
          </Text>
        </View>

        <View style={[styles.placeIcon, isSelected && styles.placeIconSelected]}>
          <MaterialCommunityIcons
            name={item.icon as never}
            size={22}
            color={isSelected ? COLORS.white : COLORS.terracotta}
          />
        </View>

        <View style={styles.placeCopy}>
          <Text numberOfLines={1} style={styles.placeName}>
            {item.name}
          </Text>
          <Text numberOfLines={1} style={styles.placeMeta}>
            {item.category} · {item.district}
          </Text>
        </View>

        <MaterialCommunityIcons
          name={isSelected ? 'map-marker' : 'chevron-right'}
          size={23}
          color={isSelected ? COLORS.terracotta : '#B7AA9F'}
        />
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>EXPLORE ISAN</Text>
          <Text style={styles.title}>Udon POI Guide</Text>
          <Text style={styles.subtitle}>ค้นพบ 10 จุดสำคัญของจังหวัดอุดรธานี</Text>
        </View>

        <View style={styles.headerIcon}>
          <MaterialCommunityIcons name="map-search-outline" size={29} color={COLORS.white} />
        </View>
      </View>

      <View style={styles.mapShell}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={INITIAL_REGION}
          onMapReady={() => setMapReady(true)}
          showsCompass
          showsScale
        >
          <Marker
            key={selectedPlace.id}
            ref={markerRef}
            coordinate={{
              latitude: selectedPlace.latitude,
              longitude: selectedPlace.longitude,
            }}
            title={selectedPlace.name}
            description={selectedPlace.nameEn}
            pinColor={COLORS.terracotta}
          >
            <Callout tooltip={false}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{selectedPlace.name}</Text>
                <Text style={styles.calloutSubtitle}>{selectedPlace.nameEn}</Text>
                <Text style={styles.calloutMeta}>{selectedPlace.district}</Text>
              </View>
            </Callout>
          </Marker>
        </MapView>

        <View pointerEvents="none" style={styles.mapLabel}>
          <MaterialCommunityIcons name="map-marker-radius-outline" size={16} color={COLORS.terracotta} />
          <Text numberOfLines={1} style={styles.mapLabelText}>
            {selectedPlace.name}
          </Text>
        </View>
      </View>

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>สถานที่สำคัญ</Text>
          <Text style={styles.sectionHint}>แตะรายการเพื่อดูตำแหน่งบนแผนที่</Text>
        </View>
        <View style={styles.countChip}>
          <Text style={styles.countText}>10 PLACES</Text>
        </View>
      </View>

      <FlatList
        data={PLACES}
        keyExtractor={(item) => item.id}
        renderItem={renderPlace}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? 32 : 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: COLORS.terracotta,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 3,
  },
  title: {
    color: COLORS.ink,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 3,
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.terracotta,
    shadowColor: COLORS.terracottaDark,
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  mapShell: {
    height: '37%',
    minHeight: 230,
    maxHeight: 320,
    marginHorizontal: 16,
    overflow: 'hidden',
    borderRadius: 25,
    backgroundColor: COLORS.line,
    borderWidth: 1,
    borderColor: '#DDC8B5',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapLabel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    minHeight: 38,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 252, 247, 0.94)',
    shadowColor: '#3A2A20',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  mapLabelText: {
    flex: 1,
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  callout: {
    width: 225,
    paddingVertical: 5,
  },
  calloutTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  calloutSubtitle: {
    color: COLORS.terracotta,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  calloutMeta: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  listHeader: {
    paddingHorizontal: 20,
    paddingTop: 17,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  sectionHint: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 2,
  },
  countChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.chip,
  },
  countText: {
    color: COLORS.terracottaDark,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  separator: {
    height: 9,
  },
  placeCard: {
    minHeight: 69,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
  },
  placeCardSelected: {
    borderColor: '#D79A7D',
    backgroundColor: '#FFF7F0',
  },
  placeCardPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.99 }],
  },
  numberBadge: {
    width: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  numberBadgeSelected: {},
  numberText: {
    color: '#A9998B',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  numberTextSelected: {
    color: COLORS.terracotta,
  },
  placeIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.chip,
  },
  placeIconSelected: {
    backgroundColor: COLORS.terracotta,
  },
  placeCopy: {
    flex: 1,
    marginHorizontal: 11,
  },
  placeName: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  placeMeta: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
});
