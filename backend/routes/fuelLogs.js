const express = require('express');
const router = express.Router();
const fuelLogController = require('../controllers/fuelLogController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', fuelLogController.getAllFuelLogs);
router.get('/summary', fuelLogController.getFuelSummary);
router.post('/', fuelLogController.createFuelLog);
router.put('/:id', fuelLogController.updateFuelLog);
router.delete('/:id', fuelLogController.deleteFuelLog);

module.exports = router;
