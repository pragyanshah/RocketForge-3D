import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Play, Pause, RotateCcw, X, Minus, ChevronUp, Rocket } from 'lucide-react';
import { playThrusterRoar, playAvionicsChirp, playWarpSpeedSwoosh } from '../VibeFX/audioFx';
import './ScrollTelemetry.css';

// Atmospheric layer definitions with rich aerospace telemetry specs
const ATMOSPHERIC_LAYERS = [
  {
    id: 'orbit',
    name: 'ORBIT',
    altKm: 200,
    pct: 1.0,
    color: '#ff00d4',
    badge: 'LEO',
    desc: 'Low Earth Orbit (200 km) · Microgravity, orbital insertion at 7.8 km/s (28,080 km/h)',
    pressure: '0.00 kPa',
    density: '0.000 kg/m³',
    temp: '-65°C to +125°C',
    event: '🛰️ ORBITAL INSERTION'
  },
  {
    id: 'karman',
    name: 'KÁRMÁN',
    altKm: 100,
    pct: 0.78,
    color: '#c084fc',
    badge: 'SPACE',
    desc: 'Kármán Line (100 km) · Official Outer Space boundary. Aerodynamic lift ceases.',
    pressure: '0.03 Pa',
    density: '0.0000005 kg/m³',
    temp: '-85°C',
    event: '🌌 KÁRMÁN BOUNDARY'
  },
  {
    id: 'meso',
    name: 'MESO',
    altKm: 65,
    pct: 0.55,
    color: '#818cf8',
    badge: 'STAGE-2',
    desc: 'Mesosphere (65 km) · Meteor ablation zone, Stage-2 second burn, vacuum nozzle expansion.',
    pressure: '10.2 Pa',
    density: '0.00016 kg/m³',
    temp: '-90°C (Coldest)',
    event: '🔥 MECO & STAGE-2'
  },
  {
    id: 'strato',
    name: 'STRATO',
    altKm: 30,
    pct: 0.32,
    color: '#38bdf8',
    badge: 'SUPERSONIC',
    desc: 'Stratosphere (30 km) · Ozone layer, supersonic expansion, low atmospheric drag.',
    pressure: '1.20 kPa',
    density: '0.018 kg/m³',
    temp: '-45°C',
    event: '⚡ SUPERSONIC BURST'
  },
  {
    id: 'tropo',
    name: 'TROPO',
    altKm: 8,
    pct: 0.12,
    color: '#00e5ff',
    badge: 'MAX-Q',
    desc: 'Troposphere (8 km) · Dense atmosphere, maximum aerodynamic drag & Max-Q dynamic pressure.',
    pressure: '35.6 kPa',
    density: '0.525 kg/m³',
    temp: '-35°C',
    event: '💨 MAX-Q REGION'
  },
  {
    id: 'pad',
    name: 'PAD',
    altKm: 0,
    pct: 0.0,
    color: '#34d399',
    badge: 'GROUND',
    desc: 'Launchpad 39A (0 km) · Sea level pre-ignition baseline, 1 atm ambient pressure.',
    pressure: '101.3 kPa',
    density: '1.225 kg/m³',
    temp: '+15°C',
    event: '⚓ LAUNCHPAD READY'
  },
];

