import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@solske_aktivnosti';

export const naloziAktivnosti = async () => {
  try {
    const podatki = await AsyncStorage.getItem(STORAGE_KEY);
    return podatki != null ? JSON.parse(podatki) : [];
  } catch (e) {
    console.error('Napaka pri branju podatkov:', e);
    return [];
  }
};

export const shraniAktivnosti = async (aktivnosti) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(aktivnosti));
  } catch (e) {
    console.error('Napaka pri shranjevanju podatkov:', e);
  }
};
