import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'games.squabble.app',
  appName: 'Squabble',
  webDir: 'dist',
  backgroundColor: '#160A2E',
  android: {
    allowMixedContent: false,
  },
};

export default config;
