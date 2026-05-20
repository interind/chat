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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/core/src/types';
import { Message, RootStackParamList } from '../types';
import { formatTime } from '../utils/formatTime';
import { MessageStatus } from '../components/MessageStatus';

type ChatScreenRouteProp = RouteProp<RootStackParamList, 'Chat'>;

interface Props {
  route: ChatScreenRouteProp;
  messages: Message[];
  onSendMessage: (chatId: string, message: Message) => void;
  onUpdateStatus: (chatId: string, messageId: string, status: Message['status']) => void;
}

function MessageItem({ item }: { item: Message }) {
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
}

export function ChatScreen({ route, messages, onSendMessage, onUpdateStatus }: Props) {
  const { chat } = route.params;
  const [messageText, setMessageText] = useState('');
  const flatListRef = useRef<FlatList<Message>>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // При открытии чата помечаем свои сообщения как прочитанные
    messages.forEach((msg) => {
      if (msg.sender === 'me' && msg.status !== 'read') {
        onUpdateStatus(chat.id, msg.id, 'read');
      }
    });
  }, [chat.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendMessage = useCallback(() => {
    if (messageText.trim().length === 0) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      text: messageText.trim(),
      sender: 'me',
      timestamp: Date.now(),
      status: 'sent',
    };

    onSendMessage(chat.id, newMessage);
    setMessageText('');

    setTimeout(() => {
      onUpdateStatus(chat.id, newMessage.id, 'delivered');
    }, 500);

    setTimeout(() => {
      onUpdateStatus(chat.id, newMessage.id, 'read');
    }, 1500);
  }, [messageText, chat.id, onSendMessage, onUpdateStatus]);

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
          renderItem={({ item }) => <MessageItem item={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.messagesList,
            { paddingBottom: 10 + insets.bottom },
          ]}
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
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity
            style={styles.sendButton}
            onPress={sendMessage}
            disabled={messageText.trim().length === 0}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  messageFooterMe: {
    justifyContent: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageTime: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  messageTimeMe: {
    color: '#ccc',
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
