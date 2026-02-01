import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  TextInput,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Brain,
  Users,
  User,
  ChevronRight,
  Heart,
  Target,
  CheckSquare,
  Lightbulb,
  AlertCircle,
  Clock,
  Trash2,
  Edit3,
  Check,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { coaches } from '@/constants/coaches';
import Colors from '@/constants/colors';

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

const headerStyles = StyleSheet.create({
  faceContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F8F7F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  eyesRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  eye: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#3A3A3A',
  },
  smile: {
    width: 18,
    height: 9,
    borderBottomLeftRadius: 9,
    borderBottomRightRadius: 9,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#3A3A3A',
  },
});

type SettingsSection = 'memory' | 'context' | 'aboutYou';
type MemorySubsection = 'preferences' | 'goals' | 'tasks' | 'ideas' | 'problems' | 'constraints';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    state,
    updateUserContext,
    updatePreference,
    deletePreference,
    deleteGoal,
    deleteTask,
  } = useApp();

  const { memory, userContext, selectedCoachId } = state;

  const [activeSection, setActiveSection] = useState<SettingsSection | null>(null);
  const [expandedMemory, setExpandedMemory] = useState<Record<MemorySubsection, boolean>>({
    preferences: true,
    goals: true,
    tasks: false,
    ideas: false,
    problems: false,
    constraints: false,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const [contextValues, setContextValues] = useState(userContext.values);
  const [contextFocus, setContextFocus] = useState(userContext.currentFocus);
  const [contextConstraints, setContextConstraints] = useState(userContext.constraints);
  const [userName, setUserName] = useState(userContext.name || '');
  const [userAge, setUserAge] = useState(userContext.age || '');

  const toggleMemorySection = useCallback((section: MemorySubsection) => {
    setExpandedMemory((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const handleEditPreference = useCallback((id: string, currentValue: string) => {
    setEditingId(id);
    setEditValue(currentValue);
  }, []);

  const handleSavePreference = useCallback((id: string) => {
    if (editValue.trim()) {
      updatePreference(id, { value: editValue.trim() });
    }
    setEditingId(null);
    setEditValue('');
  }, [editValue, updatePreference]);

  const handleDeletePreference = useCallback((id: string) => {
    Alert.alert(
      'Delete Memory',
      'Are you sure you want to remove this from your memory?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deletePreference(id) },
      ]
    );
  }, [deletePreference]);

  const handleDeleteGoal = useCallback((id: string) => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to remove this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) },
      ]
    );
  }, [deleteGoal]);

  const handleDeleteTask = useCallback((id: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to remove this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteTask(id) },
      ]
    );
  }, [deleteTask]);

  const handleContextChange = useCallback((field: 'values' | 'currentFocus' | 'constraints', value: string) => {
    if (field === 'values') setContextValues(value);
    if (field === 'currentFocus') setContextFocus(value);
    if (field === 'constraints') setContextConstraints(value);
    updateUserContext({ [field]: value });
  }, [updateUserContext]);

  const handleAboutYouChange = useCallback((field: 'name' | 'age', value: string) => {
    if (field === 'name') setUserName(value);
    if (field === 'age') setUserAge(value);
    updateUserContext({ [field]: value });
  }, [updateUserContext]);

  const getCategoryLabel = (category?: string) => {
    const labels: Record<string, string> = {
      like: 'Things I Love',
      dislike: 'Things I Avoid',
      value: 'What I Value',
      habit: 'My Habits',
      interest: 'My Interests',
      other: 'Other',
    };
    return labels[category || 'other'] || 'Other';
  };

  const groupedPreferences = memory.preferences.reduce((acc, pref) => {
    const category = pref.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(pref);
    return acc;
  }, {} as Record<string, typeof memory.preferences>);

  const memoryCount = memory.preferences.length + memory.goals.length + memory.tasks.length + 
    memory.ideas.length + memory.problems.length + memory.constraints.length;

  const selectedCoach = coaches.find(c => c.id === selectedCoachId);

  const renderMemoryContent = () => (
    <View style={styles.sectionContent}>
      {memoryCount === 0 ? (
        <View style={styles.emptyState}>
          <Brain size={40} color={Colors.textTertiary} />
          <Text style={styles.emptyText}>No memories yet</Text>
          <Text style={styles.emptySubtext}>Talk to your coach to build your memory</Text>
        </View>
      ) : (
        <>
          {memory.preferences.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('preferences')}
              >
                <Heart size={18} color={Colors.accent} />
                <Text style={styles.memorySectionTitle}>Preferences & Values</Text>
                <Text style={styles.memorySectionCount}>{memory.preferences.length}</Text>
                {expandedMemory.preferences ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.preferences && (
                <View style={styles.memorySectionContent}>
                  {Object.entries(groupedPreferences).map(([category, prefs]) => (
                    <View key={category} style={styles.categoryGroup}>
                      <Text style={styles.categoryLabel}>{getCategoryLabel(category)}</Text>
                      {prefs.map((pref) => (
                        <View key={pref.id} style={styles.memoryItem}>
                          {editingId === pref.id ? (
                            <View style={styles.editContainer}>
                              <TextInput
                                style={styles.editInput}
                                value={editValue}
                                onChangeText={setEditValue}
                                autoFocus
                                multiline
                              />
                              <Pressable
                                style={styles.editButton}
                                onPress={() => handleSavePreference(pref.id)}
                              >
                                <Check size={18} color={Colors.success} />
                              </Pressable>
                              <Pressable
                                style={styles.editButton}
                                onPress={() => setEditingId(null)}
                              >
                                <X size={18} color={Colors.textTertiary} />
                              </Pressable>
                            </View>
                          ) : (
                            <>
                              <Text style={styles.memoryText}>{pref.value}</Text>
                              <View style={styles.memoryActions}>
                                <Pressable
                                  style={styles.actionButton}
                                  onPress={() => handleEditPreference(pref.id, pref.value)}
                                  hitSlop={8}
                                >
                                  <Edit3 size={16} color={Colors.textTertiary} />
                                </Pressable>
                                <Pressable
                                  style={styles.actionButton}
                                  onPress={() => handleDeletePreference(pref.id)}
                                  hitSlop={8}
                                >
                                  <Trash2 size={16} color={Colors.error} />
                                </Pressable>
                              </View>
                            </>
                          )}
                        </View>
                      ))}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {memory.goals.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('goals')}
              >
                <Target size={18} color={Colors.accent} />
                <Text style={styles.memorySectionTitle}>Goals</Text>
                <Text style={styles.memorySectionCount}>{memory.goals.length}</Text>
                {expandedMemory.goals ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.goals && (
                <View style={styles.memorySectionContent}>
                  {memory.goals.map((goal) => (
                    <View key={goal.id} style={styles.goalItem}>
                      <View style={styles.goalContent}>
                        <Text style={styles.goalTitle}>{goal.title}</Text>
                        <Text style={styles.goalDescription}>{goal.description}</Text>
                        <View style={styles.goalMeta}>
                          <View style={[
                            styles.badge,
                            goal.priority === 'high' && styles.badgeHigh,
                            goal.priority === 'medium' && styles.badgeMedium,
                          ]}>
                            <Text style={styles.badgeText}>{goal.priority}</Text>
                          </View>
                          <View style={[
                            styles.badge,
                            goal.status === 'active' && styles.badgeActive,
                          ]}>
                            <Text style={styles.badgeText}>{goal.status}</Text>
                          </View>
                        </View>
                      </View>
                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => handleDeleteGoal(goal.id)}
                        hitSlop={8}
                      >
                        <Trash2 size={16} color={Colors.error} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {memory.tasks.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('tasks')}
              >
                <CheckSquare size={18} color={Colors.accent} />
                <Text style={styles.memorySectionTitle}>Tasks</Text>
                <Text style={styles.memorySectionCount}>{memory.tasks.length}</Text>
                {expandedMemory.tasks ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.tasks && (
                <View style={styles.memorySectionContent}>
                  {memory.tasks.map((task) => (
                    <View key={task.id} style={styles.taskItem}>
                      <View style={styles.taskContent}>
                        <Text style={[
                          styles.taskTitle,
                          task.status === 'completed' && styles.taskCompleted,
                        ]}>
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
                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => handleDeleteTask(task.id)}
                        hitSlop={8}
                      >
                        <Trash2 size={16} color={Colors.error} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {memory.ideas.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('ideas')}
              >
                <Lightbulb size={18} color={Colors.accent} />
                <Text style={styles.memorySectionTitle}>Ideas</Text>
                <Text style={styles.memorySectionCount}>{memory.ideas.length}</Text>
                {expandedMemory.ideas ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.ideas && (
                <View style={styles.memorySectionContent}>
                  {memory.ideas.map((idea) => (
                    <View key={idea.id} style={styles.ideaItem}>
                      <Text style={styles.ideaText}>{idea.content}</Text>
                      {idea.category && (
                        <Text style={styles.ideaCategory}>{idea.category}</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {memory.problems.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('problems')}
              >
                <AlertCircle size={18} color={Colors.warning} />
                <Text style={styles.memorySectionTitle}>Challenges</Text>
                <Text style={styles.memorySectionCount}>{memory.problems.length}</Text>
                {expandedMemory.problems ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.problems && (
                <View style={styles.memorySectionContent}>
                  {memory.problems.map((problem) => (
                    <View key={problem.id} style={styles.problemItem}>
                      <Text style={styles.problemText}>{problem.description}</Text>
                      <View style={[
                        styles.badge,
                        problem.urgency === 'high' && styles.badgeHigh,
                      ]}>
                        <Text style={styles.badgeText}>{problem.urgency}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {memory.constraints.length > 0 && (
            <View style={styles.memorySection}>
              <Pressable
                style={styles.memorySectionHeader}
                onPress={() => toggleMemorySection('constraints')}
              >
                <Clock size={18} color={Colors.textSecondary} />
                <Text style={styles.memorySectionTitle}>Constraints</Text>
                <Text style={styles.memorySectionCount}>{memory.constraints.length}</Text>
                {expandedMemory.constraints ? (
                  <ChevronUp size={18} color={Colors.textTertiary} />
                ) : (
                  <ChevronDown size={18} color={Colors.textTertiary} />
                )}
              </Pressable>
              
              {expandedMemory.constraints && (
                <View style={styles.memorySectionContent}>
                  {memory.constraints.map((constraint) => (
                    <View key={constraint.id} style={styles.constraintItem}>
                      <Text style={styles.constraintText}>{constraint.description}</Text>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{constraint.type}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );

  const renderContextContent = () => (
    <View style={styles.sectionContent}>
      <Text style={styles.contextIntro}>
        Share a bit about yourself to help your guide offer more relevant guidance. This is completely optional.
      </Text>

      <View style={styles.contextField}>
        <Text style={styles.contextLabel}>What matters to you?</Text>
        <Text style={styles.contextHint}>Your core values shape the guidance you receive.</Text>
        <TextInput
          style={styles.contextInput}
          value={contextValues}
          onChangeText={(text) => handleContextChange('values', text)}
          placeholder="e.g., Family, creative work, health, learning..."
          placeholderTextColor={Colors.textTertiary}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.contextField}>
        <Text style={styles.contextLabel}>Current focus</Text>
        <Text style={styles.contextHint}>What are you working on or thinking about right now?</Text>
        <TextInput
          style={styles.contextInput}
          value={contextFocus}
          onChangeText={(text) => handleContextChange('currentFocus', text)}
          placeholder="e.g., Launching a project, finding balance..."
          placeholderTextColor={Colors.textTertiary}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.contextField}>
        <Text style={styles.contextLabel}>Any constraints?</Text>
        <Text style={styles.contextHint}>Knowing your limitations helps tailor realistic guidance.</Text>
        <TextInput
          style={styles.contextInput}
          value={contextConstraints}
          onChangeText={(text) => handleContextChange('constraints', text)}
          placeholder="e.g., Limited time, low energy, feeling overwhelmed..."
          placeholderTextColor={Colors.textTertiary}
          multiline
          textAlignVertical="top"
        />
      </View>

      <Text style={styles.contextFooter}>
        Your context is saved locally and used to personalize your coaching conversations.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E8E4F4', '#F5F3FA', Colors.background]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <AnimatedHeaderFace />
            <Text style={styles.pageTitle}>Settings</Text>
          </View>
        </View>

      <View style={styles.sectionsContainer}>
        <Pressable
          style={[styles.sectionCard, activeSection === 'memory' && styles.sectionCardActive]}
          onPress={() => setActiveSection(activeSection === 'memory' ? null : 'memory')}
        >
          <View style={styles.sectionCardHeader}>
            <View style={styles.sectionCardIcon}>
              <Brain size={22} color={Colors.accent} />
            </View>
            <View style={styles.sectionCardInfo}>
              <Text style={styles.sectionCardTitle}>Memory</Text>
              <Text style={styles.sectionCardSubtitle}>
                {memoryCount} items stored
              </Text>
            </View>
            <ChevronRight
              size={20}
              color={Colors.textTertiary}
              style={activeSection === 'memory' ? { transform: [{ rotate: '90deg' }] } : undefined}
            />
          </View>
        </Pressable>
        {activeSection === 'memory' && renderMemoryContent()}

        <Pressable
          style={styles.sectionCard}
          onPress={() => router.push('/(tabs)/coaches')}
        >
          <View style={styles.sectionCardHeader}>
            <View style={styles.sectionCardIcon}>
              <Users size={22} color={Colors.accent} />
            </View>
            <View style={styles.sectionCardInfo}>
              <Text style={styles.sectionCardTitle}>Coaches</Text>
              <Text style={styles.sectionCardSubtitle}>
                {selectedCoach ? `Current: ${selectedCoach.name}` : 'Browse & create coaches'}
              </Text>
            </View>
            <ChevronRight
              size={20}
              color={Colors.textTertiary}
            />
          </View>
        </Pressable>

        <Pressable
          style={[styles.sectionCard, activeSection === 'aboutYou' && styles.sectionCardActive]}
          onPress={() => setActiveSection(activeSection === 'aboutYou' ? null : 'aboutYou')}
        >
          <View style={styles.sectionCardHeader}>
            <View style={styles.sectionCardIcon}>
              <User size={22} color={Colors.accent} />
            </View>
            <View style={styles.sectionCardInfo}>
              <Text style={styles.sectionCardTitle}>About You</Text>
              <Text style={styles.sectionCardSubtitle}>
                {userName ? userName : 'Add your name & details'}
              </Text>
            </View>
            <ChevronRight
              size={20}
              color={Colors.textTertiary}
              style={activeSection === 'aboutYou' ? { transform: [{ rotate: '90deg' }] } : undefined}
            />
          </View>
        </Pressable>
        {activeSection === 'aboutYou' && (
          <View style={styles.sectionContent}>
            <Text style={styles.contextIntro}>
              Help your coach personalize guidance by sharing a bit about yourself.
            </Text>

            <View style={styles.contextField}>
              <Text style={styles.contextLabel}>Your Name</Text>
              <Text style={styles.contextHint}>How should your coach address you?</Text>
              <TextInput
                style={styles.aboutYouInput}
                value={userName}
                onChangeText={(text) => handleAboutYouChange('name', text)}
                placeholder="Enter your name"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            <View style={styles.contextField}>
              <Text style={styles.contextLabel}>Your Age (Optional)</Text>
              <Text style={styles.contextHint}>Helps tailor advice to your life stage</Text>
              <TextInput
                style={styles.aboutYouInput}
                value={userAge}
                onChangeText={(text) => handleAboutYouChange('age', text)}
                placeholder="e.g., 25"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="number-pad"
              />
            </View>

            <Text style={styles.contextFooter}>
              This info is stored locally and used to personalize your experience.
            </Text>
          </View>
        )}

        <Pressable
          style={[styles.sectionCard, activeSection === 'context' && styles.sectionCardActive]}
          onPress={() => setActiveSection(activeSection === 'context' ? null : 'context')}
        >
          <View style={styles.sectionCardHeader}>
            <View style={styles.sectionCardIcon}>
              <Heart size={22} color={Colors.accent} />
            </View>
            <View style={styles.sectionCardInfo}>
              <Text style={styles.sectionCardTitle}>Context</Text>
              <Text style={styles.sectionCardSubtitle}>Personal values & focus</Text>
            </View>
            <ChevronRight
              size={20}
              color={Colors.textTertiary}
              style={activeSection === 'context' ? { transform: [{ rotate: '90deg' }] } : undefined}
            />
          </View>
        </Pressable>
        {activeSection === 'context' && renderContextContent()}
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  sectionsContainer: {
    gap: 12,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
  },
  sectionCardActive: {
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  sectionCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCardInfo: {
    flex: 1,
  },
  sectionCardTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  sectionCardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sectionContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  memorySection: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  memorySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  memorySectionTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    flex: 1,
  },
  memorySectionCount: {
    fontSize: 13,
    color: Colors.textTertiary,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  memorySectionContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  categoryGroup: {
    marginBottom: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: Colors.accent,
    marginBottom: 8,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  memoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  memoryText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  memoryActions: {
    flexDirection: 'row',
    gap: 10,
    marginLeft: 10,
  },
  actionButton: {
    padding: 4,
  },
  editContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.surface,
    borderRadius: 6,
    padding: 8,
    minHeight: 32,
  },
  editButton: {
    padding: 4,
  },
  goalItem: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 2,
  },
  goalDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 6,
  },
  goalMeta: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  badgeHigh: {
    backgroundColor: '#FDECEA',
  },
  badgeMedium: {
    backgroundColor: '#FEF3E2',
  },
  badgeActive: {
    backgroundColor: Colors.accentLight,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14,
    color: Colors.text,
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
    fontSize: 11,
    color: Colors.textTertiary,
  },
  ideaItem: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  ideaText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  ideaCategory: {
    fontSize: 11,
    color: Colors.accent,
    marginTop: 4,
    fontWeight: '500' as const,
  },
  problemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  problemText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  constraintItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  constraintText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  contextIntro: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  contextField: {
    marginBottom: 20,
  },
  contextLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  contextHint: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginBottom: 10,
    lineHeight: 18,
  },
  contextInput: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    minHeight: 80,
    lineHeight: 20,
  },
  contextFooter: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 8,
  },
  aboutYouInput: {
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    height: 48,
  },
});
