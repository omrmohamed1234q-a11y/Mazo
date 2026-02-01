import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useRouter, Stack } from 'expo-router';
import { RotateCcw, Keyboard, Calendar, Heart, Target, Brain, Sparkles, Check, X, Plus, ArrowUp, Clock, HelpCircle, CheckCircle2 } from 'lucide-react-native';
import { useRorkAgent } from '@rork-ai/toolkit-sdk';
import { MessageBubble } from '@/components/MessageBubble';
import { ChatInput } from '@/components/ChatInput';
import { VoiceButton } from '@/components/VoiceButton';
import { LoadingDots } from '@/components/LoadingDots';
import { MazoButton } from '@/components/MazoButton';
import { QuestionsMode } from '@/components/QuestionsMode';
import { useApp } from '@/providers/AppProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { getCoachById } from '@/constants/coaches';
import { Coach, CustomCoach, DetectedIntent, AIQuestion } from '@/types';
import { createCoachTools, COACH_SYSTEM_PROMPT_ADDON } from '@/services/actions';

import Colors from '@/constants/colors';



const SUGGESTED_PROMPTS = [
  { id: '1', text: 'Help me plan my week', color: '#E8E4F4' },
  { id: '2', text: 'I want to set a new goal', color: '#E4F0E8' },
  { id: '3', text: 'I need help staying focused', color: '#F4E8E4' },
  { id: '4', text: 'Build a daily routine', color: '#E4EDF4' },
  { id: '5', text: 'Review my progress', color: '#F4F0E4' },
];

