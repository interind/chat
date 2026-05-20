import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { RootStackParamList } from './src/types';
import { useChats } from './src/hooks/useChats';
import { ChatsScreen, ChatScreen } from './src/screens';

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const { chats, clearUnread, addMessage, updateMessageStatus } = useChats();

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.flex}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: '#007AFF' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          >
            <Stack.Screen name="Chats" options={{ title: 'Чаты' }}>
              {(props: any) => (
                <ChatsScreen
                  {...props}
                  chats={chats}
                  onOpenChat={clearUnread}
                />
              )}
            </Stack.Screen>
            <Stack.Screen
              name="Chat"
              options={({ route }: any) => ({
                title: route.params?.chat?.name ?? 'Чат',
              })}
            >
              {(props: any) => (
                <ChatScreen
                  {...props}
                  messages={
                    chats.find((c) => c.id === props.route.params.chat.id)
                      ?.messages ?? []
                  }
                  onSendMessage={addMessage}
                  onUpdateStatus={updateMessageStatus}
                />
              )}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
