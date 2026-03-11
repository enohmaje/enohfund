import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.d64359ae09a5425cae54a1b0afbcc0fa',
  appName: 'Enoh Fund',
  webDir: 'dist',
  server: {
    url: 'https://d64359ae-09a5-425c-ae54-a1b0afbcc0fa.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1a4d2e',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
