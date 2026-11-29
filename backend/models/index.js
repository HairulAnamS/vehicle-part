const sequelize = require('../config/database');
const User = require('./User');
const Vehicle = require('./Vehicle');
const Sparepart = require('./Sparepart');
const Replacement = require('./Replacement');
const VehicleSparepart = require('./VehicleSparepart');
const ReminderHistory = require('./ReminderHistory');
const FuelLog = require('./FuelLog');

// Associations
User.hasMany(Vehicle, { foreignKey: 'user_id', as: 'vehicles' });
Vehicle.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(ReminderHistory, { foreignKey: 'user_id', as: 'reminder_histories' });
ReminderHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Vehicle.hasMany(Replacement, { foreignKey: 'vehicle_id', as: 'replacements' });
Replacement.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

Sparepart.hasMany(Replacement, { foreignKey: 'sparepart_id', as: 'replacements' });
Replacement.belongsTo(Sparepart, { foreignKey: 'sparepart_id', as: 'sparepart' });

Vehicle.hasMany(VehicleSparepart, { foreignKey: 'vehicle_id', as: 'sparepart_settings' });
VehicleSparepart.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

Sparepart.hasMany(VehicleSparepart, { foreignKey: 'sparepart_id', as: 'vehicle_settings' });
VehicleSparepart.belongsTo(Sparepart, { foreignKey: 'sparepart_id', as: 'sparepart' });

Vehicle.hasMany(FuelLog, { foreignKey: 'vehicle_id', as: 'fuel_logs' });
FuelLog.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

module.exports = {
  sequelize,
  User,
  Vehicle,
  Sparepart,
  Replacement,
  VehicleSparepart,
  ReminderHistory,
  FuelLog
};
