import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { AppRouter } from '@mintfeed/api/src/server';

export const trpc = createTRPCReact<AppRouter>();

function getApiUrl(): string {
  // Explicit override takes priority
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // On web, localhost works directly
  if (Platform.OS === 'web') {
    return 'http://localhost:3001';
  }

  // On native, derive the host from Expo's dev server connection
  const debuggerHost =
    Constants.expoConfig?.hostUri ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  if (debuggerHost) {
    const host = debuggerHost.split(':')[0];
    return `http://${host}:3001`;
  }

  // Fallback
  return 'http://localhost:3001';
}

export function getTRPCClient() {
  const url = `${getApiUrl()}/api/trpc`;
  console.log('[TRPC] Connecting to:', url);

  return trpc.createClient({
    links: [
      httpBatchLink({ url }),
    ],
  });
}
