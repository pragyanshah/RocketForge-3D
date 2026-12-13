const express = require('express');
const router = express.Router();
const FlightLog = require('../../database/FlightLog');

// @route   POST api/flights/save
// @desc    Save simulated flight statistics
router.post('/save', async (req, res) => {
  const { email, apogee, maxSpeed, flightTime, motorUsed, parachuteDeployed, landingStatus } = req.body;

  if (!email || apogee === undefined || maxSpeed === undefined || flightTime === undefined) {
    return res.status(400).json({ msg: 'Please provide all core telemetry data' });
  }

  try {
    const newLog = new FlightLog({
      email,
      apogee: parseFloat(apogee).toFixed(1),
      maxSpeed: parseFloat(maxSpeed).toFixed(1),
      flightTime: parseFloat(flightTime).toFixed(1),
      motorUsed: motorUsed || 'AeroTech G80',
      parachuteDeployed: parachuteDeployed !== undefined ? parachuteDeployed : true,
      landingStatus: landingStatus || 'Soft Landing'
    });

    await newLog.save();
    res.json({ success: true, log: newLog });
  } catch (err) {
    console.error('Error saving flight log:', err);
    res.status(500).json({ msg: 'Failed to save flight telemetry log' });
  }
});

// @route   GET api/flights/history/:email
// @desc    Get flight logs for a specific cadet
router.get('/history/:email', async (req, res) => {
  const email = req.params.email;

  if (!email) {
    return res.status(400).json({ msg: 'Cadet email is required' });
  }

  try {
    const logs = await FlightLog.find({ email: email.toLowerCase() })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(logs);
  } catch (err) {
    console.error('Error fetching flight history:', err);
    res.status(500).json({ msg: 'Failed to retrieve flight history' });
  }
});

module.exports = router;
