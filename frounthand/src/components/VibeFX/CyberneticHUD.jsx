import React from 'react';
import './CyberneticHUD.css';

export default function CyberneticHUD({ activeModel, mass, length, isEnabled = true }) {
  if (!isEnabled) return null;

  return (
    <div className="cyber-hud-layer" style={{ pointerEvents: 'none' }}>
      {/* Corner Bracket Reticles */}
      <div className="hud-corner top-left" />
      <div className="hud-corner top-right" />
      <div className="hud-corner bottom-left" />
      <div className="hud-corner bottom-right" />

      {/* Top Center Tactical Targeting Crosshair */}
      <div className="hud-center-reticle">
        <div className="reticle-circle-outer" />
        <div className="reticle-circle-inner" />
        <div className="reticle-axis x" />
        <div className="reticle-axis y" />
        <div className="reticle-tag">AEROSPACE CAD // {activeModel?.toUpperCase() || 'STAGE 1'}</div>
      </div>

      {/* Left Pitch Ladder Tape */}
      <div className="hud-pitch-tape">
        <span className="tape-tick">+30°</span>
        <span className="tape-tick">+20°</span>
        <span className="tape-tick">+10°</span>
        <span className="tape-tick horizon">─── 00° ───</span>
        <span className="tape-tick">-10°</span>
        <span className="tape-tick">-20°</span>
      </div>

      {/* Right Telemetry Tape */}
      <div className="hud-telemetry-tape">
        <div className="hud-stat-row">
          <span className="stat-label">MACH</span>
          <span className="stat-val">M 0.00</span>
        </div>
        <div className="hud-stat-row">
          <span className="stat-label">MAX-Q</span>
          <span className="stat-val">34.2 kPa</span>
        </div>
        <div className="hud-stat-row">
          <span className="stat-label">APOGEE</span>
          <span className="stat-val">{(length * 4.2).toFixed(0)} m</span>
        </div>
      </div>

      {/* Subtle CRT Scanline overlay */}
      <div className="hud-scanlines" />
    </div>
  );
}

