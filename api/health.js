module.exports = async (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: Date.now(),
    message: 'QuickReact AI Backend is running'
  });
};