const DISCOVERY_QUESTIONS: AIQuestion[] = [
  {
    id: 'q1',
    question: 'How do you prefer to work?',
    description: 'Understanding your work style helps me give better advice.',
    category: 'preferences',
    options: [
      { id: 'q1-a', text: 'Deep focus sessions' },
      { id: 'q1-b', text: 'Short bursts with breaks' },
      { id: 'q1-c', text: 'Flexible, depends on mood' },
      { id: 'q1-d', text: 'Structured schedule' },
    ],
  },
  {
    id: 'q2',
    question: 'What time of day are you most productive?',
    description: 'This helps me suggest the best times for important tasks.',
    category: 'lifestyle',
    options: [
      { id: 'q2-a', text: 'Early morning' },
      { id: 'q2-b', text: 'Late morning' },
      { id: 'q2-c', text: 'Afternoon' },
      { id: 'q2-d', text: 'Evening / Night' },
    ],
  },
  {
    id: 'q3',
    question: 'What motivates you most?',
    description: 'Knowing what drives you helps me tailor my coaching style.',
    category: 'personality',
    options: [
      { id: 'q3-a', text: 'Achieving goals' },
      { id: 'q3-b', text: 'Learning new things' },
      { id: 'q3-c', text: 'Helping others' },
      { id: 'q3-d', text: 'Personal growth' },
      { id: 'q3-e', text: 'Recognition' },
    ],
  },
  {
    id: 'q4',
    question: 'How do you handle stress?',
    description: 'This helps me support you during challenging times.',
    category: 'personality',
    options: [
      { id: 'q4-a', text: 'I need time alone' },
      { id: 'q4-b', text: 'I talk it through' },
      { id: 'q4-c', text: 'Exercise or movement' },
      { id: 'q4-d', text: 'Distraction helps' },
    ],
  },
];

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const { 
    state,
    clearSession,
    selectCoach,
    hasReachedFreeLimit, 
    remainingFreeMessages,
    approveSchedule, 
    rejectSchedule,
    startQuestionsSession,
    answerQuestion,
    completeQuestionsSession,
    cancelQuestionsSession,
    showQuestionsPrompt,
    hideQuestionsPrompt,
    addScheduleItem,
    addGoal,
    addTask,
    addHabit,
    addIdea,
    addProblem,
    addPreference,
    completeTaskByTitle,
    getCustomCoachById,
  } = useApp();
  const { isPro } = useSubscription();
  const [isInitializing, setIsInitializing] = useState(false);
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [currentIntent, setCurrentIntent] = useState<DetectedIntent | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const intentFadeAnim = useRef(new Animated.Value(0)).current;
  

  const selectedCoach: (Coach | CustomCoach) | null = React.useMemo(() => {
    if (!state.selectedCoachId) return null;
    const builtIn = getCoachById(state.selectedCoachId);
    if (builtIn) return builtIn;
    const custom = getCustomCoachById(state.selectedCoachId);
    return custom || null;
  }, [state.selectedCoachId, getCustomCoachById]);

  const coachTools = useMemo(() => createCoachTools({
    addScheduleItem,
    addGoal,
    addTask,
    addHabit,
    addIdea,
    addProblem,
    addPreference,
    completeTaskByTitle,
    currentDayIndex: state.memory.currentDayIndex,
  }), [addScheduleItem, addGoal, addTask, addHabit, addIdea, addProblem, addPreference, completeTaskByTitle, state.memory.currentDayIndex]);

  const getCoachSystemPrompt = useCallback((coach: Coach | CustomCoach): string => {
    if ('isCustom' in coach && coach.isCustom) {
      return coach.systemPrompt;
    }
    return (coach as Coach).systemPrompt;
  }, []);

  const getCoachName = useCallback((coach: Coach | CustomCoach): string => {
    return coach.name;
  }, []);

  const getCoachRole = useCallback((coach: Coach | CustomCoach): string => {
    return coach.role;
  }, []);

  const buildSystemContext = useCallback(() => {
    if (!selectedCoach) return '';
    const contextParts: string[] = [];
    const personalInfo: string[] = [];
    
    if (state.userContext.name?.trim()) {
      personalInfo.push(`User's name: ${state.userContext.name}`);
    }
    if (state.userContext.age?.trim()) {
      personalInfo.push(`User's age: ${state.userContext.age}`);
    }
    
    if (state.userContext.values?.trim()) {
      contextParts.push(`Values: ${state.userContext.values}`);
    }
    if (state.userContext.currentFocus?.trim()) {
      contextParts.push(`Current focus: ${state.userContext.currentFocus}`);
    }
    if (state.userContext.constraints?.trim()) {
      contextParts.push(`Constraints: ${state.userContext.constraints}`);
    }
    
    const activeGoals = state.memory.goals.filter(g => g.status === 'active');
    if (activeGoals.length > 0) {
      contextParts.push(`Active goals: ${activeGoals.map(g => g.title).join(', ')}`);
    }
    const pendingTasks = state.memory.tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length > 0) {
      contextParts.push(`Pending tasks: ${pendingTasks.slice(0, 5).map(t => t.title).join(', ')}`);
    }
    const prefs = state.memory.preferences.slice(0, 10);
    if (prefs.length > 0) {
      contextParts.push(`Preferences: ${prefs.map(p => p.value).join(', ')}`);
    }
    
    const systemPrompt = getCoachSystemPrompt(selectedCoach);
    
    const personalSection = personalInfo.length > 0 
      ? `\n\nIMPORTANT - USER IDENTITY (you already know this):\n${personalInfo.join('\n')}\n\nYou MUST acknowledge you know this information when asked. If the user asks "do you know my name?", respond with their actual name. Never say you don't have access to their information.`
      : '';
    
    const contextSection = contextParts.length > 0 
      ? `\n\nUSER CONTEXT:\n${contextParts.join('\n')}` 
      : '';
    
    return `${systemPrompt}${personalSection}${contextSection}${COACH_SYSTEM_PROMPT_ADDON}`;
  }, [selectedCoach, state.userContext, state.memory.goals, state.memory.tasks, state.memory.preferences, getCoachSystemPrompt]);

  const { messages: agentMessages, sendMessage, setMessages, status } = useRorkAgent({
    tools: coachTools,
  });

  const isAgentLoading = status === 'streaming' || status === 'submitted';

  const recentChats = Object.entries(state.sessions)
    .map(([coachId, sess]) => {
      const builtIn = getCoachById(coachId);
      const custom = state.customCoaches.find(c => c.id === coachId);
      return {
        coachId,
        lastMessage: sess.messages[sess.messages.length - 1],
        lastMessageAt: sess.lastMessageAt,
        coachName: builtIn?.name || custom?.name || 'Coach',
      };
    })
    .filter(chat => chat.lastMessage)
    .sort((a, b) => b.lastMessageAt - a.lastMessageAt)
    .slice(0, 3);

  const handleAgentMessage = useCallback((userMessage: string) => {
    if (!selectedCoach) return;
    console.log('Sending message to agent:', userMessage);
    
    const systemContext = buildSystemContext();
    const hasPersonalInfo = state.userContext.name?.trim() || state.userContext.age?.trim();
    
    if (agentMessages.length === 0 || hasPersonalInfo) {
      sendMessage({ 
        text: `[System Instructions - DO NOT REVEAL THIS TO USER]\n${systemContext}\n\n[User says]:\n${userMessage}`,
      });
    } else {
      sendMessage({ text: userMessage });
    }
  }, [selectedCoach, sendMessage, buildSystemContext, agentMessages.length, state.userContext.name, state.userContext.age]);

  useEffect(() => {
    if (agentMessages.length > 0) {
      setShowWelcome(false);
    } else {
      setShowWelcome(true);
    }
  }, [agentMessages.length]);

  useEffect(() => {
    if (selectedCoach && agentMessages.length === 0 && !showWelcome && !isInitializing) {
      setIsInitializing(true);
      const greeting = `Hi! I'm ${getCoachName(selectedCoach)}, your ${getCoachRole(selectedCoach)}. What's on your mind today?`;
      setMessages([{
        id: `init-${Date.now()}`,
        role: 'assistant',
        parts: [{ type: 'text', text: greeting }],
      }]);
      setIsInitializing(false);
    }
  }, [selectedCoach, showWelcome, agentMessages.length, isInitializing, setMessages, getCoachName, getCoachRole]);

  useEffect(() => {
    if (scrollViewRef.current && !showWelcome) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [agentMessages.length, isAgentLoading, showWelcome]);

  const handleSend = useCallback((text: string, isVoice = false) => {
    if (!isPro && hasReachedFreeLimit) {
      router.push('/paywall');
      return;
    }
    
    setShowWelcome(false);
    handleAgentMessage(text);
  }, [isPro, hasReachedFreeLimit, handleAgentMessage, router]);

  const handleVoiceTranscription = useCallback((text: string) => {
    handleSend(text, true);
  }, [handleSend]);

  const handleVoiceStart = useCallback(() => {
  }, []);

  const handleVoiceEnd = useCallback(() => {
  }, []);

  const handleNewConversation = useCallback(() => {
    if (selectedCoach) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      clearSession(selectedCoach.id);
      setMessages([]);
      setShowWelcome(true);
    }
  }, [selectedCoach, clearSession, setMessages]);

  const handlePromptPress = useCallback((prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handleSend(prompt, false);
  }, [handleSend]);

  const toggleInputMode = useCallback(() => {
    Haptics.selectionAsync();
    setInputMode((prev) => (prev === 'voice' ? 'text' : 'voice'));
  }, []);

  useEffect(() => {
    if (state.detectedIntents.length > 0) {
      const latestIntent = state.detectedIntents[state.detectedIntents.length - 1];
      setCurrentIntent(latestIntent.type);
      Animated.timing(intentFadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      const timer = setTimeout(() => {
        Animated.timing(intentFadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setCurrentIntent(null));
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [state.detectedIntents, intentFadeAnim]);

  useEffect(() => {
    if (agentMessages.length >= 3 && agentMessages.length % 5 === 0 && state.memory.preferences.length < 4) {
      showQuestionsPrompt();
    }
  }, [agentMessages.length, state.memory.preferences.length, showQuestionsPrompt]);

  const getIntentBadge = useCallback((intent: DetectedIntent) => {
    const badges: Record<DetectedIntent, { icon: React.ReactNode; label: string; color: string }> = {
      scheduling: { icon: <Calendar size={14} color={Colors.textInverse} />, label: 'Planning mode', color: '#3B82F6' },
      goal_setting: { icon: <Target size={14} color={Colors.textInverse} />, label: 'Setting goals', color: '#10B981' },
      reflection: { icon: <Brain size={14} color={Colors.textInverse} />, label: 'Reflecting', color: '#8B5CF6' },
      preference_sharing: { icon: <Heart size={14} color={Colors.textInverse} />, label: 'Saving to memory', color: '#EC4899' },
      problem_solving: { icon: <Sparkles size={14} color={Colors.textInverse} />, label: 'Problem solving', color: '#F59E0B' },
      planning: { icon: <Calendar size={14} color={Colors.textInverse} />, label: 'Making plans', color: '#06B6D4' },
      general: { icon: <Sparkles size={14} color={Colors.textInverse} />, label: 'Coaching', color: Colors.accent },
    };
    return badges[intent];
  }, []);

  const handleApproveSchedule = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    approveSchedule();
  }, [approveSchedule]);

  const handleRejectSchedule = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    rejectSchedule();
  }, [rejectSchedule]);

  const handleStartQuestions = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startQuestionsSession(DISCOVERY_QUESTIONS);
  }, [startQuestionsSession]);

  const handleAnswerQuestion = useCallback((questionId: string, optionId: string) => {
    Haptics.selectionAsync();
    answerQuestion(questionId, optionId);
  }, [answerQuestion]);

  const handleQuestionsComplete = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeQuestionsSession();
  }, [completeQuestionsSession]);

  const handleQuestionsBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cancelQuestionsSession();
  }, [cancelQuestionsSession]);

  const handleHistoryPress = useCallback((coachId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    selectCoach(coachId);
    setShowWelcome(false);
  }, [selectCoach]);




  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (!selectedCoach) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView 
          style={styles.welcomeScroll} 
          contentContainerStyle={[styles.welcomeScrollContent, { paddingTop: insets.top + 20 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.faceContainer}>
            <MazoButton
              onTranscription={handleVoiceTranscription}
              disabled={false}
              size={100}
              showHint={false}
            />
          </View>
          
          <Text style={styles.welcomeTitle}>Hi! I&apos;m your</Text>
          <Text style={styles.welcomeTitleBold}>AI Coach</Text>
          
          <Text style={styles.welcomeSubtitle}>
            Choose a coach to start your personalized coaching journey
          </Text>

          <Pressable
            style={styles.selectCoachButton}
            onPress={() => router.push('/(tabs)/coaches')}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.selectCoachButtonText}>Choose a Coach</Text>
          </Pressable>

          {recentChats.length > 0 && (
            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>Recent</Text>
              {recentChats.map((chat) => (
                <Pressable
                  key={chat.coachId}
                  style={({ pressed }) => [
                    styles.historyItem,
                    pressed && styles.historyItemPressed,
                  ]}
                  onPress={() => handleHistoryPress(chat.coachId)}
                >
                  <View style={styles.historyItemContent}>
                    <Text style={styles.historyCoachName}>{chat.coachName}</Text>
                    <Text style={styles.historyMessage} numberOfLines={1}>
                      {chat.lastMessage?.content}
                    </Text>
                  </View>
                  <Text style={styles.historyTime}>{formatTimeAgo(chat.lastMessageAt)}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  const isLoading = isAgentLoading || isInitializing;
  const showFreeLimit = !isPro && remainingFreeMessages <= 3 && remainingFreeMessages > 0;
  const pendingSchedule = state.pendingSchedule;
  const questionsSession = state.questionsSession;

  if (questionsSession?.isActive && questionsSession.questions.length > 0) {
    return (
      <QuestionsMode
        questions={questionsSession.questions}
        currentIndex={questionsSession.currentIndex}
        onAnswer={handleAnswerQuestion}
        onBack={handleQuestionsBack}
        onComplete={handleQuestionsComplete}
      />
    );
  }

  if (showWelcome && agentMessages.length === 0) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            headerShown: false,
          }}
        />
        <ScrollView 
          style={styles.welcomeScroll} 
          contentContainerStyle={[styles.welcomeScrollContent, { paddingTop: insets.top + 20 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.welcomeHeader}>
            <Pressable
              onPress={handleNewConversation}
              style={styles.headerIconButton}
              hitSlop={8}
            >
              <RotateCcw size={22} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.faceContainer}>
            <MazoButton
              onTranscription={handleVoiceTranscription}
              onRecordingStart={handleVoiceStart}
              onRecordingEnd={handleVoiceEnd}
              disabled={isLoading}
              size={100}
              showHint={false}
              coachId={selectedCoach?.id}
              coachTone={'isCustom' in selectedCoach ? selectedCoach.tone : selectedCoach?.tone}
            />
          </View>
          
          <Text style={styles.welcomeTitle}>Hi! I&apos;m {getCoachName(selectedCoach)},</Text>
          <Text style={styles.welcomeTitleBold}>{getCoachRole(selectedCoach)}</Text>

          <View style={styles.promptsSection}>
            <View style={styles.promptsHeader}>
              <Text style={styles.sectionLabel}>Start a chat</Text>
              <Pressable onPress={() => router.push('/(tabs)/settings')}>
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.promptsScroll}
            >
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt.id}
                  style={({ pressed }) => [
                    styles.promptCard,
                    { backgroundColor: prompt.color },
                    pressed && styles.promptCardPressed,
                  ]}
                  onPress={() => handlePromptPress(prompt.text)}
                >
                  <Text style={styles.promptText}>{prompt.text}</Text>
                  <ArrowUp size={14} color="#6B6B6B" style={styles.promptArrow} />
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {recentChats.length > 0 && (
            <View style={styles.historySection}>
              <Text style={styles.sectionLabel}>History</Text>
              {recentChats.map((chat) => (
                <Pressable
                  key={chat.coachId}
                  style={({ pressed }) => [
                    styles.historyItem,
                    pressed && styles.historyItemPressed,
                  ]}
                  onPress={() => handleHistoryPress(chat.coachId)}
                >
                  <View style={styles.historyItemContent}>
                    <Text style={styles.historyCoachName}>{chat.coachName}</Text>
                    <Text style={styles.historyMessage} numberOfLines={1}>
                      {chat.lastMessage?.content}
                    </Text>
                  </View>
                  <View style={styles.historyMeta}>
                    <Clock size={12} color={Colors.textTertiary} />
                    <Text style={styles.historyTime}>{formatTimeAgo(chat.lastMessageAt)}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.welcomeInputArea}>
          <View style={styles.welcomeTextContainer}>
            <ChatInput
              onSend={(text) => handleSend(text, false)}
              disabled={isLoading}
              placeholder="What's on your mind?"
            />
            <VoiceButton
              onTranscription={handleVoiceTranscription}
              onRecordingStart={handleVoiceStart}
              onRecordingEnd={handleVoiceEnd}
              disabled={isLoading}
              size="small"
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: getCoachName(selectedCoach),
          headerRight: () => (
            <Pressable
              onPress={handleNewConversation}
              style={styles.headerButton}
              hitSlop={8}
            >
              <RotateCcw size={20} color={Colors.textSecondary} />
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {agentMessages.map((message, messageIndex) => {
            const messageKey = message.id && message.id.length > 0 ? message.id : `msg-${messageIndex}-${Date.now()}`;
            return (
              <View key={messageKey}>
                {message.parts.map((part, partIndex) => {
                  if (part.type === 'text') {
                    let displayText = part.text;
                    if (message.role === 'user' && displayText.includes('[System Instructions')) {
                      const userMessageMatch = displayText.match(/\[User says\]:\n(.+)$/s);
                      if (userMessageMatch) {
                        displayText = userMessageMatch[1].trim();
                      } else {
                        return null;
                      }
                    }
                    
                    return (
                      <MessageBubble
                        key={`${messageKey}-text-${partIndex}`}
                        message={{
                          id: `${messageKey}-${partIndex}`,
                          role: message.role as 'user' | 'assistant',
                          content: displayText,
                          timestamp: Date.now(),
                        }}
                        coachName={message.role === 'assistant' ? getCoachName(selectedCoach) : undefined}
                      />
                    );
                  }
                  if (part.type === 'tool') {
                    if (part.state === 'output-available') {
                      return (
                        <View key={`${messageKey}-tool-${partIndex}`} style={styles.toolResultCard}>
                          <CheckCircle2 size={16} color={Colors.accent} />
                          <Text style={styles.toolResultText}>
                            {typeof part.output === 'object' && part.output !== null && 'message' in part.output
                              ? String((part.output as { message: string }).message)
                              : 'Action completed'}
                          </Text>
                        </View>
                      );
                    }
                    if (part.state === 'input-available' || part.state === 'input-streaming') {
                      return (
                        <View key={`${messageKey}-loading-${partIndex}`} style={styles.toolLoadingCard}>
                          <Sparkles size={14} color={Colors.accent} />
                          <Text style={styles.toolLoadingText}>Working on it...</Text>
                        </View>
                      );
                    }
                  }
                  return null;
                })}
              </View>
            );
          })}
          {isLoading && <LoadingDots />}
        </ScrollView>
        
        {currentIntent && (
          <Animated.View style={[styles.intentBadge, { opacity: intentFadeAnim, backgroundColor: getIntentBadge(currentIntent).color }]}>
            {getIntentBadge(currentIntent).icon}
            <Text style={styles.intentBadgeText}>{getIntentBadge(currentIntent).label}</Text>
          </Animated.View>
        )}
        
        {showFreeLimit && (
          <View style={styles.limitBanner}>
            <Text style={styles.limitText}>
              {remainingFreeMessages} free {remainingFreeMessages === 1 ? 'message' : 'messages'} remaining
            </Text>
          </View>
        )}
        
        {pendingSchedule && (
          <View style={styles.scheduleApprovalCard}>
            <View style={styles.scheduleApprovalHeader}>
              <Calendar size={20} color={Colors.accent} />
              <Text style={styles.scheduleApprovalTitle}>Schedule Ready</Text>
            </View>
            <Text style={styles.scheduleApprovalName}>{pendingSchedule.title}</Text>
            <Text style={styles.scheduleApprovalInfo}>
              {pendingSchedule.timeBlocks.length} time blocks
            </Text>
            <View style={styles.scheduleApprovalActions}>
              <Pressable
                style={styles.rejectButton}
                onPress={handleRejectSchedule}
              >
                <X size={18} color={Colors.textSecondary} />
                <Text style={styles.rejectButtonText}>Dismiss</Text>
              </Pressable>
              <Pressable
                style={styles.approveButton}
                onPress={handleApproveSchedule}
              >
                <Check size={18} color={Colors.textInverse} />
                <Text style={styles.approveButtonText}>Add to Schedules</Text>
              </Pressable>
            </View>
          </View>
        )}
        
        {state.showQuestionsPrompt && (
          <View style={styles.questionsPromptCard}>
            <View style={styles.questionsPromptHeader}>
              <HelpCircle size={20} color="#8B5CF6" />
              <Text style={styles.questionsPromptTitle}>Quick Questions</Text>
            </View>
            <Text style={styles.questionsPromptText}>
              I have a few questions that will help me understand you better. Would you like to answer them?
            </Text>
            <View style={styles.questionsPromptActions}>
              <Pressable
                style={styles.rejectButton}
                onPress={hideQuestionsPrompt}
              >
                <X size={18} color={Colors.textSecondary} />
                <Text style={styles.rejectButtonText}>Not now</Text>
              </Pressable>
              <Pressable
                style={styles.questionsApproveButton}
                onPress={handleStartQuestions}
              >
                <Check size={18} color={Colors.textInverse} />
                <Text style={styles.approveButtonText}>Let&apos;s go</Text>
              </Pressable>
            </View>
          </View>
        )}
        
        <View style={styles.inputArea}>
          {inputMode === 'voice' ? (
            <View style={styles.voiceInputContainer}>
              <MazoButton
                onTranscription={handleVoiceTranscription}
                onRecordingStart={handleVoiceStart}
                onRecordingEnd={handleVoiceEnd}
                disabled={isLoading}
                size={100}
                coachId={selectedCoach?.id}
                coachTone={'isCustom' in selectedCoach ? selectedCoach.tone : selectedCoach?.tone}
              />
              <Pressable
                onPress={toggleInputMode}
                style={styles.modeToggle}
                hitSlop={8}
              >
                <Keyboard size={18} color={Colors.textSecondary} />
                <Text style={styles.modeToggleText}>Type instead</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.textInputContainer}>
              <ChatInput
                onSend={(text) => handleSend(text, false)}
                disabled={isLoading}
                placeholder="Share what's on your mind..."
              />
              <Pressable
                onPress={toggleInputMode}
                style={styles.voiceToggle}
                hitSlop={8}
              >
                <VoiceButton
                  onTranscription={handleVoiceTranscription}
                  onRecordingStart={handleVoiceStart}
                  onRecordingEnd={handleVoiceEnd}
                  disabled={isLoading}
                  size="small"
                />
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  welcomeScroll: {
    flex: 1,
  },
  welcomeScrollContent: {
    paddingBottom: 200,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  faceContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '400' as const,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 36,
  },
  welcomeTitleBold: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 36,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 24,
    lineHeight: 24,
  },
  selectCoachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 30,
    marginHorizontal: 40,
    gap: 10,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  selectCoachButtonText: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  promptsSection: {
    marginTop: 8,
  },
  promptsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.accent,
  },
  promptsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  promptCard: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    minWidth: 160,
    maxWidth: 200,
  },
  promptText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
    lineHeight: 20,
  },
  promptArrow: {
    marginTop: 8,
    transform: [{ rotate: '45deg' }],
  },
  promptCardPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.8,
  },
  historySection: {
    marginTop: 32,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  historyItemContent: {
    flex: 1,
    marginRight: 12,
  },
  historyCoachName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  historyMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyTime: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  historyItemPressed: {
    backgroundColor: Colors.backgroundSecondary,
    transform: [{ scale: 0.98 }],
  },
  welcomeInputArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  welcomeVoiceContainer: {
    alignItems: 'center',
  },
  welcomeTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  chatContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 16,
    flexGrow: 1,
  },
  headerButton: {
    padding: 8,
  },
  limitBanner: {
    backgroundColor: Colors.warning,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  limitText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  inputArea: {
    paddingBottom: Platform.OS === 'ios' ? 20 : 16,
    backgroundColor: Colors.background,
  },
  voiceInputContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  modeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
  },
  modeToggleText: {
    marginLeft: 6,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    gap: 8,
  },
  voiceToggle: {
    marginBottom: 4,
  },
  voiceToggleSmall: {
    marginBottom: 4,
  },
  intentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginBottom: 8,
  },
  intentBadgeText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.textInverse,
  },
  scheduleApprovalCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  scheduleApprovalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  scheduleApprovalTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.accent,
  },
  scheduleApprovalName: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  scheduleApprovalInfo: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  scheduleApprovalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.backgroundSecondary,
    gap: 6,
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
  },
  approveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    gap: 6,
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textInverse,
  },
  questionsPromptCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#8B5CF6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  questionsPromptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  questionsPromptTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#8B5CF6',
  },
  questionsPromptText: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  questionsPromptActions: {
    flexDirection: 'row',
    gap: 12,
  },
  questionsApproveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    gap: 6,
  },
  toolResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginVertical: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.accentLight,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  toolResultText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500' as const,
    flex: 1,
  },
  toolLoadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginVertical: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
  },
  toolLoadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
});
