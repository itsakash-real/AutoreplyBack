const { generateWithGemini } = require('../lib/helpers');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { originalPost, customReply, platform } = req.body;

    if (!originalPost || !customReply) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let improvedVersion = customReply;

    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      if (process.env.GEMINI_API_KEY) {
        const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const prompt = `Improve this social media reply:

Platform: ${platform}
Original Post: "${originalPost}"
User's Reply: "${customReply}"

Make it more engaging, natural, and platform-appropriate while keeping the user's voice.

Improved reply:`;

        const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        improvedVersion = response.text().trim();
      }
    } catch (error) {
      console.error('Analysis error:', error.message);
    }

    const changes = [];
    if (improvedVersion.length < customReply.length) changes.push('Made more concise');
    if (improvedVersion.includes('!') && !customReply.includes('!')) changes.push('Added enthusiasm');

    res.status(200).json({
      improvedVersion,
      changes,
      original: customReply
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze reply' });
  }
};