import { MazoState } from '@/types';

// Patterns to detect emotional context in AI responses
const EMOTION_PATTERNS = {
    celebrating: [
        /congratulations/i,
        /amazing/i,
        /excellent/i,
        /great job/i,
        /well done/i,
        /proud of you/i,
        /you did it/i,
        /incredible/i,
        /fantastic/i,
        /brilliant/i,
        /🎉|🎊|🏆|⭐|🌟/,
    ],
    encouraging: [
        /you can do/i,
        /you've got this/i,
        /believe in you/i,
        /keep going/i,
        /don't give up/i,
        /you're capable/i,
        /i know you can/i,
        /trust yourself/i,
        /go for it/i,
        /you're ready/i,
        /take that step/i,
        /💪|🚀|✨|🔥/,
    ],
    empathetic: [
        /i understand/i,
        /that's hard/i,
        /it's okay to feel/i,
        /i hear you/i,
        /that must be/i,
        /i'm here/i,
        /it's normal to/i,
        /that sounds (tough|difficult|challenging)/i,
        /take your time/i,
        /be gentle with yourself/i,
        /💙|🤗|💚|🌱/,
    ],
    happy: [
        /happy to hear/i,
        /that's wonderful/i,
        /love that/i,
        /exciting/i,
        /😊|☺️|😄|🙂/,
    ],
};

/**
 * Analyzes AI response text and returns the appropriate Mazo emotional state
 */
export function detectMazoEmotion(text: string): MazoState | null {
    // Check patterns in order of priority
    for (const pattern of EMOTION_PATTERNS.celebrating) {
        if (pattern.test(text)) return 'celebrating';
    }

    for (const pattern of EMOTION_PATTERNS.encouraging) {
        if (pattern.test(text)) return 'encouraging';
    }

    for (const pattern of EMOTION_PATTERNS.empathetic) {
        if (pattern.test(text)) return 'empathetic';
    }

    for (const pattern of EMOTION_PATTERNS.happy) {
        if (pattern.test(text)) return 'happy';
    }

    return null;
}

/**
 * Returns the Mazo state based on AI activity and response content
 */
export function getMazoStateForContext(
    isLoading: boolean,
    isRecording: boolean,
    lastAIMessage: string | null,
    messageCount: number
): MazoState {
    // Activity states take priority
    if (isRecording) return 'listening';
    if (isLoading) return 'thinking';

    // Check for emotional content in last AI message
    if (lastAIMessage) {
        const emotion = detectMazoEmotion(lastAIMessage);
        if (emotion) return emotion;
    }

    // Default to responding if there are messages
    if (messageCount > 0) return 'responding';

    return 'idle';
}

/**
 * Get appropriate Mazo state for different app screens/contexts
 */
export function getMazoStateForScreen(
    screen: 'welcome' | 'chat' | 'memory' | 'tasks' | 'coaches' | 'celebration'
): MazoState {
    switch (screen) {
        case 'welcome':
            return 'idle';
        case 'chat':
            return 'idle';
        case 'memory':
            return 'memory_save';
        case 'tasks':
            return 'plan_ready';
        case 'coaches':
            return 'idle';
        case 'celebration':
            return 'celebrating';
        default:
            return 'idle';
    }
}
