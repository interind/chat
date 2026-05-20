export interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: string; // ISO string для сериализации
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
