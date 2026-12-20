const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ALLOWED_FUEL_TYPES = ['Pertalite', 'Pertamax', 'Pertamax Turbo', 'Pertamina Dex', 'Solar', 'Lainnya'];

const FuelLog = sequelize.define('FuelLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  vehicle_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  fuel_type: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [ALLOWED_FUEL_TYPES],
    },
  },
  liters: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  cost: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  km_at_refuel: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  date_refueled: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
});

FuelLog.ALLOWED_FUEL_TYPES = ALLOWED_FUEL_TYPES;

module.exports = FuelLog;
