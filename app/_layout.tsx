import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider, useApp } from '@/providers/AppProvider';
import { SubscriptionProvider } from '@/providers/SubscriptionProvider';
import { CelebrationModal } from '@/components/CelebrationModal';
import { EnergyCheck } from '@/components/EnergyCheck';
import Colors from '@/constants/colors';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// Helper to check if last energy check was today
const isToday = (timestamp: number): boolean => {
  const today = new Date();
  const date = new Date(timestamp);
  return today.toDateString() === date.toDateString();
};

// Wrapper component to render celebration modal
function CelebrationWrapper() {
  const { state, dismissCelebration } = useApp();

  return (
    <CelebrationModal
      visible={state.showCelebration}
      onDismiss={dismissCelebration}
      taskTitle={state.celebrationTaskTitle || undefined}
    />
  );
}

// Wrapper component for energy check
function EnergyCheckWrapper() {
  const { state, updateUserContext, isLoaded } = useApp();
  const [showEnergyCheck, setShowEnergyCheck] = useState(false);

  useEffect(() => {
    // Show energy check if user has completed onboarding and hasn't checked today
    if (isLoaded && state.onboardingComplete) {
      const lastUpdate = state.userContext.lastUpdated || 0;
      if (!isToday(lastUpdate)) {
        // Small delay to let app fully load
        const timer = setTimeout(() => {
          setShowEnergyCheck(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [isLoaded, state.onboardingComplete, state.userContext.lastUpdated]);

  const handleComplete = (level: 'low' | 'medium' | 'high') => {
    updateUserContext({
      energyLevel: level,
      lastUpdated: Date.now()
    });
    setShowEnergyCheck(false);
  };

  const handleSkip = () => {
    updateUserContext({ lastUpdated: Date.now() });
    setShowEnergyCheck(false);
  };

  return (
    <EnergyCheck
      visible={showEnergyCheck}
      onComplete={handleComplete}
      onSkip={handleSkip}
    />
  );
}

function RootLayoutNav() {
  return (
    <>
      <Stack
        screenOptions={{
          headerBackTitle: 'Back',
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTintColor: Colors.text,
          contentStyle: {
            backgroundColor: Colors.background,
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="first-launch" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="paywall"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <CelebrationWrapper />
      <EnergyCheckWrapper />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppProvider>
          <SubscriptionProvider>
            <RootLayoutNav />
          </SubscriptionProvider>
        </AppProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
