const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Replacement = sequelize.define('Replacement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  vehicle_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  sparepart_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  km_installed: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  date_installed: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cost: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: true,
  },
  workshop_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  is_maintenance_only: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  }
}, {
  timestamps: true,
});

module.exports = Replacement;
