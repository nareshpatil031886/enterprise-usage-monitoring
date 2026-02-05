const { UsageEvent, sequelize } = require('../models');
const { Sequelize } = require('sequelize');

const getSummary = async (req, res) => {
  try {
    const totalEvents = await UsageEvent.count();
    const uniqueUsers = await UsageEvent.count({
      distinct: true,
      col: 'userId'
    });
    
    // Group by day for the last 7 days (simplified)
    // Note: SQLite date functions are a bit limited compared to Postgres/MySQL.
    // For MVP, we'll just return total counts.
    
    res.json({
      totalEvents,
      uniqueUsers,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUsageByUser = async (req, res) => {
  try {
    const usage = await UsageEvent.findAll({
      attributes: [
        'userId',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'eventCount'],
        [Sequelize.fn('MAX', Sequelize.col('timestamp')), 'lastActive']
      ],
      group: ['userId'],
      order: [[Sequelize.literal('eventCount'), 'DESC']]
    });

    res.json(usage);
  } catch (error) {
    console.error('Error fetching usage by user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUsageByFeature = async (req, res) => {
  try {
    const usage = await UsageEvent.findAll({
      attributes: [
        'feature',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'usageCount']
      ],
      group: ['feature'],
      order: [[Sequelize.literal('usageCount'), 'DESC']]
    });

    res.json(usage);
  } catch (error) {
    console.error('Error fetching usage by feature:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getSummary,
  getUsageByUser,
  getUsageByFeature
};
