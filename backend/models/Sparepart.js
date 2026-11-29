const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Sparepart = sequelize.define('Sparepart', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.STRING,
    defaultValue: 'All',
    allowNull: false,
    validate: {
      isIn: [['Motor', 'Mobil', 'All']]
    }
  },
  default_interval_km: {
    type: DataTypes.INTEGER,
    allowNull: true,
  }
}, {
  timestamps: true,
});

module.exports = Sparepart;
