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
    // For now, just acknowledge receipt
    // In production, you'd save to Firebase here
    res.status(200).json({ 
      success: true,
      message: 'Interaction saved'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save interaction' });
  }
};