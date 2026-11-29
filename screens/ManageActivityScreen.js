import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { naloziAktivnosti, shraniAktivnosti } from '../utils/storage';

export default function ManageActivityScreen({ route, navigation }) {
  const obstojeca = route.params?.aktivnost;

  const [predmet, setPredmet] = useState(obstojeca ? obstojeca.predmet : '');
  const [naslov, setNaslov] = useState(obstojeca ? obstojeca.naslov : '');
  const [rok, setRok] = useState(obstojeca ? obstojeca.rok : '');
  const [opis, setOpis] = useState(obstojeca ? obstojeca.opis : '');
  const [napaka, setNapaka] = useState('');

  useEffect(() => {
    navigation.setOptions({
      title: obstojeca ? 'Uredi aktivnost' : 'Nova aktivnost',
    });
  }, [obstojeca, navigation]);

  const shrani = async () => {
    if (!predmet.trim() || !naslov.trim()) {
      setNapaka('Prosim izpolni predmet in naslov aktivnosti.');
      return;
    }

    const trenutne = await naloziAktivnosti();
    let posodobljene;

    if (obstojeca) {
      posodobljene = trenutne.map((item) =>
        item.id === obstojeca.id
          ? { ...item, predmet: predmet.trim(), naslov: naslov.trim(), rok: rok.trim(), opis: opis.trim() }
          : item
      );
    } else {
      const nova = {
        id: Date.now().toString(),
        predmet: predmet.trim(),
        naslov: naslov.trim(),
        rok: rok.trim(),
        opis: opis.trim(),
        opravljeno: false,
      };
      posodobljene = [nova, ...trenutne];
    }

    await shraniAktivnosti(posodobljene);
    navigation.goBack();
  };

  const izbrisi = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Ali res želiš trajno izbrisati to aktivnost?')) {
        (async () => {
          const trenutne = await naloziAktivnosti();
          const filtrirane = trenutne.filter((item) => item.id !== obstojeca.id);
          await shraniAktivnosti(filtrirane);
          navigation.goBack();
        })();
      }
      return;
    }

    Alert.alert(
      'Izbris aktivnosti',
      'Ali res želiš trajno izbrisati to aktivnost?',
      [
        { text: 'Prekliči', style: 'cancel' },
        {
          text: 'Izbriši',
          style: 'destructive',
          onPress: async () => {
            const trenutne = await naloziAktivnosti();
            const filtrirane = trenutne.filter((item) => item.id !== obstojeca.id);
            await shraniAktivnosti(filtrirane);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.kontejner}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.obrazec}>
        {napaka ? (
          <View style={styles.napakaBox}>
            <Text style={styles.napakaTekst}>{napaka}</Text>
          </View>
        ) : null}

        <Text style={styles.oznaka}>Predmet *</Text>
        <TextInput
          style={styles.vnos}
          placeholder="npr. Matematika, Slovenščina..."
          value={predmet}
          onChangeText={(t) => {
            setPredmet(t);
            setNapaka('');
          }}
        />

        <Text style={styles.oznaka}>Naslov naloge / aktivnosti *</Text>
        <TextInput
          style={styles.vnos}
          placeholder="npr. Domača naloga str. 45"
          value={naslov}
          onChangeText={(t) => {
            setNaslov(t);
            setNapaka('');
          }}
        />

        <Text style={styles.oznaka}>Rok oddaje (neobvezno)</Text>
        <TextInput
          style={styles.vnos}
          placeholder="npr. 15. 12. 2026"
          value={rok}
          onChangeText={setRok}
        />

        <Text style={styles.oznaka}>Dodaten opis (neobvezno)</Text>
        <TextInput
          style={[styles.vnos, styles.vecVrstic]}
          placeholder="Podrobnosti o nalogi..."
          value={opis}
          onChangeText={setOpis}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity style={styles.gumbShrani} onPress={shrani} activeOpacity={0.85}>
          <Text style={styles.gumbTekst}>
            {obstojeca ? 'Shrani spremembe' : 'Dodaj aktivnost'}
          </Text>
        </TouchableOpacity>

        {obstojeca && (
          <TouchableOpacity style={styles.gumbIzbrisi} onPress={izbrisi} activeOpacity={0.85}>
            <Text style={styles.gumbIzbrisiTekst}>Izbriši aktivnost</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kontejner: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  obrazec: {
    padding: 20,
  },
  napakaBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  napakaTekst: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '500',
  },
  oznaka: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 10,
  },
  vnos: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  vecVrstic: {
    height: 90,
    textAlignVertical: 'top',
  },
  gumbShrani: {
    backgroundColor: '#4F46E5',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  gumbTekst: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  gumbIzbrisi: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  gumbIzbrisiTekst: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '700',
  },
});
