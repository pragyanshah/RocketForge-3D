const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../database/User');

const JWT_SECRET = process.env.JWT_SECRET || 'aerolaunch_super_secret_key_13579';

// @route   POST api/auth/register
// @desc    Register a new pilot cadet
router.post('/register', async (req, res) => {
  const { email, password } = req.req_body = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ msg: 'Please enter all credentials' });
  }

  try {
    // Check for existing user
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'Cadet already registered' });
    }

    // Derive username from email (e.g. pilot@aerolaunch.com -> pilot)
    const username = email.split('@')[0];

    user = new User({
      email,
      password,
      username
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    // Create token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        xp: user.xp,
        rank: user.rank
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Database connection error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate cadet & get token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: 'Please enter all credentials' });
  }

  try {
    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Cadet credentials invalid' });
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Cadet credentials invalid' });
    }

    // Create token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        xp: user.xp,
        rank: user.rank
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Database connection error');
  }
});

// @route   POST api/auth/update-xp
// @desc    Persist cadet XP and Rank increases in MongoDB
router.post('/update-xp', async (req, res) => {
  const { email, xp } = req.body;
  
  if (!email || xp === undefined) {
    return res.status(400).json({ msg: 'Email and XP value required' });
  }

  try {
    let rank = 'Flight Cadet';
    if (xp >= 300) rank = 'Lieutenant Commander';
    else if (xp >= 200) rank = 'Elite Pilot';

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { xp, rank } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json({
      xp: user.xp,
      rank: user.rank
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server database write error');
  }
});

module.exports = router;
