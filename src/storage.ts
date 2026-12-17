import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Visit } from './types';

const KEY = 'field-visits/v1';

export async function loadVisits(): Promise<Visit[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Visit[]) : [];
  } catch {
    return [];
  }
}

export async function saveVisits(visits: Visit[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(visits));
}
