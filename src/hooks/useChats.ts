import { useState, useEffect, useCallback } from 'react';
import { Chat } from '../types';
import { loadChats, saveChats } from '../storage/chatStorage';
import { initialChats } from '../utils/initialData';

export function useChats() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    loadChats().then((stored) => {
      if (!mounted) return;
      if (stored && stored.length > 0) {
        setChats(stored);
      } else {
        setChats(initialChats);
        saveChats(initialChats);
      }
      setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  const persistChats = useCallback((updater: (prev: Chat[]) => Chat[]) => {
    setChats((prev) => {
      const next = updater(prev);
      saveChats(next);
      return next;
    });
  }, []);

  const clearUnread = useCallback((chatId: string) => {
    persistChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c))
    );
  }, [persistChats]);

  const addMessage = useCallback((chatId: string, message: Chat['messages'][number]) => {
    persistChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: [...c.messages, message],
              lastMessage: message.text,
            }
          : c
      )
    );
  }, [persistChats]);

  const updateMessageStatus = useCallback(
    (chatId: string, messageId: string, status: 'sent' | 'delivered' | 'read') => {
      persistChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId ? { ...m, status } : m
                ),
              }
            : c
        )
      );
    },
    [persistChats]
  );

  return { chats, loading, clearUnread, addMessage, updateMessageStatus };
}
