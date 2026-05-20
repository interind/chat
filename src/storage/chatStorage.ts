import AsyncStorage from '@react-native-async-storage/async-storage';
import { Chat } from '../types';

const CHATS_KEY = '@chats_data';

export async function loadChats(): Promise<Chat[] | null> {
  try {
    const json = await AsyncStorage.getItem(CHATS_KEY);
    if (!json) return null;
    return JSON.parse(json) as Chat[];
  } catch (e) {
    console.error('Failed to load chats', e);
    return null;
  }
}

export async function saveChats(chats: Chat[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CHATS_KEY, JSON.stringify(chats));
  } catch (e) {
    console.error('Failed to save chats', e);
  }
}
