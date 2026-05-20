import { Chat } from '../types';

export const initialChats: Chat[] = [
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
        timestamp: Date.now() - 3600000,
        status: 'read',
      },
      {
        id: 'm2',
        text: 'Отлично, спасибо!',
        sender: 'me',
        timestamp: Date.now() - 3500000,
        status: 'read',
      },
      {
        id: 'm3',
        text: 'Давай встретимся сегодня?',
        sender: 'other',
        timestamp: Date.now() - 3400000,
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
        timestamp: Date.now() - 7200000,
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
        timestamp: Date.now() - 14400000,
        status: 'read',
      },
      {
        id: 'm2',
        text: 'Встреча переносится на 15:00',
        sender: 'other',
        timestamp: Date.now() - 14300000,
        status: 'read',
      },
    ],
  },
];
