const { GoogleGenerativeAI } = require('@google/generative-ai');

let gemini = null;
if (process.env.GEMINI_API_KEY) {
  gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

const MOODS = {
  funny: { tone: 'light-hearted, witty, playful', temp: 0.9 },
  supportive: { tone: 'encouraging and positive', temp: 0.7 },
  sarcastic: { tone: 'smart, ironic, teasing', temp: 0.8 },
  savage: { tone: 'bold, confident, brutally honest', temp: 0.8 },
  kind: { tone: 'gentle, caring, warm-hearted', temp: 0.6 },
  professional: { tone: 'polite, clear, well-structured', temp: 0.5 },
  enthusiastic: { tone: 'energetic and upbeat', temp: 0.8 },
  thoughtful: { tone: 'reflective and well-reasoned', temp: 0.6 },
  casual: { tone: 'relaxed, conversational', temp: 0.7 },
  empathetic: { tone: 'emotionally understanding', temp: 0.6 },
  witty: { tone: 'clever, smart, entertaining', temp: 0.8 },
  inspirational: { tone: 'uplifting and motivating', temp: 0.7 },
  playful: { tone: 'light teasing, fun', temp: 0.8 },
  curious: { tone: 'engaged and interested', temp: 0.7 }
};

const PLATFORM_CONFIG = {
  twitter: { maxLength: 280, style: 'short, punchy' },
  reddit: { maxLength: 10000, style: 'detailed, informative' },
  instagram: { maxLength: 2200, style: 'casual, emoji-friendly' },
  facebook: { maxLength: 5000, style: 'conversational' },
  linkedin: { maxLength: 3000, style: 'professional, thoughtful' },
  youtube: { maxLength: 10000, style: 'engaging, supportive' },
  tiktok: { maxLength: 150, style: 'short, trendy' },
  quora: { maxLength: 10000, style: 'detailed, helpful' }
};

async function generateWithGemini(postContent, mood, platform) {
  if (!gemini) {
    throw new Error('Gemini API not configured');
  }

  const moodConfig = MOODS[mood];
  const platformConfig = PLATFORM_CONFIG[platform];
  
  const prompt = `You are a ${mood} social media reply generator.

Platform: ${platform}
Style: ${platformConfig.style}
Max length: ${platformConfig.maxLength} characters
Mood: ${mood} (${moodConfig.tone})

Original post: "${postContent}"

Generate a ${mood} reply that:
- Matches the mood (${moodConfig.tone})
- Fits ${platform} style (${platformConfig.style})
- Under ${platformConfig.maxLength} characters
- Sounds human, not AI-generated

Reply only with the text, nothing else:`;

  const model = gemini.getGenerativeModel({ 
    model: 'gemini-1.5-flash',
    generationConfig: {
      temperature: moodConfig.temp,
      maxOutputTokens: 150
    }
  });
  
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text().trim();
}

function getFallbackReply(mood) {
  const templates = {
    funny: ["😂 This is so relatable!", "LMAO I felt this", "This made my day 😄"],
    supportive: ["You've got this! 💪", "Really appreciate you sharing", "Thanks for posting this!"],
    savage: ["Bold take 🔥", "Interesting perspective...", "Well that's one way to look at it"],
    kind: ["This is really thoughtful 💖", "Thanks for sharing", "Love this energy"],
    casual: ["Yeah totally agree", "For real though", "This is a vibe"],
    professional: ["Excellent point", "Well articulated", "Thank you for sharing this perspective"]
  };

  const moodTemplates = templates[mood] || templates.casual;
  return moodTemplates[Math.floor(Math.random() * moodTemplates.length)];
}

module.exports = {
  generateWithGemini,
  getFallbackReply,
  MOODS,
  PLATFORM_CONFIG
};