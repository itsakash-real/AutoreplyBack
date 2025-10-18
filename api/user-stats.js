// In-memory daily usage tracking
const dailyUsage = new Map();

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    const userId = token || 'anonymous';

    const today = new Date().toDateString();
    const key = `${userId}-${today}`;
    const used = dailyUsage.get(key) || 0;
    const remaining = Math.max(0, 10 - used);

    res.status(200).json({
      dailyLimit: 10,
      used,
      remaining,
      resetTime: new Date(new Date().setHours(24, 0, 0, 0)).toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};