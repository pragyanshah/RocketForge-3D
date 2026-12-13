import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Wrench, Activity, GraduationCap, Award, BookOpen, Compass, Sparkles, Layers } from 'lucide-react';
import './Home.css';

// ── Static module data — defined once outside the component so it isn't
//    recreated on every render (icons/paths never change based on state) ──
const MODULES = [
  {
    title: '3D Rocket Builder',
    description:
      'Assemble multi-stage model rockets on the wide CAD launchpad with 360° orbit controls and drag-and-drop assembly.',
    path: '/builder',
    icon: <Wrench size={32} />,
    color: 'cyan',
    tag: 'BUILDER',
  },
  {
    title: 'How to Make a Project (AI Skill)',
    description:
      'Master rocket engineering with automated AI CAD blueprints, step-by-step airframe tutorials, and real-time stability verification.',
    path: '/builder?aiSkill=true',
    icon: <Sparkles size={32} />,
    color: 'cyan',
    tag: 'AI SKILL',
  },
  {
    title: 'Components & Fleet Catalog',
    description:
      'Explore aerospace components, nose cones, motor mounts, fin profiles, and iconic orbital rockets with 3D models and specs.',
    path: '/components',
    icon: <Activity size={32} />,
    color: 'purple',
    tag: 'COMPONENTS',
  },
  {
    title: 'Academy Learn Hub',
    description:
      'Master rocketry science, complete component anatomy, and step-by-step DIY tutorials on how to build a rocket from scratch.',
    path: '/learn',
    icon: <GraduationCap size={32} />,
    color: 'green',
    tag: 'LEARN',
  },
];

// XP thresholds → rank title. Kept as a lookup table so adding a rank later
// is a one-line change instead of touching render logic.
const RANK_TABLE = [
  { min: 0, title: 'Flight Cadet' },
  { min: 150, title: 'Junior Specialist' },
  { min: 400, title: 'Flight Officer' },
  { min: 800, title: 'Flight Commander' },
  { min: 1500, title: 'Lieutenant Commander' },
];

