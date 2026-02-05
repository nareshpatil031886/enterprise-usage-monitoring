const sequelize = require('../config/database');
const User = require('./User');
const UsageEvent = require('./UsageEvent');

const syncDatabase = async () => {
  try {
    // force: false ensures we don't drop tables on restart
    await sequelize.sync({ force: false });
    console.log('Database synced successfully.');
  } catch (error) {
    console.error('Unable to sync database:', error);
  }
};

module.exports = {
  sequelize,
  User,
  UsageEvent,
  syncDatabase
};
