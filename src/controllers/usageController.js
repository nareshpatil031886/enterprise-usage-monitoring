const { UsageEvent } = require('../models');

const trackUsage = async (req, res) => {
  try {
    const { userId, feature, action, timestamp, metadata } = req.body;

    // Basic validation
    if (!userId || !feature || !action) {
      return res.status(400).json({ error: 'Missing required fields: userId, feature, action' });
    }

    const event = await UsageEvent.create({
      userId,
      feature,
      action,
      timestamp: timestamp || new Date(),
      metadata
    });

    res.status(201).json({ message: 'Usage event logged', eventId: event.id });
  } catch (error) {
    console.error('Track usage error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  trackUsage
};
