import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Flame, Eye, Compass, Volume2, Shield,
  Activity, Wind, Zap, Layers, RefreshCw, X, Play,
  Check, VolumeX, CheckCircle2, ChevronRight, Sliders
} from 'lucide-react';
import {
  playThrusterRoar,
  playShockwaveBoom,
  playAvionicsChirp,
  playWarpSpeedSwoosh,
  playDockingSnap
} from './audioFx';
import './VibeFXModal.css';

export const DEFAULT_VIBE_SETTINGS = {
  warpStarfield: true,
  launchpadSmoke: true,
  cyberneticHUD: true,
  holographicTethers: true,
  cfdStreamlines: true,
  audioSynth: true,
  magneticDocking: true,
  thermalReentry: false,
  odometerTelemetry: true,
  liquidBorders: true,
};

export default function VibeFXModal({
  isOpen,
  onClose,
  fxSettings,
  onUpdateSetting,
  onEnableAll,
  onDisableAll,
  onTriggerViewportFX
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [testNumber, setTestNumber] = useState(1284.5);
  const [isWarpTesting, setIsWarpTesting] = useState(false);

  // Odometer scramble test state
  const [scrambledText, setScrambledText] = useState('MACH 4.25');

  // Interactive live previews
  const warpCanvasRef = useRef(null);
  const smokeCanvasRef = useRef(null);
  const cfdCanvasRef = useRef(null);

  // ── 1. Warp Starfield Live Preview Canvas ──────────────────
  useEffect(() => {
    if (!isOpen) return;
    const canvas = warpCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const stars = Array.from({ length: 65 }, () => ({
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 120,
      z: Math.random() * 200 + 10,
    }));

    const render = () => {
      ctx.fillStyle = '#050a14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const speed = isWarpTesting ? 7.0 : 1.8;

      stars.forEach((s) => {
        s.z -= speed;
        if (s.z <= 1) {
          s.z = 200;
          s.x = (Math.random() - 0.5) * 200;
          s.y = (Math.random() - 0.5) * 120;
        }

        const k = 120 / s.z;
        const px = cx + s.x * k;
        const py = cy + s.y * k;

        if (px >= 0 && px <= canvas.width && py >= 0 && py <= canvas.height) {
          const size = Math.max(0.5, (1 - s.z / 200) * 2.5);
          const alpha = (1 - s.z / 200);

          if (isWarpTesting) {
            // Warp streak line
            const prevK = 120 / (s.z + 18);
            const prevX = cx + s.x * prevK;
            const prevY = cy + s.y * prevK;
            ctx.strokeStyle = `rgba(0, 229, 255, ${alpha * 0.9})`;
            ctx.lineWidth = size;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(px, py);
            ctx.stroke();
          } else {
            // Star dot
            ctx.fillStyle = `rgba(180, 235, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isOpen, isWarpTesting]);

  // ── 2. Launchpad Smoke Live Preview Canvas ─────────────────
  useEffect(() => {
    if (!isOpen) return;
    const canvas = smokeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const puffs = [];

    const render = () => {
      ctx.fillStyle = 'rgba(7, 12, 20, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Spawn smoke
      if (Math.random() < 0.6) {
        puffs.push({
          x: canvas.width / 2 + (Math.random() - 0.5) * 16,
          y: canvas.height - 18,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -(Math.random() * 1.5 + 0.8),
          r: 5,
          maxR: 28,
          alpha: 0.85,
          color: Math.random() > 0.4 ? 'rgba(255, 120, 20,' : 'rgba(120, 140, 160,',
        });
      }

      // Draw rocket nozzle fire core
      const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height - 16, 2, canvas.width / 2, canvas.height - 16, 24);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#00e5ff');
      grad.addColorStop(0.7, '#ff5500');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height - 16, 24, 0, Math.PI * 2);
      ctx.fill();

      // Render smoke puffs
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x += p.vx;
        p.y += p.vy;
        p.r += (p.maxR - p.r) * 0.04;
        p.alpha -= 0.016;

        if (p.alpha <= 0) {
          puffs.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `${p.color} ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isOpen]);

  // ── 5. Supersonic CFD Streamline Live Preview Canvas ───────
  useEffect(() => {
    if (!isOpen) return;
    const canvas = cfdCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const streams = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: (i / 24) * canvas.height,
      len: 20 + Math.random() * 30,
      speed: 3 + Math.random() * 2.5,
    }));

    const render = () => {
      ctx.fillStyle = 'rgba(7, 12, 20, 0.35)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const noseX = canvas.width * 0.65;
      const noseY = canvas.height * 0.5;

      // Draw aerodynamic rocket profile silhouette
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(noseX, noseY);
      ctx.quadraticCurveTo(noseX + 45, noseY - 14, noseX + 80, noseY - 14);
      ctx.lineTo(noseX + 80, noseY + 14);
      ctx.quadraticCurveTo(noseX + 45, noseY + 14, noseX, noseY);
      ctx.fill();
      ctx.stroke();

      // Mach cone shockwave angle
      ctx.strokeStyle = 'rgba(255, 102, 0, 0.45)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(noseX, noseY);
      ctx.lineTo(0, noseY - 45);
      ctx.moveTo(noseX, noseY);
      ctx.lineTo(0, noseY + 45);
      ctx.stroke();
      ctx.setLineDash([]);

      // Flow stream particles curving around body
      streams.forEach((s) => {
        s.x -= s.speed;
        if (s.x < -s.len) {
          s.x = canvas.width + 10;
          s.y = Math.random() * canvas.height;
        }

        let renderY = s.y;
        // Curve around nose cone
        const distToNose = Math.hypot(s.x - noseX, s.y - noseY);
        if (distToNose < 32 && s.x > noseX - 20) {
          renderY += s.y > noseY ? (32 - distToNose) * 0.7 : -(32 - distToNose) * 0.7;
        }

        ctx.strokeStyle = s.y > noseY - 15 && s.y < noseY + 15
          ? 'rgba(0, 229, 255, 0.85)'
          : 'rgba(148, 163, 184, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x, renderY);
        ctx.lineTo(s.x + s.len, renderY);
        ctx.stroke();
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isOpen]);

  // Scramble test runner
  const triggerScramble = () => {
    const chars = '0123456789ABCDEF!#@*';
    const target = (Math.random() * 5 + 1).toFixed(2);
    let iterations = 0;
    const interval = setInterval(() => {
      setScrambledText(`MACH ${chars[Math.floor(Math.random() * chars.length)]}.${chars[Math.floor(Math.random() * chars.length)]}${chars[Math.floor(Math.random() * chars.length)]}`);
      iterations++;
      if (iterations > 8) {
        clearInterval(interval);
        setScrambledText(`MACH ${target}`);
      }
    }, 45);
  };

  if (!isOpen) return null;

  const totalActive = Object.values(fxSettings).filter(Boolean).length;

  return (
    <div className="vibe-fx-overlay" onClick={onClose}>
      <div className="vibe-fx-window" onClick={(e) => e.stopPropagation()}>
        
        {/* Header Bar */}
        <div className="vibe-fx-header">
          <div className="vibe-fx-title-group">
            <div className="vibe-fx-badge">
              <Sparkles size={14} className="pulse-icon" />
              <span>VIBE-CODING LABORATORY</span>
            </div>
            <h2>Aerospace Visual Effects Showcase</h2>
            <p className="vibe-fx-subtitle">
              Live visual preview and individual toggles for all 10 futuristic aerospace animation systems.
            </p>
          </div>

          <div className="vibe-fx-header-actions">
            <div className="fx-count-chip">
              <CheckCircle2 size={13} color="#00e5ff" />
              <span>{totalActive}/10 ACTIVE</span>
            </div>

            <button
              className="vibe-all-btn enable"
              onClick={onEnableAll}
              title="Activate all 10 effects at once"
            >
              <Zap size={14} />
              <span>ENABLE ALL 10</span>
            </button>

            <button
              className="vibe-all-btn disable"
              onClick={onDisableAll}
              title="Turn off all visual effects"
            >
              <span>RESET</span>
            </button>

            <button className="vibe-close-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Effects Grid: All 10 Visuals Displayed Live */}
        <div className="vibe-fx-grid">

          {/* ── 1. Cosmic Warp Starfield ── */}
          <div className={`vibe-card ${fxSettings.warpStarfield ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">01</span>
                <div>
                  <h4>Cosmic Warp Starfield</h4>
                  <span className="fx-tag">3D Depth & Relativistic Warp</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.warpStarfield}
                  onChange={(e) => onUpdateSetting('warpStarfield', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box">
              <canvas ref={warpCanvasRef} width={260} height={120} className="preview-canvas" />
              <button
                className={`preview-test-btn ${isWarpTesting ? 'firing' : ''}`}
                onClick={() => {
                  setIsWarpTesting(true);
                  if (fxSettings.audioSynth) playWarpSpeedSwoosh();
                  setTimeout(() => setIsWarpTesting(false), 1600);
                }}
              >
                <Play size={11} /> {isWarpTesting ? 'Warp Engaged' : 'Test Warp Speed'}
              </button>
            </div>
            <p className="fx-desc">
              Dynamic 3D particle universe with relativistic hyperdrive streaks that accelerate during camera rotation and stage transitions.
            </p>
          </div>

          {/* ── 2. Launchpad Ground Ignition & Smoke ── */}
          <div className={`vibe-card ${fxSettings.launchpadSmoke ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">02</span>
                <div>
                  <h4>Launchpad Ground Smoke</h4>
                  <span className="fx-tag">Volumetric Billowing Plumes</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.launchpadSmoke}
                  onChange={(e) => onUpdateSetting('launchpadSmoke', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box">
              <canvas ref={smokeCanvasRef} width={260} height={120} className="preview-canvas" />
              <button
                className="preview-test-btn"
                onClick={() => {
                  if (fxSettings.audioSynth) playThrusterRoar(1.8);
                  if (onTriggerViewportFX) onTriggerViewportFX('smoke');
                }}
              >
                <Flame size={11} /> Ignite Pad Smoke
              </button>
            </div>
            <p className="fx-desc">
              Billowing volumetric smoke puffs and dynamic radial blast shockwaves around the platform base during engine tests.
            </p>
          </div>

          {/* ── 3. Cybernetic Mission Control HUD ── */}
          <div className={`vibe-card ${fxSettings.cyberneticHUD ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">03</span>
                <div>
                  <h4>Mission Control Cyber HUD</h4>
                  <span className="fx-tag">FUI Radar & Pitch Ladders</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.cyberneticHUD}
                  onChange={(e) => onUpdateSetting('cyberneticHUD', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box hud-preview">
              <div className="hud-radar-sweep" />
              <div className="hud-target-reticle">
                <div className="reticle-ring" />
                <div className="reticle-crosshair" />
                <span className="reticle-lock">LOCK // 3D STAGE</span>
              </div>
              <div className="hud-pitch-ladder">
                <div className="pitch-bar" />
                <div className="pitch-bar center" />
                <div className="pitch-bar" />
              </div>
            </div>
            <p className="fx-desc">
              Military-spec aerospace telemetry overlay with rotating radar sweep reticles, horizon pitch bars, and tactical scanlines.
            </p>
          </div>

          {/* ── 4. Holographic Exploded Laser Tethers ── */}
          <div className={`vibe-card ${fxSettings.holographicTethers ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">04</span>
                <div>
                  <h4>Holographic Laser Tethers</h4>
                  <span className="fx-tag">Laser Beams Between Stages</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.holographicTethers}
                  onChange={(e) => onUpdateSetting('holographicTethers', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box tethers-preview">
              <div className="stage-block top">NOSE CONE</div>
              <div className="laser-tether">
                <span className="tether-pulse" />
                <span className="tether-data">+14.2 cm</span>
              </div>
              <div className="stage-block middle">STAGE 1 FUSELAGE</div>
              <div className="laser-tether">
                <span className="tether-pulse alt" />
                <span className="tether-data">+28.5 cm</span>
              </div>
              <div className="stage-block bottom">PROPULSION CLUSTER</div>
            </div>
            <p className="fx-desc">
              Glowing neon cyan/violet laser tether beams connecting separated modular components in Exploded View with live distance tags.
            </p>
          </div>

          {/* ── 5. Supersonic CFD Wind Tunnel Streamlines ── */}
          <div className={`vibe-card ${fxSettings.cfdStreamlines ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">05</span>
                <div>
                  <h4>Supersonic CFD Streamlines</h4>
                  <span className="fx-tag">Dynamic Aerodynamic Flow</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.cfdStreamlines}
                  onChange={(e) => onUpdateSetting('cfdStreamlines', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box">
              <canvas ref={cfdCanvasRef} width={260} height={120} className="preview-canvas" />
            </div>
            <p className="fx-desc">
              Simulated computational fluid dynamics streamline ribbons that wrap and compress over the rocket nose cone and fin sweep angles.
            </p>
          </div>

          {/* ── 6. Web Audio Aerospace Synthesizer ── */}
          <div className={`vibe-card ${fxSettings.audioSynth ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">06</span>
                <div>
                  <h4>Web Audio Synthesizer</h4>
                  <span className="fx-tag">Real-Time Procedural SFX</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.audioSynth}
                  onChange={(e) => onUpdateSetting('audioSynth', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box audio-pad-preview">
              <button className="audio-pad-btn" onClick={() => playThrusterRoar(1.5)}>
                <Flame size={12} /> Roar
              </button>
              <button className="audio-pad-btn" onClick={() => playShockwaveBoom()}>
                <Zap size={12} /> Boom
              </button>
              <button className="audio-pad-btn" onClick={() => playAvionicsChirp()}>
                <Activity size={12} /> Chirp
              </button>
              <button className="audio-pad-btn" onClick={() => playWarpSpeedSwoosh()}>
                <Wind size={12} /> Warp
              </button>
            </div>
            <p className="fx-desc">
              Zero-download sound synthesis engine creating authentic rocket rumbles, supersonic shockwave booms, and telemetry beeps.
            </p>
          </div>

          {/* ── 7. Magnetic Docking & Snap Waves ── */}
          <div className={`vibe-card ${fxSettings.magneticDocking ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">07</span>
                <div>
                  <h4>Magnetic Docking Waves</h4>
                  <span className="fx-tag">Haptic Assembly Shockwaves</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.magneticDocking}
                  onChange={(e) => onUpdateSetting('magneticDocking', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box docking-preview">
              <div className="docking-ripple ring-1" />
              <div className="docking-ripple ring-2" />
              <div className="docking-core">
                <Shield size={18} color="#00e5ff" />
              </div>
              <button
                className="preview-test-btn"
                onClick={() => {
                  if (fxSettings.audioSynth) playDockingSnap();
                  if (onTriggerViewportFX) onTriggerViewportFX('dock');
                }}
              >
                <Play size={11} /> Test Docking Snap
              </button>
            </div>
            <p className="fx-desc">
              Radial electromagnetic shockwave ripples and satisfying spring inertia whenever a CAD component or preset docks into the airframe.
            </p>
          </div>

          {/* ── 8. Re-Entry Atmospheric Thermal Glow ── */}
          <div className={`vibe-card ${fxSettings.thermalReentry ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">08</span>
                <div>
                  <h4>Atmospheric Thermal Heat</h4>
                  <span className="fx-tag">Incandescent Re-entry Glow</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.thermalReentry}
                  onChange={(e) => onUpdateSetting('thermalReentry', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box thermal-preview">
              <div className="thermal-nose-glow">
                <div className="heat-corona" />
                <span className="heat-tag">1,480 °C</span>
              </div>
              <div className="thermal-sparks">
                <span className="spark s1" />
                <span className="spark s2" />
                <span className="spark s3" />
              </div>
            </div>
            <p className="fx-desc">
              High-temperature re-entry thermal visualization mode: nose cone and leading fin edges glow with incandescent molten orange heat.
            </p>
          </div>

          {/* ── 9. Avionics Matrix Odometer Numbers ── */}
          <div className={`vibe-card ${fxSettings.odometerTelemetry ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">09</span>
                <div>
                  <h4>Matrix Rolling Telemetry</h4>
                  <span className="fx-tag">Odometer Decryption Digits</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.odometerTelemetry}
                  onChange={(e) => onUpdateSetting('odometerTelemetry', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box odometer-preview">
              <div className="odometer-display">
                <span className="odometer-label">VELOCITY</span>
                <span className="odometer-digits">{scrambledText}</span>
              </div>
              <button className="preview-test-btn" onClick={triggerScramble}>
                <RefreshCw size={11} /> Decrypt Digits
              </button>
            </div>
            <p className="fx-desc">
              Flight computer telemetry numbers rapidly roll and decrypt through cryptographic characters whenever switching stages or models.
            </p>
          </div>

          {/* ── 10. Neon Liquid-Plasma Border Glow ── */}
          <div className={`vibe-card ${fxSettings.liquidBorders ? 'active' : ''}`}>
            <div className="vibe-card-header">
              <div className="vibe-card-title">
                <span className="fx-number">10</span>
                <div>
                  <h4>Neon Liquid-Plasma Borders</h4>
                  <span className="fx-tag">Tracing Energy Beams</span>
                </div>
              </div>
              <label className="vibe-switch">
                <input
                  type="checkbox"
                  checked={fxSettings.liquidBorders}
                  onChange={(e) => onUpdateSetting('liquidBorders', e.target.checked)}
                />
                <span className="vibe-slider" />
              </label>
            </div>

            <div className="vibe-card-preview-box border-beam-preview">
              <div className="border-beam-card">
                <div className="border-laser-runner" />
                <span className="inner-label">CYBERNETIC PANEL</span>
              </div>
            </div>
            <p className="fx-desc">
              Continuous laser beams of cyan and purple light that orbit around workspace tool panels, CAD inspectors, and action buttons.
            </p>
          </div>

        </div>

        {/* Footer Note */}
        <div className="vibe-fx-footer">
          <p>
            💡 <strong>Turbo Mode Live:</strong> Every toggle you switch here immediately updates the 3D Builder viewport and user interface in real-time.
          </p>
          <button className="vibe-apply-btn" onClick={onClose}>
            Done / Return to Builder
          </button>
        </div>

      </div>
    </div>
  );
}

