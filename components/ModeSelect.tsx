import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    Modal,
    Animated,
} from 'react-native';
import { Target, Heart, AlertTriangle, ChevronDown, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';

export type CoachingMode = 'strategist' | 'cheerleader' | 'critic';

interface ModeInfo {
    id: CoachingMode;
    label: string;
    description: string;
    icon: typeof Target;
    color: string;
}

const MODES: ModeInfo[] = [
    {
        id: 'strategist',
        label: 'Strategist',
        description: 'Ruthless clarity, cut to the core',
        icon: Target,
        color: '#8B5CF6',
    },
    {
        id: 'cheerleader',
        label: 'Cheerleader',
        description: 'Encouragement and momentum',
        icon: Heart,
        color: '#22C55E',
    },
    {
        id: 'critic',
        label: 'Critic',
        description: 'Challenge assumptions, push harder',
        icon: AlertTriangle,
        color: '#F59E0B',
    },
];

interface ModeSelectProps {
    currentMode: CoachingMode;
    onModeChange: (mode: CoachingMode) => void;
}

export const ModeSelect: React.FC<ModeSelectProps> = ({ currentMode, onModeChange }) => {
    const [showModal, setShowModal] = useState(false);

    const current = MODES.find(m => m.id === currentMode) || MODES[0];
    const Icon = current.icon;

    const handleSelect = (mode: CoachingMode) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onModeChange(mode);
        setShowModal(false);
    };

    return (
        <>
            <Pressable
                style={[styles.trigger, { borderColor: `${current.color}40` }]}
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowModal(true);
                }}
            >
                <View style={[styles.iconBadge, { backgroundColor: `${current.color}20` }]}>
                    <Icon size={14} color={current.color} />
                </View>
                <Text style={styles.triggerText}>{current.label}</Text>
                <ChevronDown size={14} color={Colors.textSecondary} />
            </Pressable>

            <Modal
                visible={showModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowModal(false)}
            >
                <Pressable style={styles.overlay} onPress={() => setShowModal(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Coaching Mode</Text>
                        <Text style={styles.modalSubtitle}>How should I approach this?</Text>

                        {MODES.map((mode) => {
                            const ModeIcon = mode.icon;
                            const isSelected = mode.id === currentMode;

                            return (
                                <Pressable
                                    key={mode.id}
                                    style={[
                                        styles.modeOption,
                                        isSelected && { backgroundColor: `${mode.color}10`, borderColor: mode.color },
                                    ]}
                                    onPress={() => handleSelect(mode.id)}
                                >
                                    <View style={[styles.modeIcon, { backgroundColor: `${mode.color}20` }]}>
                                        <ModeIcon size={20} color={mode.color} />
                                    </View>
                                    <View style={styles.modeInfo}>
                                        <Text style={[styles.modeLabel, isSelected && { color: mode.color }]}>
                                            {mode.label}
                                        </Text>
                                        <Text style={styles.modeDescription}>{mode.description}</Text>
                                    </View>
                                    {isSelected && <Check size={18} color={mode.color} />}
                                </Pressable>
                            );
                        })}
                    </View>
                </Pressable>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    trigger: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 20,
        borderWidth: 1,
        backgroundColor: Colors.surface,
    },
    iconBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    triggerText: {
        fontSize: 13,
        fontWeight: '500' as const,
        color: Colors.text,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        width: '100%',
        maxWidth: 340,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700' as const,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    modalSubtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: 16,
    },
    modeOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: 'transparent',
        marginBottom: 8,
        backgroundColor: Colors.background,
    },
    modeIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    modeInfo: {
        flex: 1,
    },
    modeLabel: {
        fontSize: 15,
        fontWeight: '600' as const,
        color: Colors.text,
        marginBottom: 2,
    },
    modeDescription: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
});
