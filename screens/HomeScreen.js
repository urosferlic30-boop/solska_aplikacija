import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { naloziAktivnosti, shraniAktivnosti } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [aktivnosti, setAktivnosti] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const pridobi = async () => {
        const shranjene = await naloziAktivnosti();
        setAktivnosti(shranjene);
      };
      pridobi();
    }, [])
  );

  const preklopiOpravljeno = async (id) => {
    const posodobljene = aktivnosti.map((item) =>
      item.id === id ? { ...item, opravljeno: !item.opravljeno } : item
    );
    setAktivnosti(posodobljene);
    await shraniAktivnosti(posodobljene);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.kartica, item.opravljeno && styles.karticaOpravljeno]}
      onPress={() => navigation.navigate('ManageActivity', { aktivnost: item })}
      activeOpacity={0.8}
    >
      <View style={styles.karticaVsebina}>
        <TouchableOpacity
          style={[styles.kljukica, item.opravljeno && styles.kljukicaAktivna]}
          onPress={() => preklopiOpravljeno(item.id)}
        >
          <Text style={styles.kljukicaTekst}>{item.opravljeno ? '✓' : ''}</Text>
        </TouchableOpacity>
        <View style={styles.tekstBlok}>
          <Text style={styles.predmet}>{item.predmet}</Text>
          <Text style={[styles.naslov, item.opravljeno && styles.precrtano]}>
            {item.naslov}
          </Text>
          {item.rok ? <Text style={styles.rok}>Rok: {item.rok}</Text> : null}
        </View>
      </View>
      <Text style={styles.urediTekst}>Uredi ›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.kontejner} edges={['bottom', 'left', 'right']}>
      <Animated.View style={[styles.notranjost, { opacity: fadeAnim }]}>
        <View style={styles.glava}>
          <Text style={styles.podnaslov}>Pregled obveznosti</Text>
          <Text style={styles.stevec}>
            Opravljeno: {aktivnosti.filter((a) => a.opravljeno).length} / {aktivnosti.length}
          </Text>
        </View>

        {aktivnosti.length === 0 ? (
          <View style={styles.prazno}>
            <Text style={styles.praznoNaslov}>Ni dodanih aktivnosti</Text>
            <Text style={styles.praznoOpis}>
              Klikni spodnji gumb + za dodajanje nove šolske naloge ali testa.
            </Text>
          </View>
        ) : (
          <FlatList
            data={aktivnosti}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.seznam}
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('ManageActivity')}
          activeOpacity={0.85}
        >
          <Text style={styles.fabTekst}>+ Nova aktivnost</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  kontejner: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  notranjost: {
    flex: 1,
    paddingHorizontal: 16,
  },
  glava: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 14,
  },
  podnaslov: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  stevec: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  seznam: {
    paddingBottom: 90,
  },
  kartica: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  karticaOpravljeno: {
    opacity: 0.65,
  },
  karticaVsebina: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  kljukica: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  kljukicaAktivna: {
    backgroundColor: '#4F46E5',
  },
  kljukicaTekst: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tekstBlok: {
    flex: 1,
  },
  predmet: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  naslov: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  precrtano: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  rok: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  urediTekst: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 8,
  },
  prazno: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  praznoNaslov: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
  },
  praznoOpis: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: '#4F46E5',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  fabTekst: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