function getRank(xp = 0) {
  for (let i = RANK_TABLE.length - 1; i >= 0; i--) {
    if (xp >= RANK_TABLE[i].min) return RANK_TABLE[i].title;
  }
  return RANK_TABLE[0].title;
}

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const xp = user?.xp || 0;
  const completedLessons = user?.completedLessons ?? 4;
  const totalLessons = user?.totalLessons ?? 12;

  const [flightHistory, setFlightHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (!user || !user.email) return;

    fetch(`/api/flights/history/${user.email}`)
      .then((res) => {
        if (!res.ok) throw new Error('Uplink warning');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setFlightHistory(data);
        }
        setLoadingHistory(false);
      })
      .catch((err) => {
        console.error('Failed to retrieve flight history:', err);
        setLoadingHistory(false);
      });
  }, [user]);

  const academyStats = useMemo(
    () => [
      { label: 'Rank', value: getRank(xp), icon: <Compass className="stat-icon rank" /> },
      { label: 'XP Points', value: `${xp} XP`, icon: <Award className="stat-icon xp" /> },
      {
        label: 'Completed Lessons',
        value: `${completedLessons} / ${totalLessons}`,
        icon: <BookOpen className="stat-icon lessons" />,
      },
    ],
    [xp, completedLessons, totalLessons]
  );

  const handleCardMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
  }, []);

  const goToModule = useCallback(
    (path) => {
      navigate(path);
    },
    [navigate]
  );

  const handleCardKeyDown = useCallback(
    (e, path) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToModule(path);
      }
    },
    [goToModule]
  );

  const cleanName = useMemo(() => {
    if (!user?.username) return '';
    const clean = user.username.replace(/pilot/gi, '').replace(/cadet/gi, '').trim();
    return clean;
  }, [user]);

  return (
    <div className="home-container animate-fade-in">
      <header className="home-header">
        <div className="welcome-section">
          <span className="home-pill">Space Operations Command · Aerospace Station</span>
          <h1>
            Hey guy, welcome back! 👋
          </h1>
          <p>Your space center dashboard is online. Ready for your next mission?</p>
        </div>
        <div className="home-header-actions">
          <button 
            className="home-action-btn ai-skill-btn" 
            onClick={() => navigate('/builder?aiSkill=true')}
            title="Open AI Project Skill Assistant"
          >
            <Sparkles size={16} />
            <span>AI Project Skill</span>
          </button>
          <button 
            className="home-action-btn" 
            onClick={() => navigate('/builder?scratch=true')}
            title="Start a new rocket project completely from scratch"
          >
            <Layers size={16} />
            <span>Build From Scratch</span>
          </button>
        </div>
      </header>

      {/* AI Project Skill Feature Banner */}
      <section className="ai-skill-banner animate-fade-in">
        <div className="ai-skill-banner-content">
          <div className="ai-banner-icon">
            <Sparkles size={24} />
          </div>
          <div className="ai-banner-text">
            <h4>💡 How to Make a Project: Aerospace AI Skill Guide</h4>
            <p>
              Learn how to engineer custom rockets from an empty launchpad. The AI Skill guides your airframe sizing, 
              Barrowman stability margin (CG ahead of CP), and thrust-to-weight impulse ratios with live CAD blueprints.
            </p>
          </div>
        </div>
        <button 
          className="ai-banner-cta"
          onClick={() => navigate('/builder?aiSkill=true')}
        >
          Launch AI Skill Architect →
        </button>
      </section>

      {/* Stats Board */}
      <section className="stats-board" aria-label="Aerospace command statistics">
        {academyStats.map((stat, idx) => (
          <div
            key={stat.label}
            className="stat-card glass"
            style={{ '--delay': `${idx * 0.08}s` }}
          >
            <div className="stat-header">
              <span className="stat-label">{stat.label}</span>
              {stat.icon}
            </div>
            <div className="stat-value">{stat.value}</div>
          </div>
        ))}
      </section>

      {/* Modules Section */}
      <section className="modules-section">
        <h2>AeroLaunch Command Center</h2>
        <div className="modules-grid">
          {MODULES.map((mod, idx) => (
            <div
              key={mod.path}
              role="button"
              tabIndex={0}
              aria-label={`Open ${mod.title}`}
              className={`module-card glass hover-glow-${mod.color}`}
              style={{ '--delay': `${idx * 0.1}s` }}
              onClick={() => goToModule(mod.path)}
              onKeyDown={(e) => handleCardKeyDown(e, mod.path)}
              onMouseMove={handleCardMouseMove}
            >
              <div className="module-tag">{mod.tag}</div>
              <div className={`module-icon-wrapper ${mod.color}`}>{mod.icon}</div>
              <h3>{mod.title}</h3>
              <p>{mod.description}</p>
              <button
                className="module-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  goToModule(mod.path);
                }}
                tabIndex={-1}
              >
                Enter Module
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Flight Telemetry Logs Dashboard */}
      <section className="flight-history-section animate-fade-in">
        <h2>Mission Telemetry Flight Logs</h2>
        <div className="flight-logs-container glass">
          {loadingHistory ? (
            <div className="logs-loading">Retrieving telemetry data stream...</div>
          ) : flightHistory.length === 0 ? (
            <div className="logs-empty">No flight logs stored in telemetry database. Launch a mission in the Simulator!</div>
          ) : (
            <div className="table-responsive">
              <table className="flight-logs-table">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>Motor</th>
                    <th>Apogee (Altitude)</th>
                    <th>Max Velocity</th>
                    <th>Flight Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {flightHistory.map((log) => (
                    <tr key={log._id}>
                      <td>{new Date(log.createdAt).toLocaleString()}</td>
                      <td><span className="log-motor">{log.motorUsed}</span></td>
                      <td><span className="log-value">{log.apogee} m</span></td>
                      <td><span className="log-value">{log.maxSpeed} m/s</span></td>
                      <td>{log.flightTime} s</td>
                      <td>
                        <span className={`log-status ${log.landingStatus.toLowerCase().replace(' ', '-')}`}>
                          {log.landingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;