import AsyncStorage from '@react-native-async-storage/async-storage';
import { Chat } from '../types/chat';

const CHATS_KEY = '@chatapp_chats';

export const saveChats = async (chats: Chat[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(chats);
    await AsyncStorage.setItem(CHATS_KEY, jsonValue);
  } catch (e) {
    console.error('Ошибка сохранения чатов:', e);
  }
};

export const loadChats = async (): Promise<Chat[] | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(CHATS_KEY);
    if (jsonValue != null) {
      const chats = JSON.parse(jsonValue) as Chat[];
      // Преобразуем строки дат обратно в Date (храним как string для сериализации)
      return chats.map(chat => ({
        ...chat,
        messages: chat.messages.map(msg => ({
          ...msg,
          timestamp: msg.timestamp, // Оставляем как string
        })),
      }));
    }
    return null;
  } catch (e) {
    console.error('Ошибка загрузки чатов:', e);
    return null;
  }
};
