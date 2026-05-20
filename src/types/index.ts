// Типы данных

export interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: number; // храним как timestamp для JSON
  status?: 'sent' | 'delivered' | 'read';
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  messages: Message[];
  unread: number;
}

export type RootStackParamList = {
  Chats: undefined;
  Chat: { chat: Chat };
};
