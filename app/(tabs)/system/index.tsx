import React, { useCallback, useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  RefreshControl,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Target,
  CheckSquare,
  Lightbulb,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronRight,
  Calendar,
  Heart,
  Brain,
  Zap,
  X,
  CalendarDays,
  Mic,
  MessageCircle,
  Wand2,
} from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { DetectedIntent } from '@/types';
import Colors from '@/constants/colors';
import { PersonalizedReadyScreen } from '@/components/PersonalizedReadyScreen';

function AnimatedHeaderFace() {
  const eyeLeftAnim = useRef(new Animated.Value(0)).current;
  const eyeRightAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const smileAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const blinkLoop = () => {
      const delay = 2500 + Math.random() * 2500;
      setTimeout(() => {
        Animated.sequence([
          Animated.timing(blinkAnim, {
            toValue: 0.1,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(blinkAnim, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ]).start(() => blinkLoop());
      }, delay);
    };
    blinkLoop();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -3,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(smileAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(smileAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    const eyeLoop = () => {
      const randomDelay = 3000 + Math.random() * 4000;
      setTimeout(() => {
        Animated.sequence([
          Animated.parallel([
            Animated.timing(eyeLeftAnim, {
              toValue: 2,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(eyeRightAnim, {
              toValue: 2,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
          Animated.delay(800),
          Animated.parallel([
            Animated.timing(eyeLeftAnim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(eyeRightAnim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => eyeLoop());
      }, randomDelay);
    };
    eyeLoop();

    return () => {
      blinkAnim.stopAnimation();
      bounceAnim.stopAnimation();
      smileAnim.stopAnimation();
      eyeLeftAnim.stopAnimation();
      eyeRightAnim.stopAnimation();
    };
  }, [blinkAnim, bounceAnim, smileAnim, eyeLeftAnim, eyeRightAnim]);

  const smileScale = smileAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  return (
    <Animated.View
      style={[
        headerStyles.faceContainer,
        { transform: [{ translateY: bounceAnim }] },
      ]}
    >
      <View style={headerStyles.eyesRow}>
        <Animated.View
          style={[
            headerStyles.eye,
            {
              transform: [
                { translateX: eyeLeftAnim },
                { scaleY: blinkAnim },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            headerStyles.eye,
            {
              transform: [
                { translateX: eyeRightAnim },
                { scaleY: blinkAnim },
              ],
            },
          ]}
        />
      </View>
      <Animated.View
        style={[
          headerStyles.smile,
          { transform: [{ scale: smileScale }] },
        ]}
      />
    </Animated.View>
  );
}

function AnimatedGradientHeader({ children, topInset }: { children: React.ReactNode; topInset: number }) {
  const colorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(colorAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(colorAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [colorAnim]);

  const backgroundColor = colorAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['#7C5CE0', '#9D6BF0', '#6B8CF0', '#8B6BDB', '#7C5CE0'],
  });

  return (
    <View style={headerStyles.headerOuterWrapper}>
      <Animated.View style={[headerStyles.headerMain, { backgroundColor }]}>
        <View style={[headerStyles.gradientContent, { paddingTop: topInset + 24 }]}>{children}</View>

      </Animated.View>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  headerOuterWrapper: {
    marginHorizontal: -20,
    marginTop: -20,
    marginBottom: 20,
  },
  headerMain: {
    overflow: 'hidden',
  },

  gradientContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 32,
  },
  faceContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A3B8C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  eyesRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 5,
  },
  eye: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3A3A3A',
  },
  smile: {
    width: 20,
    height: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#3A3A3A',
  },
  textContainer: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitleGradient: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitleGradient: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '500' as const,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default function SystemScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    generateDailyPlan,
    generateWeeklyDirection,
    isGeneratingPlan,
    isGeneratingWeekly,
    updateTask,
    clearIntent,
    generateSchedule,
    isGeneratingSchedule,
    triggerSystemReadyScreen,
    dismissSystemReadyScreen,
    triggerCelebration,
    unlockSession,
  } = useApp();
  const { isPro } = useSubscription();

  const { memory, detectedIntents, schedulingData, showSystemReadyScreen, hasSeenSystemReady, sessions, selectedCoachId } = state;
  const activeGoals = memory.goals.filter((g) => g.status === 'active');
  const pendingTasks = memory.tasks.filter((t) => t.status === 'pending');
  const openProblems = memory.problems.filter((p) => p.status === 'open');

  const totalInsights = memory.preferences.length + memory.goals.length + memory.tasks.length;
  const personalizedTopic = memory.goals.length > 0
    ? 'your goals'
    : memory.preferences.length > 0
      ? 'your journey'
      : 'your experience';

  const isEmpty =
    activeGoals.length === 0 &&
    pendingTasks.length === 0 &&
    memory.ideas.length === 0 &&
    openProblems.length === 0;

  useEffect(() => {
    if (!hasSeenSystemReady && totalInsights >= 3) {
      triggerSystemReadyScreen();
    }
  }, [hasSeenSystemReady, totalInsights, triggerSystemReadyScreen]);

  const [scheduleView, setScheduleView] = useState<'daily' | 'weekly'>('daily');

  const sparkleAnim1 = useRef(new Animated.Value(0)).current;
  const sparkleAnim2 = useRef(new Animated.Value(0)).current;
  const sparkleAnim3 = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isEmpty && detectedIntents.length === 0) {
      const createSparkleAnimation = (anim: Animated.Value, delay: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(anim, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 1500,
              useNativeDriver: true,
            }),
          ])
        );
      };

      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );

      createSparkleAnimation(sparkleAnim1, 0).start();
      createSparkleAnimation(sparkleAnim2, 500).start();
      createSparkleAnimation(sparkleAnim3, 1000).start();
      pulseAnimation.start();

      return () => {
        sparkleAnim1.stopAnimation();
        sparkleAnim2.stopAnimation();
        sparkleAnim3.stopAnimation();
        pulseAnim.stopAnimation();
      };
    }
  }, [isEmpty, detectedIntents.length, sparkleAnim1, sparkleAnim2, sparkleAnim3, pulseAnim]);

  const HOURS = Array.from({ length: 16 }, (_, i) => {
    const hour = i + 6;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return { hour, label: `${displayHour}:00 ${ampm}` };
  });

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getActivityForHour = (hour: number) => {
    if (!schedulingData.generatedSchedule) return null;
    return schedulingData.generatedSchedule.timeBlocks.find((block) => {
      const startHour = parseInt(block.startTime.split(':')[0], 10);
      const endHour = parseInt(block.endTime.split(':')[0], 10);
      return hour >= startHour && hour < endHour;
    });
  };

  const getIntentIcon = (type: DetectedIntent) => {
    const icons: Record<DetectedIntent, React.ReactNode> = {
      scheduling: <Calendar size={20} color={Colors.textInverse} />,
      goal_setting: <Target size={20} color={Colors.textInverse} />,
      reflection: <Brain size={20} color={Colors.textInverse} />,
      preference_sharing: <Heart size={20} color={Colors.textInverse} />,
      problem_solving: <AlertCircle size={20} color={Colors.textInverse} />,
      planning: <Lightbulb size={20} color={Colors.textInverse} />,
      general: <Sparkles size={20} color={Colors.textInverse} />,
    };
    return icons[type];
  };

  const handleIntentAction = useCallback((intentId: string, type: DetectedIntent) => {
    if (type === 'scheduling') {
      if (schedulingData.isComplete) {
        generateSchedule(undefined);
      } else {
        router.push('/(tabs)/chat');
      }
    } else if (type === 'preference_sharing') {
      router.push('/(tabs)/memory');
    } else {
      router.push('/(tabs)/chat');
    }
    clearIntent(intentId);
  }, [schedulingData.isComplete, generateSchedule, clearIntent, router]);

  const handleRefresh = useCallback(() => {
    generateDailyPlan(undefined);
    generateWeeklyDirection(undefined);
  }, [generateDailyPlan, generateWeeklyDirection]);

  const handleGeneratePlan = useCallback(() => {
    if (!isPro && !memory.dailyPlan) {
      generateDailyPlan(undefined);
    } else if (isPro) {
      generateDailyPlan(undefined);
    } else {
      router.push('/paywall');
    }
  }, [isPro, memory.dailyPlan, generateDailyPlan, router]);

  const handleToggleTask = useCallback(
    (taskId: string, currentStatus: string) => {
      const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
      const task = memory.tasks.find(t => t.id === taskId);
      updateTask(taskId, { status: newStatus as 'pending' | 'completed' });

      // Check if completing a task that unlocks a session
      if (newStatus === 'completed' && selectedCoachId) {
        const currentSession = sessions[selectedCoachId];
        if (currentSession?.sessionLocked && currentSession?.pendingActionTaskId) {
          // Check if task title matches pending action (flexible matching)
          if (task?.title) {
            triggerCelebration(task.title);
            unlockSession(selectedCoachId);
          }
        }
      }
    },
    [updateTask, selectedCoachId, sessions, memory.tasks, triggerCelebration, unlockSession]
  );

  if (showSystemReadyScreen) {
    return (
      <PersonalizedReadyScreen
        preferencesCount={totalInsights}
        personalizedTopic={personalizedTopic}
        onContinue={dismissSystemReadyScreen}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isGeneratingPlan || isGeneratingWeekly}
          onRefresh={handleRefresh}
          tintColor={Colors.accent}
        />
      }
    >
      <AnimatedGradientHeader topInset={insets.top}>
        <AnimatedHeaderFace />
        <View style={headerStyles.textContainer}>
          <Text style={headerStyles.headerTitleGradient}>Your System</Text>
          <Text style={headerStyles.headerSubtitleGradient}>Everything personalized for you</Text>
        </View>
      </AnimatedGradientHeader>

      {detectedIntents.length > 0 && (
        <View style={styles.actionsSection}>
          <View style={styles.actionsSectionHeader}>
            <Zap size={18} color={Colors.accent} />
            <Text style={styles.actionsSectionTitle}>Actions Available</Text>
          </View>
          {detectedIntents.map((intent) => (
            <View key={intent.id} style={styles.actionCard}>
              <Pressable
                style={styles.actionButton}
                onPress={() => handleIntentAction(intent.id, intent.type)}
              >
                <View style={styles.actionIconContainer}>
                  {getIntentIcon(intent.type)}
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionLabel}>{intent.label}</Text>
                  <Text style={styles.actionDescription}>{intent.description}</Text>
                </View>
                <ChevronRight size={20} color={Colors.textTertiary} />
              </Pressable>
              <Pressable
                style={styles.dismissButton}
                onPress={() => clearIntent(intent.id)}
                hitSlop={8}
              >
                <X size={16} color={Colors.textTertiary} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {isEmpty && detectedIntents.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyHero}>
            <LinearGradient
              colors={['rgba(124, 154, 130, 0.08)', 'rgba(124, 154, 130, 0.02)', 'transparent']}
              style={styles.emptyGradient}
            />

            <View style={styles.sparkleContainer}>
              <Animated.View
                style={[
                  styles.sparkle,
                  styles.sparkle1,
                  {
                    opacity: sparkleAnim1,
                    transform: [{
                      scale: sparkleAnim1.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 1],
                      }),
                    }],
                  },
                ]}
              >
                <Sparkles size={16} color={Colors.accent} />
              </Animated.View>
              <Animated.View
                style={[
                  styles.sparkle,
                  styles.sparkle2,
                  {
                    opacity: sparkleAnim2,
                    transform: [{
                      scale: sparkleAnim2.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 1],
                      }),
                    }],
                  },
                ]}
              >
                <Sparkles size={12} color="#8B7EC8" />
              </Animated.View>
              <Animated.View
                style={[
                  styles.sparkle,
                  styles.sparkle3,
                  {
                    opacity: sparkleAnim3,
                    transform: [{
                      scale: sparkleAnim3.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 1],
                      }),
                    }],
                  },
                ]}
              >
                <Sparkles size={14} color={Colors.warning} />
              </Animated.View>

              <Animated.View
                style={[
                  styles.mainIconContainer,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              >
                <LinearGradient
                  colors={[Colors.accent, Colors.accentDark]}
                  style={styles.mainIconGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Wand2 size={32} color="#FFFFFF" />
                </LinearGradient>
              </Animated.View>
            </View>

            <Text style={styles.emptyTitle}>Your personal system awaits</Text>
            <Text style={styles.emptySubtitle}>
              Have a conversation with your AI coach to build a system tailored just for you
            </Text>
          </View>

          <View style={styles.featuresContainer}>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <MessageCircle size={18} color={Colors.accent} />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Share your story</Text>
                <Text style={styles.featureDesc}>Talk about goals, challenges & dreams</Text>
              </View>
            </View>

            <View style={styles.featureDivider} />

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Brain size={18} color="#8B7EC8" />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>AI understands you</Text>
                <Text style={styles.featureDesc}>Creates personalized insights & plans</Text>
              </View>
            </View>

            <View style={styles.featureDivider} />

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Target size={18} color={Colors.warning} />
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Track progress</Text>
                <Text style={styles.featureDesc}>Goals, tasks & schedules appear here</Text>
              </View>
            </View>
          </View>

          <Pressable
            style={styles.startButton}
            onPress={() => router.push('/(tabs)/chat')}
          >
            <LinearGradient
              colors={[Colors.accent, Colors.accentDark]}
              style={styles.startButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Mic size={20} color="#FFFFFF" />
              <Text style={styles.startButtonText}>Start Conversation</Text>
            </LinearGradient>
          </Pressable>

          <Text style={styles.emptyHint}>Takes just 2 minutes to get started</Text>
        </View>
      ) : !isEmpty ? (
        <>
          {memory.dailyPlan && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Calendar size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>Today&apos;s Focus</Text>
              </View>
              <View style={styles.focusCard}>
                <Text style={styles.focusText}>{memory.dailyPlan.focus}</Text>
                {memory.dailyPlan.insights.length > 0 && (
                  <View style={styles.insightsContainer}>
                    {memory.dailyPlan.insights.map((insight, index) => (
                      <View key={index} style={styles.insightRow}>
                        <Lightbulb size={14} color={Colors.accent} />
                        <Text style={styles.insightText}>{insight}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {memory.weeklyDirection && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Target size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>This Week</Text>
              </View>
              <View style={styles.weeklyCard}>
                {memory.weeklyDirection.mainGoals.map((goal, index) => (
                  <View key={index} style={styles.weeklyGoal}>
                    <View style={styles.weeklyGoalDot} />
                    <Text style={styles.weeklyGoalText}>{goal}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {!memory.dailyPlan ? (
            <Pressable
              style={styles.generateButton}
              onPress={handleGeneratePlan}
              disabled={isGeneratingPlan}
            >
              <Sparkles size={20} color={Colors.textInverse} />
              <Text style={styles.generateButtonText}>
                {isGeneratingPlan ? 'Generating...' : 'Generate Daily Plan'}
              </Text>
            </Pressable>
          ) : null}

          {activeGoals.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Target size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>Active Goals</Text>
                <Text style={styles.sectionCount}>{activeGoals.length}</Text>
              </View>
              {activeGoals.slice(0, 5).map((goal) => (
                <View key={goal.id} style={styles.goalItem}>
                  <View style={styles.goalContent}>
                    <Text style={styles.goalTitle}>{goal.title}</Text>
                    <Text style={styles.goalDescription} numberOfLines={2}>
                      {goal.description}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.priorityBadge,
                      goal.priority === 'high' && styles.priorityHigh,
                      goal.priority === 'medium' && styles.priorityMedium,
                    ]}
                  >
                    <Text style={styles.priorityText}>{goal.priority}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {pendingTasks.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <CheckSquare size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>Tasks</Text>
                <Text style={styles.sectionCount}>{pendingTasks.length}</Text>
              </View>
              {pendingTasks.slice(0, 6).map((task) => (
                <Pressable
                  key={task.id}
                  style={styles.taskItem}
                  onPress={() => handleToggleTask(task.id, task.status)}
                >
                  <View
                    style={[
                      styles.taskCheckbox,
                      task.status === 'completed' && styles.taskChecked,
                    ]}
                  />
                  <View style={styles.taskContent}>
                    <Text
                      style={[
                        styles.taskTitle,
                        task.status === 'completed' && styles.taskCompleted,
                      ]}
                    >
                      {task.title}
                    </Text>
                    {task.estimatedMinutes && (
                      <View style={styles.taskMeta}>
                        <Clock size={12} color={Colors.textTertiary} />
                        <Text style={styles.taskMetaText}>
                          {task.estimatedMinutes} min
                        </Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}

          {memory.ideas.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Lightbulb size={20} color={Colors.accent} />
                <Text style={styles.sectionTitle}>Ideas</Text>
                <Text style={styles.sectionCount}>{memory.ideas.length}</Text>
              </View>
              {memory.ideas.slice(0, 4).map((idea) => (
                <View key={idea.id} style={styles.ideaItem}>
                  <Text style={styles.ideaText}>{idea.content}</Text>
                  {idea.category && (
                    <Text style={styles.ideaCategory}>{idea.category}</Text>
                  )}
                </View>
              ))}
            </View>
          ) : null}

          {openProblems.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AlertCircle size={20} color={Colors.warning} />
                <Text style={styles.sectionTitle}>Open Challenges</Text>
                <Text style={styles.sectionCount}>{openProblems.length}</Text>
              </View>
              {openProblems.slice(0, 4).map((problem) => (
                <View key={problem.id} style={styles.problemItem}>
                  <Text style={styles.problemText}>{problem.description}</Text>
                  <View
                    style={[
                      styles.urgencyBadge,
                      problem.urgency === 'high' && styles.urgencyHigh,
                    ]}
                  >
                    <Text style={styles.urgencyText}>{problem.urgency}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          <Pressable
            style={styles.chatPrompt}
            onPress={() => router.push('/(tabs)/chat')}
          >
            <Text style={styles.chatPromptText}>
              Tell your coach about your day
            </Text>
            <ChevronRight size={20} color={Colors.accent} />
          </Pressable>
        </>
      ) : null}

      {isGeneratingSchedule ? (
        <View style={styles.loadingOverlay}>
          <Text style={styles.loadingText}>Generating your schedule...</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 28,
    paddingTop: 8,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 20,
    padding: 16,
    marginLeft: 12,
    position: 'relative',
  },
  speechBubbleArrow: {
    position: 'absolute',
    left: -8,
    top: 18,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: '#FAFAFA',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  emptyHero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  emptyGradient: {
    position: 'absolute',
    top: -40,
    left: -60,
    right: -60,
    height: 280,
    borderRadius: 140,
  },
  sparkleContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  sparkle: {
    position: 'absolute',
  },
  sparkle1: {
    top: 8,
    right: 12,
  },
  sparkle2: {
    top: 20,
    left: 8,
  },
  sparkle3: {
    bottom: 16,
    right: 20,
  },
  mainIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  mainIconGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 12,
  },
  featuresContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 13,
    color: Colors.textTertiary,
  },
  featureDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 4,
  },
  startButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 16,
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    gap: 10,
  },
  startButtonText: {
    color: Colors.textInverse,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
    flex: 1,
  },
  sectionCount: {
    fontSize: 14,
    color: Colors.textTertiary,
    backgroundColor: Colors.backgroundSecondary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  focusCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  focusText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    lineHeight: 26,
  },
  insightsContainer: {
    marginTop: 16,
    gap: 8,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  insightText: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  weeklyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  weeklyGoal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weeklyGoalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  weeklyGoalText: {
    fontSize: 15,
    color: Colors.text,
    flex: 1,
  },
  generateButton: {
    backgroundColor: Colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    marginBottom: 24,
  },
  generateButtonText: {
    color: Colors.textInverse,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  goalItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.backgroundSecondary,
  },
  priorityHigh: {
    backgroundColor: '#FDECEA',
  },
  priorityMedium: {
    backgroundColor: '#FEF3E2',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  taskItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  taskChecked: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  taskMetaText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  ideaItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  ideaText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
  },
  ideaCategory: {
    fontSize: 12,
    color: Colors.accent,
    marginTop: 6,
    fontWeight: '500' as const,
  },
  problemItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  problemText: {
    fontSize: 15,
    color: Colors.text,
    flex: 1,
    lineHeight: 22,
  },
  urgencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.backgroundSecondary,
  },
  urgencyHigh: {
    backgroundColor: '#FDECEA',
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  chatPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    marginTop: 8,
  },
  chatPromptText: {
    fontSize: 15,
    color: Colors.accent,
    fontWeight: '500' as const,
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  actionsSectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  actionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionContent: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  dismissButton: {
    padding: 14,
  },
  scheduleCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  scheduleTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 16,
  },
  timeBlock: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  timeBlockTime: {
    width: 100,
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.accent,
  },
  timeBlockActivity: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  scheduleNotes: {
    marginTop: 12,
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  scheduleToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  toggleButtonActive: {
    backgroundColor: Colors.accent,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
  },
  toggleTextActive: {
    color: Colors.textInverse,
  },
  hourlyTable: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 10,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundSecondary,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableHeaderTime: {
    width: 80,
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
  },
  tableHeaderActivity: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableRowActive: {
    backgroundColor: Colors.accentLight,
  },
  tableTime: {
    width: 80,
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
  },
  tableActivity: {
    flex: 1,
    fontSize: 14,
    color: Colors.textTertiary,
  },
  tableActivityActive: {
    color: Colors.text,
    fontWeight: '500' as const,
  },
  weeklyTable: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 10,
    overflow: 'hidden',
  },
  weeklyHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  weeklyHeaderCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
    borderRightColor: Colors.borderLight,
  },
  weeklyHeaderText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  weeklyBody: {
    flexDirection: 'row',
    minHeight: 80,
  },
  weeklyCell: {
    flex: 1,
    padding: 6,
    borderRightWidth: 1,
    borderRightColor: Colors.borderLight,
    justifyContent: 'flex-start',
  },
  weeklyCellText: {
    fontSize: 11,
    color: Colors.text,
    lineHeight: 14,
  },
  weeklyCellEmpty: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  weeklyInsights: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  weeklyInsightsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 10,
  },
  loadingOverlay: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  loadingText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
