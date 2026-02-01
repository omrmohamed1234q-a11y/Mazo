import { generateText } from '@rork-ai/toolkit-sdk';
import { Coach, UserContext, Message, Memory } from '@/types';

interface CoachingRequest {
  coach: Coach;
  messages: Message[];
  userContext: UserContext;
  memory?: Memory;
}

const buildContextBlock = (userContext: UserContext, memory?: Memory): string => {
  const parts: string[] = [];
  
  if (userContext.name?.trim()) {
    parts.push(`User's name: ${userContext.name}`);
  }
  if (userContext.age?.trim()) {
    parts.push(`User's age: ${userContext.age}`);
  }
  if (userContext.values.trim()) {
    parts.push(`User's values: ${userContext.values}`);
  }
  if (userContext.currentFocus.trim()) {
    parts.push(`Current focus: ${userContext.currentFocus}`);
  }
  if (userContext.constraints.trim()) {
    parts.push(`Constraints: ${userContext.constraints}`);
  }

  if (memory) {
    const activeGoals = memory.goals.filter(g => g.status === 'active');
    if (activeGoals.length > 0) {
      parts.push(`Active goals: ${activeGoals.map(g => g.title).join(', ')}`);
    }

    const pendingTasks = memory.tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length > 0) {
      parts.push(`Pending tasks: ${pendingTasks.slice(0, 5).map(t => t.title).join(', ')}`);
    }

    if (memory.preferences.length > 0) {
      const likes = memory.preferences.filter(p => p.category === 'like');
      const values = memory.preferences.filter(p => p.category === 'value');
      const interests = memory.preferences.filter(p => p.category === 'interest');
      
      if (likes.length > 0) {
        parts.push(`Things they like: ${likes.map(p => p.value).join(', ')}`);
      }
      if (values.length > 0) {
        parts.push(`What they value: ${values.map(p => p.value).join(', ')}`);
      }
      if (interests.length > 0) {
        parts.push(`Interests: ${interests.map(p => p.value).join(', ')}`);
      }
    }

    const openProblems = memory.problems.filter(p => p.status === 'open');
    if (openProblems.length > 0) {
      parts.push(`Current challenges: ${openProblems.slice(0, 3).map(p => p.description).join(', ')}`);
    }

    if (memory.constraints.length > 0) {
      parts.push(`Known constraints: ${memory.constraints.slice(0, 3).map(c => c.description).join(', ')}`);
    }
  }
  
  if (parts.length === 0) return '';
  
  return `\n\n[User Context - use this knowledge naturally to personalize your guidance, but don't explicitly list these facts back to the user]\n${parts.join('\n')}`;
};

const formatMessages = (messages: Message[]): { role: 'user' | 'assistant'; content: string }[] => {
  return messages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));
};

export const generateCoachResponse = async ({
  coach,
  messages,
  userContext,
  memory,
}: CoachingRequest): Promise<string> => {
  const contextBlock = buildContextBlock(userContext, memory);
  const systemPrompt = coach.systemPrompt + contextBlock;
  
  const formattedMessages = formatMessages(messages);
  
  const allMessages: { role: 'user' | 'assistant'; content: string }[] = [
    { role: 'user', content: `[System: ${systemPrompt}]\n\nPlease respond as ${coach.name}.` },
    ...formattedMessages,
  ];

  try {
    const response = await generateText({
      messages: allMessages,
    });
    
    return response;
  } catch (error) {
    console.log('Error generating coach response:', error);
    throw new Error('Unable to generate response. Please try again.');
  }
};

export const generateInitialMessage = async (
  coach: Coach,
  userContext: UserContext
): Promise<string> => {
  const contextBlock = buildContextBlock(userContext);
  const systemPrompt = coach.systemPrompt + contextBlock;
  
  const prompt = `${systemPrompt}

Start a new coaching conversation. Send your opening message - it should be warm but not overly enthusiastic, and invite the user to share what's on their mind. Keep it to 1-2 sentences. Don't introduce yourself by name or role, just start naturally.`;

  try {
    const response = await generateText({
      messages: [{ role: 'user', content: prompt }],
    });
    
    return response;
  } catch (error) {
    console.log('Error generating initial message:', error);
    return getDefaultInitialMessage(coach);
  }
};

const getDefaultInitialMessage = (coach: Coach): string => {
  const defaults: Record<string, string> = {
    clarifier: "What's weighing on your mind right now?",
    strategist: "What are you trying to move forward on?",
    reflector: "Take a breath. What would be most helpful to explore today?",
    energizer: "What's been on your mind lately?",
    sage: "What brings you here today?",
  };
  
  return defaults[coach.id] || "What would you like to explore?";
};
