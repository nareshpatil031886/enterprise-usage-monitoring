const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UsageEvent = sequelize.define('UsageEvent', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID of the user performing the action (from client)'
  },
  feature: {
    type: DataTypes.STRING,
    allowNull: false
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true
  }
});

module.exports = UsageEvent;
