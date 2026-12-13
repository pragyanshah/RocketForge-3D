/**
 * normalDb.js
 * ─────────────────────────────────────────────────────────────
 * Normal, self-contained local JSON file database for AeroLaunch.
 * Replaces MongoDB with zero external service requirements.
 * Data is stored persistently in database/aerolaunch_data.json.
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'aerolaunch_data.json');

// In-memory data store with live disk synchronization
let cache = {
  users: [],
  flights: []
};

// Initialize database from file or create with default seed accounts
function initDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      cache = JSON.parse(raw);
      if (!Array.isArray(cache.users)) cache.users = [];
      if (!Array.isArray(cache.flights)) cache.flights = [];
    } else {
      // Seed default pilots for immediate testing
      const salt = bcrypt.genSaltSync(10);
      const defaultUsers = [
        {
          id: 'usr_pilot_01',
          email: 'pilot@aerolaunch.com',
          username: 'pilot',
          password: bcrypt.hashSync('securePassword123', salt),
          xp: 150,
          rank: 'Flight Cadet',
          createdAt: new Date().toISOString()
        },
        {
          id: 'usr_commander_02',
          email: 'commander@aerolaunch.com',
          username: 'commander',
          password: bcrypt.hashSync('commander123', salt),
          xp: 250,
          rank: 'Elite Pilot',
          createdAt: new Date().toISOString()
        }
      ];
      cache = {
        users: defaultUsers,
        flights: [
          {
            id: 'flt_init_01',
            email: 'pilot@aerolaunch.com',
            apogee: 184.2,
            maxSpeed: 62.4,
            flightTime: 24.8,
            motorUsed: 'Estes C6-5',
            parachuteDeployed: true,
            landingStatus: 'Soft Landing',
            createdAt: new Date(Date.now() - 3600000).toISOString()
          }
        ]
      };
      saveToDisk();
    }
    console.log('================================================');
    console.log('SUCCESS: Connected to Normal Database (aerolaunch_data.json).');
    console.log(`Cadet Profiles: ${cache.users.length} | Flight Telemetry Logs: ${cache.flights.length}`);
    console.log('Zero external MongoDB service required. 100% Ready & Persistent.');
    console.log('================================================');
  } catch (err) {
    console.error('Normal DB initialization notice:', err.message);
  }
}

function saveToDisk() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write to normal DB file:', err);
  }
}

// Initialize on require
initDatabase();

// ── User Model ───────────────────────────────────────────────
class User {
  constructor(data = {}) {
    this.id = data.id || data._id || 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
    this._id = this.id;
    this.email = (data.email || '').trim().toLowerCase();
    this.password = data.password || '';
    this.username = data.username || this.email.split('@')[0] || 'Cadet';
    this.xp = data.xp !== undefined ? Number(data.xp) : 100;
    this.rank = data.rank || 'Flight Cadet';
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  async save() {
    const existingIdx = cache.users.findIndex(u => u.email === this.email || u.id === this.id);
    const serialized = {
      id: this.id,
      email: this.email,
      username: this.username,
      password: this.password,
      xp: this.xp,
      rank: this.rank,
      createdAt: this.createdAt.toISOString()
    };
    if (existingIdx >= 0) {
      cache.users[existingIdx] = serialized;
    } else {
      cache.users.push(serialized);
    }
    saveToDisk();
    return this;
  }

  static async findOne(query = {}) {
    let match = null;
    if (query.email) {
      const qIdentifier = query.email.trim().toLowerCase();
      match = cache.users.find(
        u => u.email.toLowerCase() === qIdentifier || u.username.toLowerCase() === qIdentifier
      );
    } else if (query.id || query._id) {
      const qId = query.id || query._id;
      match = cache.users.find(u => u.id === qId);
    }
    return match ? new User(match) : null;
  }

  static async find(query = {}) {
    let list = [...cache.users];
    if (query.email) {
      const qEmail = query.email.trim().toLowerCase();
      list = list.filter(u => u.email.toLowerCase() === qEmail);
    }
    return list.map(u => new User(u));
  }

  static async findOneAndUpdate(query = {}, update = {}, options = {}) {
    const user = await User.findOne(query);
    if (!user) return null;

    const changes = update.$set || update;
    if (changes.xp !== undefined) user.xp = Number(changes.xp);
    if (changes.rank !== undefined) user.rank = changes.rank;
    if (changes.username !== undefined) user.username = changes.username;
    if (changes.password !== undefined) user.password = changes.password;

    await user.save();
    return user;
  }
}

// ── FlightLog Model ──────────────────────────────────────────
class FlightLog {
  constructor(data = {}) {
    this.id = data.id || data._id || 'flt_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
    this._id = this.id;
    this.email = (data.email || '').trim().toLowerCase();
    this.apogee = parseFloat(data.apogee) || 0;
    this.maxSpeed = parseFloat(data.maxSpeed) || 0;
    this.flightTime = parseFloat(data.flightTime) || 0;
    this.motorUsed = data.motorUsed || 'AeroTech G80';
    this.parachuteDeployed = data.parachuteDeployed !== undefined ? Boolean(data.parachuteDeployed) : true;
    this.landingStatus = data.landingStatus || 'Soft Landing';
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  async save() {
    const serialized = {
      id: this.id,
      email: this.email,
      apogee: this.apogee,
      maxSpeed: this.maxSpeed,
      flightTime: this.flightTime,
      motorUsed: this.motorUsed,
      parachuteDeployed: this.parachuteDeployed,
      landingStatus: this.landingStatus,
      createdAt: this.createdAt.toISOString()
    };
    cache.flights.push(serialized);
    saveToDisk();
    return this;
  }

  static find(query = {}) {
    let list = [...cache.flights];
    if (query.email) {
      const qEmail = query.email.trim().toLowerCase();
      list = list.filter(f => f.email.toLowerCase() === qEmail);
    }

    const queryObj = {
      _results: list,
      sort(sortRules = {}) {
        if (sortRules.createdAt) {
          const dir = sortRules.createdAt < 0 ? -1 : 1;
          this._results.sort((a, b) => {
            const timeA = new Date(a.createdAt).getTime();
            const timeB = new Date(b.createdAt).getTime();
            return dir < 0 ? timeB - timeA : timeA - timeB;
          });
        }
        return this;
      },
      limit(n) {
        if (n && n > 0) {
          this._results = this._results.slice(0, n);
        }
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve(this._results.map(r => new FlightLog(r))).then(resolve, reject);
      }
    };

    return queryObj;
  }
}

module.exports = {
  initDatabase,
  User,
  FlightLog,
  getDbStatus: () => ({
    status: 'connected',
    type: 'Normal Database (Local File)',
    path: DB_PATH,
    usersCount: cache.users.length,
    flightsCount: cache.flights.length
  })
};

