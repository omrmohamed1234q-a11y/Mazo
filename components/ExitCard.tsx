import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Pressable,
    Modal,
    Dimensions,
} from 'react-native';
import { Smartphone, ArrowRight, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ExitCardProps {
    visible: boolean;
    actionTitle: string;
    onDismiss: () => void;
}

export const ExitCard: React.FC<ExitCardProps> = ({ visible, actionTitle, onDismiss }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (visible) {
            // Haptic on show
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Entry animation
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
            ]).start();

            // Pulse animation for the icon
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.15,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            fadeAnim.setValue(0);
            slideAnim.setValue(50);
        }
    }, [visible, fadeAnim, slideAnim, pulseAnim]);

    const handleDismiss = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onDismiss();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Animated.View
                    style={[
                        styles.container,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <View style={styles.iconContainer}>
                        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                            <View style={styles.iconCircle}>
                                <Smartphone size={32} color="#FFFFFF" />
                            </View>
                        </Animated.View>
                    </View>

                    <Text style={styles.title}>Put the Phone Down</Text>
                    <Text style={styles.subtitle}>You have clarity. Time to act.</Text>

                    <View style={styles.actionRow}>
                        <Zap size={18} color={Colors.accent} />
                        <Text style={styles.actionText} numberOfLines={2}>
                            {actionTitle}
                        </Text>
                    </View>

                    <Text style={styles.message}>
                        Close this app and take action now. Come back when you're done.
                    </Text>

                    <Pressable
                        style={({ pressed }) => [
                            styles.goButton,
                            pressed && styles.goButtonPressed,
                        ]}
                        onPress={handleDismiss}
                    >
                        <Text style={styles.goButtonText}>I'm Going</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                    </Pressable>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        width: '100%',
        maxWidth: 360,
        borderWidth: 2,
        borderColor: Colors.accent,
        shadowColor: Colors.accent,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 24,
        elevation: 10,
    },
    iconContainer: {
        marginBottom: 20,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: '700' as const,
        color: Colors.text,
        marginBottom: 4,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textSecondary,
        marginBottom: 20,
        textAlign: 'center',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: Colors.accentLight,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 16,
        marginBottom: 16,
        maxWidth: '100%',
    },
    actionText: {
        fontSize: 15,
        fontWeight: '600' as const,
        color: Colors.accent,
        flex: 1,
    },
    message: {
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    goButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.accent,
        paddingVertical: 16,
        paddingHorizontal: 40,
        borderRadius: 16,
        gap: 10,
        width: '100%',
    },
    goButtonPressed: {
        opacity: 0.9,
        transform: [{ scale: 0.98 }],
    },
    goButtonText: {
        fontSize: 18,
        fontWeight: '700' as const,
        color: '#FFFFFF',
    },
});

