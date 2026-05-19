import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

// Типы данных
interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
}

interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  messages: Message[];
  unread: number;
}

// Типы для параметров навигации
export type RootStackParamList = {
  Chats: undefined;
  Chat: { chat: Chat };
};

// Моковые данные для чатов
const initialChats: Chat[] = [
  {
    id: '1',
    name: 'Иван Петров',
    avatar: '👨',
    lastMessage: 'Привет! Как дела?',
    unread: 2,
    messages: [
      {
        id: 'm1',
        text: 'Привет! Как дела?',
        sender: 'other',
        timestamp: new Date(Date.now() - 3600000),
        status: 'read',
      },
      {
        id: 'm2',
        text: 'Отлично, спасибо!',
        sender: 'me',
        timestamp: new Date(Date.now() - 3500000),
        status: 'read',
      },
      {
        id: 'm3',
        text: 'Давай встретимся сегодня?',
        sender: 'other',
        timestamp: new Date(Date.now() - 3400000),
        status: 'read',
      },
    ],
  },
  {
    id: '2',
    name: 'Мария Сидорова',
    avatar: '👩',
    lastMessage: 'Скинь отчет пожалуйста',
    unread: 1,
    messages: [
      {
        id: 'm1',
        text: 'Привет, можно скинуть отчет?',
        sender: 'other',
        timestamp: new Date(Date.now() - 7200000),
        status: 'read',
      },
    ],
  },
  {
    id: '3',
    name: 'Рабочий чат',
    avatar: '💼',
    lastMessage: 'Встреча переносится на 15:00',
    unread: 0,
    messages: [
      {
        id: 'm1',
        text: 'Коллеги, доброе утро!',
        sender: 'other',
        timestamp: new Date(Date.now() - 14400000),
        status: 'read',
      },
      {
        id: 'm2',
        text: 'Встреча переносится на 15:00',
        sender: 'other',
        timestamp: new Date(Date.now() - 14300000),
        status: 'read',
      },
    ],
  },
];

// Форматирование времени
const formatTime = (date: Date): string => {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Экран списка чатов
function ChatsScreen({ navigation }: { navigation: any }) {
  const [chats, setChats] = useState<Chat[]>(initialChats);

  // Сбросить непрочитанные при фокусе экрана
  useFocusEffect(
    useCallback(() => {
      setChats(prev =>
        prev.map(chat => ({ ...chat, unread: 0 }))
      );
    }, [])
  );

  const handleOpenChat = (chat: Chat) => {
    navigation.navigate('Chat', { chat });
  };

  const renderChatItem = ({ item }: { item: Chat }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => handleOpenChat(item)}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>{item.avatar}</Text>
      </View>
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName}>{item.name}</Text>
          <Text style={styles.chatTime}>{formatTime(new Date())}</Text>
        </View>
        <View style={styles.chatFooter}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

// Экран чата
function ChatScreen({ route, navigation }: { route: any; navigation: any }) {
  const { chat } = route.params;
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [messageText, setMessageText] = useState('');
  const flatListRef = useRef<FlatList<Message>>(null);
  const insets = useSafeAreaInsets();

  // Отметить сообщения как прочитанные при открытии чата
  useEffect(() => {
    const markAsRead = () => {
      setMessages(prev =>
        prev.map(msg =>
          msg.sender === 'me' ? { ...msg, status: 'read' } : msg
        )
      );
    };
    markAsRead();
  }, []);

  const sendMessage = useCallback(() => {
    if (messageText.trim().length === 0) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      text: messageText.trim(),
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
    };

    setMessages(prev => [...prev, newMessage]);
    setMessageText('');

    // Имитация обновления статуса сообщения
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id ? { ...msg, status: 'delivered' } : msg
        )
      );
    }, 500);

    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id ? { ...msg, status: 'read' } : msg
        )
      );
    }, 1500);
  }, [messageText]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.sender === 'me';
    return (
      <View style={[styles.messageContainer, isMe && styles.messageContainerMe]}>
        <View style={[styles.messageBubble, isMe && styles.messageBubbleMe]}>
          <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
            {item.text}
          </Text>
          <View style={[styles.messageFooter, isMe && styles.messageFooterMe]}>
            <Text style={[styles.messageTime, isMe && styles.messageTimeMe]}>
              {formatTime(item.timestamp)}
            </Text>
            {isMe && <MessageStatus status={item.status} />}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.chatContainer} edges={['right', 'left', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.messagesList, { paddingBottom: 10 + insets.bottom }]}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (messages.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: true });
            }
          }}
        />
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.messageInput}
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Сообщение..."
            placeholderTextColor="#999"
            multiline
            maxLength={500}
            blurOnSubmit={false}
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity
            style={styles.sendButton}
            onPress={sendMessage}
            disabled={messageText.trim().length === 0}>
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Компонент статуса сообщения (галочки)
function MessageStatus({ status }: { status?: 'sent' | 'delivered' | 'read' }) {
  if (status === 'sent') {
    return <Text style={styles.messageStatus}>✓</Text>;
  }
  if (status === 'delivered') {
    return <Text style={styles.messageStatus}>✓✓</Text>;
  }
  if (status === 'read') {
    return <Text style={styles.messageStatusRead}>✓✓</Text>;
  }
  return null;
}

// Конфигурация навигации
const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: '#007AFF' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}>
            <Stack.Screen
              name="Chats"
              component={ChatsScreen}
              options={{ title: 'Чаты' }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={({ route }) => ({
                title: (route?.params as { chat?: Chat })?.chat?.name ?? 'Чат',
              })}
            />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    paddingVertical: 8,
  },
  chatItem: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 28,
  },
  chatContent: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  chatTime: {
    fontSize: 12,
    color: '#888',
  },
  chatFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: 12,
  },
  messageContainer: {
    alignItems: 'flex-start',
    marginVertical: 4,
  },
  messageContainerMe: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  messageBubbleMe: {
    backgroundColor: '#007AFF',
  },
  messageText: {
    fontSize: 15,
    color: '#000',
  },
  messageTextMe: {
    color: '#fff',
  },
  messageTime: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  messageTimeMe: {
    color: '#ccc',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  messageFooterMe: {
    justifyContent: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageStatus: {
    fontSize: 11,
    color: '#999',
    marginLeft: 4,
  },
  messageStatusRead: {
    fontSize: 11,
    color: '#4FC3F7',
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 15,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
  },
});
