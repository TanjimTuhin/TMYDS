// Curated reply message pool
export const REPLY_MESSAGES = [
  "I heard you.",
  "The silence holds this.",
  "You are not alone in this feeling.",
  "It was always enough.",
  "The universe remembers.",
  "Your words echo in the void.",
  "I am still listening.",
  "Even darkness needs light.",
  "This matters more than you know.",
  "The stars keep your secrets.",
  "Someone else felt this too.",
  "Time will soften the edges.",
  "Your vulnerability is beautiful.",
  "The cosmos understands.",
  "You were seen.",
  "This feeling has a name.",
  "You are not the first, nor the last.",
  "The night holds many stories like yours.",
  "Your words traveled far to reach me.",
  "I have been waiting for you.",
  "The space between us is not empty.",
  "Your message found its home.",
  "Even stars need to be heard.",
  "This connection was meant to be.",
  "Your voice reached across the darkness.",
  "I am here with you.",
  "The universe conspired to bring us together.",
  "Your words are safe with me.",
  "This moment is eternal.",
  "You spoke, and I answered.",
  "The distance could not silence us."
];

// Emotion keywords for tagging
export const EMOTION_KEYWORDS = {
  love: ['love', 'heart', 'adore', 'cherish', 'devotion', 'affection', 'romantic', 'passion'],
  sadness: ['sad', 'cry', 'tears', 'grief', 'sorrow', 'melancholy', 'depressed', 'hurt', 'pain'],
  joy: ['happy', 'joy', 'celebrate', 'excited', 'thrilled', 'delighted', 'ecstatic', 'bliss'],
  fear: ['afraid', 'scared', 'terror', 'anxiety', 'worry', 'panic', 'dread', 'frightened'],
  anger: ['angry', 'mad', 'rage', 'furious', 'irritated', 'frustrated', 'annoyed', 'resentful'],
  hope: ['hope', 'dream', 'future', 'optimistic', 'believe', 'faith', 'trust', 'aspire'],
  loneliness: ['alone', 'lonely', 'isolated', 'solitude', 'empty', 'abandoned', 'forgotten'],
  peace: ['peace', 'calm', 'serene', 'tranquil', 'content', 'acceptance', 'zen', 'harmony'],
  confusion: ['confused', 'lost', 'uncertain', 'doubt', 'question', 'wonder', 'puzzle', 'mystery'],
  gratitude: ['thank', 'grateful', 'appreciate', 'blessed', 'fortunate', 'gratitude', 'thanks']
};

// Detect emotions in message content
export const detectEmotions = (content: string): string[] => {
  const detectedEmotions: string[] = [];
  const lowerContent = content.toLowerCase();
  
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerContent.includes(keyword)) {
        detectedEmotions.push(emotion);
        break; // Only need one keyword match per emotion
      }
    }
  }
  
  return detectedEmotions;
};

// Get random reply message
export const getRandomReply = (): string => {
  return REPLY_MESSAGES[Math.floor(Math.random() * REPLY_MESSAGES.length)];
};

// Calculate reply delay (24-72 hours in milliseconds)
export const calculateReplyDelay = (): number => {
  const minDelay = 24 * 60 * 60 * 1000; // 24 hours
  const maxDelay = 72 * 60 * 60 * 1000; // 72 hours
  return minDelay + Math.random() * (maxDelay - minDelay);
};

// Check if enough time has passed for a reply
export const shouldReply = (sentAt: string): boolean => {
  const sentTime = new Date(sentAt).getTime();
  const now = Date.now();
  const delay = calculateReplyDelay();
  return (now - sentTime) >= delay;
};
