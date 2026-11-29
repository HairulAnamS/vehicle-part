const { FuelLog, Vehicle } = require('../models');

const ALLOWED_FUEL_TYPES = FuelLog.ALLOWED_FUEL_TYPES;

exports.getAllFuelLogs = async (req, res) => {
  try {
    const fuelLogs = await FuelLog.findAll({
      include: [
        { model: Vehicle, as: 'vehicle', where: { user_id: req.user.id } }
      ],
      order: [
        ['date_refueled', 'DESC'],
        ['createdAt', 'DESC']
      ]
    });
    res.json(fuelLogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createFuelLog = async (req, res) => {
  try {
    const { vehicle_id, fuel_type, liters, cost, km_at_refuel, date_refueled, notes } = req.body;

    if (!ALLOWED_FUEL_TYPES.includes(fuel_type)) {
      return res.status(400).json({ error: 'Jenis BBM tidak valid' });
    }

    const vehicle = await Vehicle.findOne({ where: { id: vehicle_id, user_id: req.user.id } });
    if (!vehicle) {
      return res.status(403).json({ error: 'Not authorized for this vehicle' });
    }

    const parsedCost = parseInt(cost, 10);
    if (isNaN(parsedCost) || parsedCost < 0) {
      return res.status(400).json({ error: 'Biaya BBM tidak valid' });
    }

    const parsedLiters = liters !== undefined && liters !== '' && liters !== null ? parseFloat(liters) : null;
    if (parsedLiters !== null && (isNaN(parsedLiters) || parsedLiters < 0)) {
      return res.status(400).json({ error: 'Jumlah liter tidak valid' });
    }

    const parsedKm = km_at_refuel !== undefined && km_at_refuel !== '' && km_at_refuel !== null
      ? parseInt(km_at_refuel, 10)
      : null;

    const fuelLog = await FuelLog.create({
      vehicle_id,
      fuel_type,
      liters: parsedLiters,
      cost: parsedCost,
      km_at_refuel: parsedKm !== null && !isNaN(parsedKm) ? parsedKm : null,
      date_refueled: date_refueled || new Date(),
      notes: notes || null
    });

    if (parsedKm !== null && !isNaN(parsedKm) && parsedKm > vehicle.current_km) {
      vehicle.current_km = parsedKm;
      await vehicle.save();
    }

    res.status(201).json(fuelLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFuelLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicle_id, fuel_type, liters, cost, km_at_refuel, date_refueled, notes } = req.body;

    const fuelLog = await FuelLog.findByPk(id, {
      include: [{ model: Vehicle, as: 'vehicle', where: { user_id: req.user.id } }]
    });

    if (!fuelLog) {
      return res.status(404).json({ error: 'Catatan BBM tidak ditemukan' });
    }

    if (vehicle_id && vehicle_id !== fuelLog.vehicle_id) {
      const targetVehicle = await Vehicle.findOne({ where: { id: vehicle_id, user_id: req.user.id } });
      if (!targetVehicle) {
        return res.status(403).json({ error: 'Not authorized for this vehicle' });
      }
      fuelLog.vehicle_id = vehicle_id;
    }

    if (fuel_type !== undefined) {
      if (!ALLOWED_FUEL_TYPES.includes(fuel_type)) {
        return res.status(400).json({ error: 'Jenis BBM tidak valid' });
      }
      fuelLog.fuel_type = fuel_type;
    }

    if (liters !== undefined) {
      fuelLog.liters = liters !== '' && liters !== null ? parseFloat(liters) : null;
    }

    if (cost !== undefined) {
      const parsedCost = parseInt(cost, 10);
      if (isNaN(parsedCost) || parsedCost < 0) {
        return res.status(400).json({ error: 'Biaya BBM tidak valid' });
      }
      fuelLog.cost = parsedCost;
    }

    if (km_at_refuel !== undefined) {
      fuelLog.km_at_refuel = km_at_refuel !== '' && km_at_refuel !== null ? parseInt(km_at_refuel, 10) : null;
    }

    if (date_refueled !== undefined) {
      fuelLog.date_refueled = date_refueled;
    }

    if (notes !== undefined) {
      fuelLog.notes = notes || null;
    }

    await fuelLog.save();
    res.json(fuelLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFuelLog = async (req, res) => {
  try {
    const { id } = req.params;
    const fuelLog = await FuelLog.findByPk(id, {
      include: [{ model: Vehicle, as: 'vehicle', where: { user_id: req.user.id } }]
    });

    if (!fuelLog) {
      return res.status(404).json({ error: 'Catatan BBM tidak ditemukan' });
    }

    await fuelLog.destroy();
    res.json({ message: 'Catatan BBM berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFuelSummary = async (req, res) => {
  try {
    const fuelLogs = await FuelLog.findAll({
      include: [
        { model: Vehicle, as: 'vehicle', where: { user_id: req.user.id } }
      ],
      order: [['date_refueled', 'ASC']]
    });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthKey = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let totalAllTime = 0;
    let totalThisMonth = 0;
    let totalThisYear = 0;
    let totalLitersAllTime = 0;
    let totalLitersThisMonth = 0;

    const monthMap = new Map();
    const yearMap = new Map();
    const vehicleMap = new Map();
    const fuelTypeMap = new Map();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    for (const log of fuelLogs) {
      const cost = Number(log.cost) || 0;
      const liters = Number(log.liters) || 0;
      const date = new Date(log.date_refueled);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthLabel = `${monthNames[month]} ${year}`;

      totalAllTime += cost;
      totalLitersAllTime += liters;
      if (year === currentYear) totalThisYear += cost;
      if (monthKey === currentMonthKey) {
        totalThisMonth += cost;
        totalLitersThisMonth += liters;
      }

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, { key: monthKey, label: monthLabel, total: 0 });
      }
      monthMap.get(monthKey).total += cost;

      const yearKey = String(year);
      if (!yearMap.has(yearKey)) {
        yearMap.set(yearKey, { year: yearKey, label: yearKey, total: 0 });
      }
      yearMap.get(yearKey).total += cost;

      if (log.vehicle) {
        const vehId = log.vehicle.id;
        if (!vehicleMap.has(vehId)) {
          vehicleMap.set(vehId, {
            vehicle_id: vehId,
            nopol: log.vehicle.nopol,
            label: `${log.vehicle.nopol} (${log.vehicle.brand} ${log.vehicle.model})`,
            total: 0
          });
        }
        vehicleMap.get(vehId).total += cost;
      }

      const fuelType = log.fuel_type || 'Lainnya';
      if (!fuelTypeMap.has(fuelType)) {
        fuelTypeMap.set(fuelType, { fuel_type: fuelType, label: fuelType, total: 0 });
      }
      fuelTypeMap.get(fuelType).total += cost;
    }

    res.json({
      total_all_time: totalAllTime,
      total_this_month: totalThisMonth,
      total_this_year: totalThisYear,
      total_liters_all_time: Math.round(totalLitersAllTime * 100) / 100,
      total_liters_this_month: Math.round(totalLitersThisMonth * 100) / 100,
      by_month: Array.from(monthMap.values()).slice(-12),
      by_year: Array.from(yearMap.values()).sort((a, b) => a.year.localeCompare(b.year)),
      by_vehicle: Array.from(vehicleMap.values()).sort((a, b) => b.total - a.total),
      by_fuel_type: Array.from(fuelTypeMap.values()).sort((a, b) => b.total - a.total),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
