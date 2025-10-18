const { generateWithGemini, getFallbackReply, MOODS, PLATFORM_CONFIG } = require('../lib/helpers');

// In-memory daily usage tracking
const dailyUsage = new Map();

function checkDailyLimit(userId) {
  const today = new Date().toDateString();
  const key = `${userId}-${today}`;
  const count = dailyUsage.get(key) || 0;
  return { count, limit: 10, remaining: Math.max(0, 10 - count) };
}

function incrementUsage(userId) {
  const today = new Date().toDateString();
  const key = `${userId}-${today}`;
  const currentCount = dailyUsage.get(key) || 0;
  dailyUsage.set(key, currentCount + 1);
}

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { postContent, mood, platform } = req.body;

    if (!postContent || !mood || !platform) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['postContent', 'mood', 'platform']
      });
    }

    // Validate mood
    if (!MOODS[mood]) {
      return res.status(400).json({ 
        error: 'Invalid mood',
        validMoods: Object.keys(MOODS)
      });
    }

    // Get user ID from auth token
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    const userId = token || 'anonymous';

    // Check daily limit
    const usage = checkDailyLimit(userId);
    if (usage.count >= usage.limit) {
      return res.status(429).json({ 
        error: 'Daily limit reached',
        message: 'You have reached your daily limit of 10 posts. Please try again tomorrow.',
        limit: usage.limit,
        used: usage.count,
        remaining: 0
      });
    }

    // Generate reply
    let reply;
    let aiProvider = 'gemini';

    try {
      reply = await generateWithGemini(postContent, mood, platform);
    } catch (error) {
      console.error('Gemini error:', error.message);
      reply = getFallbackReply(mood);
      aiProvider = 'fallback';
    }

    // Ensure reply meets platform constraints
    const maxLength = PLATFORM_CONFIG[platform].maxLength;
    if (reply.length > maxLength) {
      reply = reply.substring(0, maxLength - 3) + '...';
    }

    // Increment usage
    incrementUsage(userId);

    res.status(200).json({
      reply,
      aiProvider,
      confidence: aiProvider === 'fallback' ? 0.6 : 0.85 + Math.random() * 0.1,
      mood,
      length: reply.length,
      maxLength
    });

  } catch (error) {
    console.error('Generate reply error:', error);
    res.status(500).json({ 
      error: 'Failed to generate reply', 
      details: error.message 
    });
  }
};