export default function ScrollTelemetry() {
  const [altitudePct, setAltitudePct] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [isThrusting, setIsThrusting] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [flightEvent, setFlightEvent] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  const location = useLocation();

  // Performance refs to prevent React state flood on fast scroll / animation
  const altitudePctRef = useRef(0);
  const velocityRef = useRef(0);
  const isThrustingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isSimulatingRef = useRef(false);
  const simAnimFrameRef = useRef(null);
  const lastScrollTopRef = useRef(0);
  const lastScrollTimeRef = useRef(performance.now());
  const scrollTimeoutRef = useRef(null);
  const eventTimeoutRef = useRef(null);
  const rafUpdateRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const railRef = useRef(null);

  // Sync ref values
  useEffect(() => {
    altitudePctRef.current = altitudePct;
  }, [altitudePct]);

  useEffect(() => {
    isDraggingRef.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    isSimulatingRef.current = isSimulating;
  }, [isSimulating]);

  // Check if current DOM viewport has actual scrollable content
  const getScrollStats = useCallback(() => {
    const mainEl = document.querySelector('.main-content');
    let scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    let maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (mainEl && mainEl.scrollHeight > mainEl.clientHeight + 15) {
      scrollTop = mainEl.scrollTop;
      maxScroll = mainEl.scrollHeight - mainEl.clientHeight;
    }

    const pct = maxScroll > 15 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    return { scrollTop, maxScroll, pct };
  }, []);

  // Show a momentary flight notification banner
  const triggerFlightEvent = useCallback((eventText) => {
    setFlightEvent(eventText);
    clearTimeout(eventTimeoutRef.current);
    eventTimeoutRef.current = setTimeout(() => {
      setFlightEvent(null);
    }, 2400);
  }, []);

  // Update altitude cleanly across DOM scroll & simulated altitude
  const setAltitude = useCallback((newPct, syncScroll = true) => {
    const clamped = Math.max(0, Math.min(1, newPct));
    altitudePctRef.current = clamped;
    setAltitudePct(clamped);

    // If on a scrollable page and sync is requested, sync DOM scroll
    if (syncScroll) {
      const { maxScroll } = getScrollStats();
      if (maxScroll > 15) {
        const mainEl = document.querySelector('.main-content');
        if (mainEl && mainEl.scrollHeight > mainEl.clientHeight + 15) {
          mainEl.scrollTop = maxScroll * clamped;
        } else {
          window.scrollTo(0, maxScroll * clamped);
        }
      }
    }
  }, [getScrollStats]);

  // Smooth tween animation to a target altitude percentage
  const animateToPct = useCallback((targetPct, duration = 650) => {
    const startPct = altitudePctRef.current;
    const diff = targetPct - startPct;
    if (Math.abs(diff) < 0.005) return;

    try {
      playAvionicsChirp();
    } catch {
      // Audio optional
    }

    setIsThrusting(true);
    isThrustingRef.current = true;
    setVelocity(Math.min(8, Math.max(2, Math.abs(diff) * 12)));

    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startPct + diff * eased;

      setAltitude(current, true);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setAltitude(targetPct, true);
        setIsThrusting(false);
        isThrustingRef.current = false;
        setVelocity(0);

        // Check if milestone was reached
        const reached = ATMOSPHERIC_LAYERS.find(l => Math.abs(l.pct - targetPct) < 0.05);
        if (reached && reached.event) {
          triggerFlightEvent(reached.event);
        }
      }
    };

    requestAnimationFrame(step);
  }, [setAltitude, triggerFlightEvent]);

  // Handle live window / container scroll update
  const handleScrollUpdate = useCallback(() => {
    // When manually dragging or in simulated flight, let user control altitude
    if (isDraggingRef.current || isSimulatingRef.current) return;

    const { scrollTop, maxScroll, pct } = getScrollStats();
    if (maxScroll <= 15) return; // Non-scrolling page (e.g. 3D Builder)

    const now = performance.now();
    const dt = Math.max(16, now - lastScrollTimeRef.current);
    const dy = Math.abs(scrollTop - lastScrollTopRef.current);
    const v = Math.min(10, (dy / dt) * 6);

    altitudePctRef.current = pct;
    velocityRef.current = v;
    isThrustingRef.current = v > 0.1;
    lastScrollTopRef.current = scrollTop;
    lastScrollTimeRef.current = now;

    // Throttle React state update to requestAnimationFrame
    if (!rafUpdateRef.current) {
      rafUpdateRef.current = requestAnimationFrame(() => {
        rafUpdateRef.current = null;
        setAltitudePct(pct);
        setVelocity(v);
        setIsThrusting(v > 0.1);
      });
    }

    // Reset velocity & flight state when scrolling stops
    clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isThrustingRef.current = false;
      velocityRef.current = 0;
      setIsThrusting(false);
      setVelocity(0);
    }, 180);
  }, [getScrollStats]);

  // Attach scroll listeners
  useEffect(() => {
    const onScroll = () => handleScrollUpdate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const mainEl = document.querySelector('.main-content');
    if (mainEl) {
      mainEl.addEventListener('scroll', onScroll, { passive: true });
    }

    // Initial check
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (mainEl) mainEl.removeEventListener('scroll', onScroll);
      if (rafUpdateRef.current) cancelAnimationFrame(rafUpdateRef.current);
      clearTimeout(scrollTimeoutRef.current);
      clearTimeout(eventTimeoutRef.current);
    };
  }, [handleScrollUpdate]);

  // Route changed: recalculate or adapt
  useEffect(() => {
    const t = setTimeout(() => {
      const { maxScroll, pct } = getScrollStats();
      if (maxScroll > 15) {
        setAltitude(pct, false);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [location.pathname, getScrollStats, setAltitude]);

  // Pointer drag along rail track
  const updateFromPointerY = useCallback((clientY) => {
    if (!railRef.current) return;
    const rect = railRef.current.getBoundingClientRect();
    const clampedY = Math.max(rect.top, Math.min(rect.bottom, clientY));
    const pct = 1 - (clampedY - rect.top) / rect.height;
    setAltitude(pct, true);
    setIsThrusting(true);
    setVelocity(3.5);
  }, [setAltitude]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    isDraggingRef.current = true;
    updateFromPointerY(e.clientY);

    try {
      playAvionicsChirp();
    } catch {
      // Audio optional
    }

    const onPointerMove = (moveEvt) => {
      updateFromPointerY(moveEvt.clientY);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      isDraggingRef.current = false;
      setIsThrusting(false);
      setVelocity(0);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Mouse wheel over HUD increments / decrements altitude smoothly
  const handleHudWheel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    const nextPct = Math.max(0, Math.min(1, altitudePctRef.current + delta));
    setAltitude(nextPct, true);
    setIsThrusting(true);
    setVelocity(2.0);

    clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      setIsThrusting(false);
      setVelocity(0);
    }, 220);
  };

  // Autonomous Flight Simulator: Launch to Orbit / Pause / Reset
  const startFlightSimulation = () => {
    if (isSimulating) {
      // Pause
      setIsSimulating(false);
      isSimulatingRef.current = false;
      if (simAnimFrameRef.current) cancelAnimationFrame(simAnimFrameRef.current);
      setIsThrusting(false);
      setVelocity(0);
      triggerFlightEvent('⏸ FLIGHT PAUSED');
      return;
    }

    // Start Ascent
    setIsSimulating(true);
    isSimulatingRef.current = true;
    setIsThrusting(true);
    isThrustingRef.current = true;

    try {
      playThrusterRoar(8.0);
    } catch {
      // Audio optional
    }

    triggerFlightEvent('🚀 IGNITION & LIFTOFF!');

    const startPct = altitudePctRef.current >= 0.98 ? 0 : altitudePctRef.current;
    if (startPct === 0) setAltitude(0, true);

    const totalDuration = 10000; // 10 seconds total ascent
    const startTime = performance.now();

    const simStep = (now) => {
      if (!isSimulatingRef.current) return;

      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / totalDuration);
      // Accelerating curve
      const currentPct = Math.min(1, startPct + (1 - startPct) * Math.pow(progress, 1.25));

      setAltitude(currentPct, true);

      // Dynamically calculate Mach speed based on ascent phase
      let currentV = 1.2 + currentPct * 7.5;
      setVelocity(currentV);

      // Milestone trigger events
      if (currentPct > 0.12 && currentPct < 0.16) triggerFlightEvent('💨 MAX-Q (11 km) DYNAMIC PRESSURE');
      else if (currentPct > 0.50 && currentPct < 0.55) triggerFlightEvent('🔥 BOOSTER MECO & STAGE-2 BURN');
      else if (currentPct > 0.77 && currentPct < 0.81) triggerFlightEvent('🌌 KÁRMÁN LINE 100K: WELCOME TO SPACE');
      else if (currentPct >= 0.99) triggerFlightEvent('🛰️ ORBITAL INSERTION ACHIEVED (7.8 km/s)');

      if (progress < 1) {
        simAnimFrameRef.current = requestAnimationFrame(simStep);
      } else {
        setIsSimulating(false);
        isSimulatingRef.current = false;
        setIsThrusting(false);
        setVelocity(0);
        try {
          playWarpSpeedSwoosh();
        } catch {
          // Audio optional
        }
      }
    };

    simAnimFrameRef.current = requestAnimationFrame(simStep);
  };

  const resetToPad = () => {
    if (simAnimFrameRef.current) cancelAnimationFrame(simAnimFrameRef.current);
    setIsSimulating(false);
    isSimulatingRef.current = false;
    animateToPct(0, 500);
    triggerFlightEvent('⚓ RETURNED TO PAD 39A');
  };

  // Ambient Star & Space Dust Canvas (Active only when HUD is visible)
  useEffect(() => {
    if (!isVisible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      const count = Math.min(28, Math.floor(window.innerWidth / 40));
      particlesRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.3,
        speed: Math.random() * 0.3 + 0.1,
        alpha: Math.random() * 0.5 + 0.2,
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const render = () => {
      animId = requestAnimationFrame(render);

      const curPct = altitudePctRef.current;
      const curV = velocityRef.current;
      const isThrust = isThrustingRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isSpace = curPct > 0.72;
      const stretch = isThrust ? Math.min(14, curV * 2.5) : 0;

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = isSpace
          ? `rgba(224, 231, 255, ${p.alpha * 0.85})`
          : `rgba(0, 229, 255, ${p.alpha * 0.5})`;

        ctx.beginPath();
        if (stretch > 1.2) {
          ctx.ellipse(p.x, p.y, p.r * 0.6, p.r + stretch, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();

        // Parallax drift upward on scroll
        p.y -= p.speed * (1 + curV * 0.3);
        if (p.y < 0) p.y = canvas.height;
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isVisible]);

  // Derived Physical Telemetry
  const altitudeKm = (altitudePct * 200).toFixed(1);

  // Realistic Mach number calculation: NO MORE M 1.0 AT REST!
  const currentMach = useMemo(() => {
    if (!isThrusting && velocity < 0.05) {
      return '0.0';
    }
    if (altitudePct >= 0.95) {
      return '23.0'; // Orbital velocity ~7.8 km/s
    }
    if (altitudePct >= 0.75) {
      return (8.0 + (altitudePct - 0.75) * 45).toFixed(1); // Hypersonic Kármán entry
    }
    if (altitudePct >= 0.30) {
      return (2.2 + (altitudePct - 0.30) * 12).toFixed(1); // Supersonic
    }
    return Math.max(0.2, (altitudePct * 9.0 + velocity * 0.3)).toFixed(1);
  }, [altitudePct, isThrusting, velocity]);

  // Active atmospheric layer
  const activeLayer = useMemo(() => {
    return (
      ATMOSPHERIC_LAYERS.find(l => altitudePct >= l.pct - 0.07) ||
      ATMOSPHERIC_LAYERS[ATMOSPHERIC_LAYERS.length - 1]
    );
  }, [altitudePct]);

  const isHypersonic = parseFloat(currentMach) >= 5.0 || altitudePct >= 0.75;

  // If user closed the HUD, render a small, sleek launcher pill at bottom-right
  if (!isVisible) {
    return (
      <button
        className="alt-hud-launcher-badge"
        onClick={() => {
          setIsVisible(true);
          try {
            playAvionicsChirp();
          } catch {
            // Audio optional
          }
        }}
        title="Open Aerospace Altitude HUD & Ascent Telemetry"
      >
        <span className="hud-badge-icon">🚀</span>
        <span className="hud-badge-label">ALT HUD</span>
        <span className="hud-badge-alt">{altitudeKm} km</span>
      </button>
    );
  }

  return (
    <>
      {/* Ambient Parallax Particle Overlay */}
      <canvas ref={canvasRef} className="scroll-ambient-canvas" />

      {/* Main Right-Edge Telemetry Spine */}
      <div
        className={`scroll-telemetry-spine ${isCollapsed ? 'collapsed' : ''} ${isThrusting ? 'active-flight' : ''}`}
        onWheel={handleHudWheel}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top Control Bar: Cut Click (✕) + Collapse (─/▲) */}
        <div className="spine-top-bar">
          <button
            className="spine-btn-close"
            onClick={() => setIsVisible(false)}
            title="Close Telemetry HUD (Cut Click)"
            aria-label="Close Altitude HUD"
          >
            <X size={12} />
          </button>

          <button
            className="spine-btn-collapse"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Telemetry HUD' : 'Collapse Telemetry HUD'}
            aria-label={isCollapsed ? 'Expand HUD' : 'Collapse HUD'}
          >
            {isCollapsed ? <ChevronUp size={12} /> : <Minus size={12} />}
          </button>
        </div>

        {isCollapsed ? (
          /* Compact Collapsed View: Slim Ascent Bar */
          <div
            className="spine-collapsed-body"
            onClick={() => setIsCollapsed(false)}
            title="Click to expand Altitude HUD"
          >
            <Rocket size={14} className="collapsed-rocket-icon" />
            <span className="collapsed-alt-text">{Math.round(altitudeKm)}k</span>
            <div className="collapsed-rail-mini">
              <div
                className="collapsed-fill-mini"
                style={{ height: `${Math.min(100, Math.max(4, altitudePct * 100))}%` }}
              />
            </div>
          </div>
        ) : (
          /* Full Expanded HUD View */
          <>
            {/* Header Badge */}
            <div className="spine-header">
              <div className="spine-header-status">
                <span className={`status-dot ${isThrusting ? 'pulsing' : ''}`} />
                <span className="spine-title">ALT HUD</span>
              </div>
              <span className="spine-sub">ASCENT</span>
            </div>

            {/* Flight Event Live Notification Toast */}
            {flightEvent && (
              <div className="spine-event-toast">
                {flightEvent}
              </div>
            )}

            {/* Simulation Flight Control Bar (Launch / Pause / Reset) */}
            <div className="spine-sim-controls">
              <button
                className={`sim-control-btn ${isSimulating ? 'sim-active' : ''}`}
                onClick={startFlightSimulation}
                title={isSimulating ? 'Pause Flight Simulation' : 'Simulate Launch Ascent to Orbit'}
              >
                {isSimulating ? <Pause size={10} /> : <Play size={10} />}
                <span>{isSimulating ? 'PAUSE' : 'LAUNCH'}</span>
              </button>

              {altitudePct > 0.02 && (
                <button
                  className="sim-control-btn reset"
                  onClick={resetToPad}
                  title="Return to Launchpad 39A (0 km)"
                >
                  <RotateCcw size={10} />
                </button>
              )}
            </div>

            {/* Central Rail Track with Interactive Drag & Altitude Milestones */}
            <div
              ref={railRef}
              className="spine-rail-container"
              onPointerDown={handlePointerDown}
              title="Click or drag to climb atmospheric layers"
            >
              {/* Background rail spine line */}
              <div className="spine-rail-line" />

              {/* Ascending glowing rocket propellant fill */}
              <div
                className="spine-rail-fill"
                style={{ height: `${Math.min(100, Math.max(3, altitudePct * 100))}%` }}
              />

              {/* Kármán Line 100km Demarcation */}
              <div
                className="karman-demarcation"
                onClick={(e) => {
                  e.stopPropagation();
                  animateToPct(0.78);
                }}
                title="100 km — Kármán Line Space Boundary"
              >
                <span className="karman-line" />
                <span className="karman-text">100K</span>
              </div>

              {/* Layer Milestones */}
              {ATMOSPHERIC_LAYERS.map((layer) => {
                const isActive = activeLayer.id === layer.id;
                return (
                  <div
                    key={layer.id}
                    className={`layer-milestone ${isActive ? 'active' : ''}`}
                    style={{ bottom: `${layer.pct * 100}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      animateToPct(layer.pct);
                    }}
                    title={`${layer.name} (${layer.altKm} km) · Click to climb here`}
                  >
                    <span
                      className="milestone-tick"
                      style={{
                        backgroundColor: layer.color,
                        boxShadow: isActive ? `0 0 10px ${layer.color}` : 'none'
                      }}
                    />
                    <span className="milestone-label">{layer.name}</span>
                  </div>
                );
              })}

              {/* Ascending Rocket Marker Riding on the Rail */}
              <div
                className={`spine-rocket-marker ${isThrusting ? 'thrust-active' : ''} ${isHypersonic ? 'hypersonic' : ''}`}
                style={{ bottom: `${Math.min(96, Math.max(2, altitudePct * 96))}%` }}
              >
                {/* Rocket Body */}
                <div className="marker-rocket-body">
                  <svg viewBox="0 0 24 24" className="marker-rocket-svg">
                    <path
                      d="M12 2.5 C12 2.5 15.5 8 15.5 14 C15.5 17 14 19 14 19 L10 19 C10 19 8.5 17 8.5 14 C8.5 8 12 2.5 12 2.5 Z"
                      fill="#00e5ff"
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                    <polygon points="8.5,14 5.5,18.5 8.5,18" fill="#38bdf8" />
                    <polygon points="15.5,14 18.5,18.5 15.5,18" fill="#38bdf8" />
                    <circle cx="12" cy="11" r="1.5" fill="#0f172a" />
                  </svg>
                </div>

                {/* Animated Engine Flame */}
                {isThrusting && (
                  <div className="marker-exhaust-flame">
                    <span className="flame-core" />
                    <span className="flame-glow" />
                  </div>
                )}

                {/* Rich Aerospace Telemetry Flyout Card */}
                <div className={`marker-telemetry-tooltip ${isHovered || isThrusting || isDragging ? 'visible' : ''}`}>
                  <div className="tt-header">
                    <span className="tt-badge" style={{ borderColor: activeLayer.color, color: activeLayer.color }}>
                      {activeLayer.badge} · {activeLayer.name}
                    </span>
                    <span className="tt-live-indicator">LIVE</span>
                  </div>

                  <div className="tt-row">
                    <span className="tt-label">ALTITUDE</span>
                    <span className="tt-val text-white">{altitudeKm} km</span>
                  </div>

                  <div className="tt-row">
                    <span className="tt-label">VELOCITY</span>
                    <span className="tt-val text-cyan">
                      {altitudePct >= 0.95 ? '7.8 km/s' : `M ${currentMach}`}
                    </span>
                  </div>

                  <div className="tt-row">
                    <span className="tt-label">PRESSURE</span>
                    <span className="tt-val text-dim">{activeLayer.pressure}</span>
                  </div>

                  <div className="tt-row">
                    <span className="tt-label">DENSITY</span>
                    <span className="tt-val text-dim">{activeLayer.density}</span>
                  </div>

                  <div className="tt-desc">
                    {activeLayer.desc}
                  </div>

                  <div className="tt-tip">
                    <span>💡 Tip: Click any layer or hit LAUNCH to simulate flight</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Surface Milestone: Return to Launchpad 39A */}
            <div
              className="spine-footer"
              onClick={() => animateToPct(0)}
              title="Return to Launchpad 39A (0.0 km)"
            >
              <span className="footer-ground-icon">⚓</span>
              <span className="footer-ground-text">PAD</span>
            </div>
          </>
        )}
      </div>
    </>
  );
}
