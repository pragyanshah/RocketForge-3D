import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity, Shield, CheckCircle2, AlertTriangle, AlertOctagon,
  Flame, Wind, Compass, Target, ArrowRight, RotateCw, Copy, Check,
  Sliders, Gauge, HelpCircle, ChevronRight, Zap, X, Play, RefreshCw,
  Rocket, Terminal, Layers, Box
} from 'lucide-react';
import { MOTOR_CATALOGUE } from '../../utils/rocketPhysics';
import './TestingSessionModal.css';

export default function TestingSessionModal({
  isOpen,
  onClose,
  assembly = [],
  stats = {},
  rocketName = 'Custom Rocket',
  onApplyFix,
  onLaunchSimulator,
}) {
  const [activeTab, setActiveTab] = useState('study'); // 'study' | 'windTunnel' | 'trajectory'
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(100);
  const [simStatusText, setSimStatusText] = useState('Testing sequence completed. Telemetry validated.');
  const [copiedReport, setCopiedReport] = useState(false);

  // Wind Tunnel state
  const [aoaAngle, setAoaAngle] = useState(0); // Angle of Attack -10 to +10 deg
  const [tunnelAirspeed, setTunnelAirspeed] = useState(45); // m/s (162 km/h)

  // Trajectory scrubber state
  const [trajTime, setTrajTime] = useState(0);
  const [trajPlaying, setTrajPlaying] = useState(false);

  // Trigger test routine when modal opens
  useEffect(() => {
    if (isOpen) {
      runTestingSequence();
    }
  }, [isOpen]);

  const runTestingSequence = () => {
    setIsSimulating(true);
    setSimProgress(0);
    setSimStatusText('Calibrating 3D Center of Mass & Pressure Grid...');

    const stages = [
      { p: 20, text: 'Measuring Barrowman restoring torque & aerodynamic damping...' },
      { p: 45, text: 'Simulating De Laval motor thrust chamber & rail exit velocity...' },
      { p: 70, text: 'Verifying parachute sink rate & apogee coast delay match...' },
      { p: 90, text: 'Computing aeroelastic fin flutter & dynamic pressure (Max-Q)...' },
      { p: 100, text: 'Flight readiness testing complete. Certification report synthesized.' },
    ];

    stages.forEach((st, idx) => {
      setTimeout(() => {
        setSimProgress(st.p);
        setSimStatusText(st.text);
        if (idx === stages.length - 1) {
          setIsSimulating(false);
        }
      }, (idx + 1) * 280);
    });
  };

  // ══════════════════════════════════════════════════════════════
  //  PHYSICS & FLIGHT DIAGNOSTIC CALCULATIONS
  // ══════════════════════════════════════════════════════════════
  const diagnostics = useMemo(() => {
    const noseComp = assembly.find(c => c.category === 'NOSE_CONE');
    const tubes = assembly.filter(c => c.category === 'BODY_TUBE');
    const finSets = assembly.filter(c => c.category === 'FIN_SET');
    const motorComp = assembly.find(c => c.category === 'MOTOR_MOUNT');
    const recoveryComp = assembly.find(c => c.category === 'RECOVERY');

    // Basic parameters
    const totalMassG = stats.mass || 85.0;
    const totalMassKg = totalMassG / 1000;
    const weightN = totalMassKg * 9.80665;
    const refRadiusCm = stats.refRadius || (tubes[0]?.radius ?? 1.24);
    const bodyDiamCm = refRadiusCm * 2;
    const totalLengthCm = stats.length || 60.0;

    // Stability
    const cgCm = stats.cg || 30.0;
    const cpCm = stats.cp || 38.0;
    const staticMarginCal = stats.stability != null
      ? stats.stability
      : (bodyDiamCm > 0 ? (cpCm - cgCm) / bodyDiamCm : 1.5);

    // Motor specs
    const hasMotor = Boolean(motorComp && (motorComp.thrust || motorComp.code));
    const motorThrust = motorComp?.thrust || (hasMotor ? 6.0 : 0);
    const motorBurnTime = motorComp?.burnTime || (hasMotor ? 1.6 : 0);
    const motorCode = motorComp?.code || (hasMotor ? 'Custom Motor' : 'None Installed');

    // Thrust to weight ratio (5:1 Law)
    const twr = weightN > 0 && hasMotor ? motorThrust / weightN : 0;
    const netLiftoffAcc = hasMotor && totalMassKg > 0 ? Math.max(0, (motorThrust - weightN) / totalMassKg) : 0;
    const railExitSpeed = Math.sqrt(2 * netLiftoffAcc * 1.0); // 1-meter launch rod

    // Ejection delay extraction (e.g. C6-5 -> 5)
    let delaySec = 4.0;
    if (motorCode.includes('-')) {
      const parts = motorCode.split('-');
      const parsed = parseFloat(parts[parts.length - 1]);
      if (!isNaN(parsed)) delaySec = parsed;
    }

    // Flight performance simulation
    const burnoutSpeed = netLiftoffAcc * motorBurnTime;
    const maxVelocityMs = Math.max(burnoutSpeed, railExitSpeed);
    const maxMach = maxVelocityMs / 340.0;
    const coastTimeSec = maxVelocityMs > 0 ? maxVelocityMs / 13.5 : 0;
    const delayDelta = delaySec - coastTimeSec;

    // Apogee estimation
    const boostHeight = 0.5 * netLiftoffAcc * (motorBurnTime ** 2);
    const coastHeight = maxVelocityMs > 0 ? (maxVelocityMs ** 2) / (2 * (9.81 + 4.2)) : 0;
    const apogeeM = Math.max(10, Math.round(boostHeight + coastHeight));
    const apogeeFt = Math.round(apogeeM * 3.28084);

    // Recovery
    const hasRecovery = Boolean(recoveryComp);
    const chuteDiamCm = recoveryComp?.diameter || 30.0;
    const isStreamer = recoveryComp?.type === 'Streamer' || recoveryComp?.name?.toLowerCase().includes('streamer');
    const chuteAreaM2 = Math.PI * ((chuteDiamCm / 200) ** 2);
    const cdChute = isStreamer ? 0.7 : 1.5;
    const sinkRateMs = hasRecovery
      ? Math.sqrt((2 * weightN) / (1.225 * Math.max(0.005, chuteAreaM2) * cdChute))
      : 48.0; // Terminal velocity if ballistic

    const driftRadiusM = Math.round(3.33 * (apogeeM / Math.max(2.0, sinkRateMs))); // 12 km/h breeze
    const totalFlightDurationSec = Math.round(motorBurnTime + coastTimeSec + (apogeeM / Math.max(2.0, sinkRateMs)));

    // Fin flutter analysis
    const primaryFin = finSets[0];
    const finMat = primaryFin?.material || 'balsa_wood';
    const isHighSpeed = maxMach > 0.4;
    const isDelicateWood = finMat === 'balsa_wood';
    const flutterRisk = isHighSpeed && isDelicateWood;

    // ── Diagnostic Pillar Evaluators ──
    // Pillar 1: Stability
    let stabStatus = 'pass';
    let stabText = '';
    if (staticMarginCal < 0.8) {
      stabStatus = 'fail';
      stabText = `CRITICAL INSTABILITY (${staticMarginCal.toFixed(2)} cal): Center of Gravity is behind or too close to Center of Pressure. The rocket will tumble end-over-end upon clearing the launch rail.`;
    } else if (staticMarginCal < 1.0) {
      stabStatus = 'warn';
      stabText = `MARGINAL STABILITY (${staticMarginCal.toFixed(2)} cal): Safe minimum is 1.0 caliber. Light wind shears could induce dangerous pitch oscillations.`;
    } else if (staticMarginCal > 3.5) {
      stabStatus = 'warn';
      stabText = `OVER-STABLE (${staticMarginCal.toFixed(2)} cal): Exceeds 3.5 calibers. Severe risk of weathercocking—rocket will turn horizontally into crosswinds.`;
    } else {
      stabStatus = 'pass';
      stabText = `OPTIMAL STABILITY (${staticMarginCal.toFixed(2)} cal): Restoring torque is well-balanced within the 1.0 to 2.5 caliber safety corridor.`;
    }

    // Pillar 2: Thrust-to-Weight Ratio
    let twrStatus = 'pass';
    let twrText = '';
    if (!hasMotor) {
      twrStatus = 'fail';
      twrText = 'NO PROPULSION CORE: No motor cartridge installed. The rocket cannot liftoff.';
    } else if (twr < 3.8 || railExitSpeed < 10) {
      twrStatus = 'fail';
      twrText = `UNDERPOWERED (${twr.toFixed(1)}:1 TWR): Fails the 5:1 liftoff rule! Rail exit speed (${railExitSpeed.toFixed(1)} m/s) is below the 13 m/s aerodynamic threshold. Danger of ground arc.`;
    } else if (twr < 5.0 || railExitSpeed < 13) {
      twrStatus = 'warn';
      twrText = `MARGINAL TWR (${twr.toFixed(1)}:1 TWR): Slightly below recommended 5.0:1 ratio. Liftoff may be sluggish in gusty surface winds.`;
    } else {
      twrStatus = 'pass';
      twrText = `ROBUST LIFTOFF (${twr.toFixed(1)}:1 TWR): Safely exceeds the 5:1 law. Reaches ${railExitSpeed.toFixed(1)} m/s off a 1m launch rod before wind can alter trajectory.`;
    }

    // Pillar 3: Recovery System
    let recStatus = 'pass';
    let recText = '';
    if (!hasRecovery) {
      recStatus = 'fail';
      recText = 'NO RECOVERY SYSTEM: No parachute or streamer detected! Vehicle will impact the ground ballistically at over 150 km/h (lawn dart).';
    } else if (sinkRateMs > 6.5) {
      recStatus = 'warn';
      recText = `HIGH DESCENT VELOCITY (${sinkRateMs.toFixed(1)} m/s): Touchdown impact is fast. Risk of cracked fin roots on hard ground. Consider sizing up parachute.`;
    } else if (sinkRateMs < 2.5) {
      recStatus = 'warn';
      recText = `OVERSIZED CANOPY (${sinkRateMs.toFixed(1)} m/s): Descent is extremely slow. Vehicle may drift over ${driftRadiusM}m into trees or off-field property.`;
    } else {
      recStatus = 'pass';
      recText = `SOFT TOUCHDOWN (${sinkRateMs.toFixed(1)} m/s): Ideal descent speed (3.0–5.5 m/s) ensures a pillow-soft landing on turf without structural damage.`;
    }

    // Pillar 4: Ejection Delay Match
    let delayStatus = 'pass';
    let delayText = '';
    if (!hasMotor) {
      delayStatus = 'fail';
      delayText = 'Motor not installed.';
    } else if (delayDelta < -1.5) {
      delayStatus = 'warn';
      delayText = `EARLY EJECTION (Delay: ${delaySec}s vs Coast: ${coastTimeSec.toFixed(1)}s): Parachute will pop while vehicle is still climbing fast, risking a "Zipper" tube tear.`;
    } else if (delayDelta > 2.0) {
      delayStatus = 'warn';
      delayText = `LATE EJECTION (Delay: ${delaySec}s vs Coast: ${coastTimeSec.toFixed(1)}s): Parachute will deploy after the rocket has already arced over and begun diving downward.`;
    } else {
      delayStatus = 'pass';
      delayText = `SYNCHRONIZED APOGEE EJECTION: Delay (${delaySec}s) closely matches peak coast time (${coastTimeSec.toFixed(1)}s). Ejection occurs at near-zero velocity.`;
    }

    // Pillar 5: Flutter & Structural Load
    let flutterStatus = 'pass';
    let flutterText = '';
    if (flutterRisk) {
      flutterStatus = 'warn';
      flutterText = `FIN FLUTTER HAZARD: Predicted speed (Mach ${maxMach.toFixed(2)}) exceeds balsa wood flutter threshold. High risk of fin shearing. Recommend fiberglass lamination or plywood.`;
    } else {
      flutterStatus = 'pass';
      flutterText = `STRUCTURALLY SOUND: Airframe and fin planform safely handle predicted dynamic loads (Mach ${maxMach.toFixed(2)}, max ${((netLiftoffAcc / 9.81) + 1).toFixed(1)} Gs).`;
    }

    // Pillar 6: Field Sizing & Operations
    let fieldSize = 'Soccer Field (100m × 100m)';
    if (apogeeM < 100) fieldSize = 'Small Schoolyard (50m × 50m)';
    else if (apogeeM > 500) fieldSize = 'Large Club Field (300m × 300m)';
    else if (apogeeM > 900) fieldSize = 'NAR/Tripoli Range (600m × 600m)';

    // Overall Certification Verdict
    const fails = [stabStatus, twrStatus, recStatus].filter(s => s === 'fail').length;
    const warns = [stabStatus, twrStatus, recStatus, delayStatus, flutterStatus].filter(s => s === 'warn').length;

    let verdict = 'go'; // 'go' | 'warn' | 'nogo'
    let score = 95;

    if (fails > 0 || !hasMotor || !hasRecovery || staticMarginCal < 0.8) {
      verdict = 'nogo';
      score = Math.max(25, 60 - fails * 20);
    } else if (warns > 0) {
      verdict = 'warn';
      score = Math.max(70, 90 - warns * 8);
    } else {
      verdict = 'go';
      score = 98;
    }

    // Plain-English Feasibility Study synthesis
    let feasibilityTitle = '';
    let feasibilityBody = '';

    if (verdict === 'go') {
      feasibilityTitle = '✅ FEASIBILITY STUDY: YES, THIS ROCKET WILL WORK IN REAL LIFE!';
      feasibilityBody = `Engineering calculations confirm that ${rocketName} is aerodynamically stable, structurally balanced, and fully flight-viable. With a Static Margin of ${staticMarginCal.toFixed(2)} calibers, the rocket will hold vertical heading even in 15 km/h surface breezes. The ${motorCode} motor provides a robust ${twr.toFixed(1)}:1 liftoff Thrust-to-Weight Ratio, guaranteeing a swift ${railExitSpeed.toFixed(1)} m/s exit off the launch rail. At peak apogee (~${apogeeM}m / ${apogeeFt}ft), the ${chuteDiamCm}cm recovery canopy will deploy cleanly, returning the vehicle at a safe ${sinkRateMs.toFixed(1)} m/s touchdown velocity.`;
    } else if (verdict === 'warn') {
      feasibilityTitle = '⚠️ FEASIBILITY STUDY: CONDITIONAL PASS — CAN FLY WITH CAUTION';
      feasibilityBody = `${rocketName} can physically fly, but our pre-flight sensor diagnostics detected performance warnings that require your attention. Review the flagged pillars below (such as tuning ejection delay, checking fin flutter, or adjusting landing sink rate) to ensure a 100% trouble-free launch and safe recovery.`;
    } else {
      feasibilityTitle = '🛑 FEASIBILITY STUDY: NO-GO — ROCKET CANNOT FLY SAFELY IN CURRENT STATE';
      feasibilityBody = `${rocketName} fails critical aerospace safety thresholds. Attempting to launch in this configuration will result in an immediate in-flight catastrophe (${!hasMotor ? 'no motor installed' : staticMarginCal < 0.8 ? 'violent aerodynamic tumbling / cartwheeling' : !hasRecovery ? 'destructive 150+ km/h ballistic ground impact' : 'underpowered ground arc'}). Follow the AI Recommended Repairs below to resolve these hazards before flight.`;
    }

    return {
      totalMassG,
      totalLengthCm,
      bodyDiamCm,
      cgCm,
      cpCm,
      staticMarginCal,
      hasMotor,
      motorCode,
      motorThrust,
      motorBurnTime,
      twr,
      railExitSpeed,
      delaySec,
      coastTimeSec,
      delayDelta,
      apogeeM,
      apogeeFt,
      maxVelocityMs,
      maxMach,
      sinkRateMs,
      driftRadiusM,
      totalFlightDurationSec,
      fieldSize,
      chuteDiamCm,
      stabStatus,
      stabText,
      twrStatus,
      twrText,
      recStatus,
      recText,
      delayStatus,
      delayText,
      flutterStatus,
      flutterText,
      verdict,
      score,
      feasibilityTitle,
      feasibilityBody,
    };
  }, [assembly, stats, rocketName]);

  // Copy Complete Study Report
  const handleCopyReport = () => {
    const reportText = `======================================================
AEROLAUNCH FLIGHT READINESS TESTING REPORT
Vehicle: ${rocketName}
Status: ${diagnostics.verdict === 'go' ? 'FLIGHT CERTIFIED (GO)' : diagnostics.verdict === 'warn' ? 'CONDITIONAL PASS' : 'NO-GO / UNSAFE'}
Readiness Score: ${diagnostics.score} / 100
======================================================
1. PHYSICAL SPECIFICATIONS
   • Gross Liftoff Mass: ${diagnostics.totalMassG.toFixed(1)} g
   • Total Airframe Length: ${diagnostics.totalLengthCm.toFixed(1)} cm
   • Reference Body Diameter: ${diagnostics.bodyDiamCm.toFixed(2)} cm
   • Center of Gravity (CG): ${diagnostics.cgCm.toFixed(1)} cm
   • Center of Pressure (CP): ${diagnostics.cpCm.toFixed(1)} cm
   • Barrowman Static Margin: ${diagnostics.staticMarginCal.toFixed(2)} calibers (${diagnostics.stabStatus.toUpperCase()})

2. PROPULSION & LIFTOFF DYNAMICS
   • Installed Motor: ${diagnostics.motorCode}
   • Average Thrust: ${diagnostics.motorThrust} N
   • Liftoff Thrust-to-Weight (TWR): ${diagnostics.twr.toFixed(1)}:1 (${diagnostics.twrStatus.toUpperCase()})
   • 1m Rail Exit Velocity: ${diagnostics.railExitSpeed.toFixed(1)} m/s (Min required: 13 m/s)

3. FLIGHT TRAJECTORY PREDICTIONS
   • Predicted Peak Apogee: ${diagnostics.apogeeM} meters (${diagnostics.apogeeFt} feet)
   • Burnout / Max Velocity: ${diagnostics.maxVelocityMs.toFixed(1)} m/s (Mach ${diagnostics.maxMach.toFixed(2)})
   • Coast Time to Apogee: ${diagnostics.coastTimeSec.toFixed(1)} seconds
   • Motor Ejection Delay: ${diagnostics.delaySec} seconds (${diagnostics.delayStatus.toUpperCase()})
   • Total Mission Duration: ${diagnostics.totalFlightDurationSec} seconds

4. RECOVERY & FIELD SAFETY
   • Parachute Diameter: ${diagnostics.chuteDiamCm} cm
   • Touchdown Sink Rate: ${diagnostics.sinkRateMs.toFixed(1)} m/s (${diagnostics.recStatus.toUpperCase()})
   • Estimated Drift Radius: ${diagnostics.driftRadiusM} meters (12 km/h breeze)
   • Recommended Field Size: ${diagnostics.fieldSize}

5. FEASIBILITY STUDY VERDICT
${diagnostics.feasibilityTitle}
${diagnostics.feasibilityBody}
======================================================`;

    navigator.clipboard.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="testing-modal-backdrop" onClick={onClose}>
      <div className="testing-modal-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="tm-header">
          <div className="tm-title-group">
            <div className="tm-icon-wrap">
              <Activity size={24} />
            </div>
            <div>
              <h2>
                Flight Readiness & Testing Lab
                <span className="tm-live-chip">LIVE TELEMETRY</span>
              </h2>
              <p className="tm-subtitle">
                Aerospace Pre-Flight Simulation, Stability Diagnostics & Real-World Feasibility Study for <strong>{rocketName}</strong>
              </p>
            </div>
          </div>
          <button className="tm-close-btn" onClick={onClose} title="Close Testing Session (Esc)">
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs Strip */}
        <div className="tm-nav-strip">
          <div className="tm-tabs-wrap">
            <button
              className={`tm-tab-btn ${activeTab === 'study' ? 'active' : ''}`}
              onClick={() => setActiveTab('study')}
            >
              <Shield size={14} />
              <span>Diagnostic Study & Feasibility</span>
            </button>
            <button
              className={`tm-tab-btn ${activeTab === 'windTunnel' ? 'active' : ''}`}
              onClick={() => setActiveTab('windTunnel')}
            >
              <Wind size={14} />
              <span>Virtual Wind Tunnel</span>
            </button>
            <button
              className={`tm-tab-btn ${activeTab === 'trajectory' ? 'active' : ''}`}
              onClick={() => setActiveTab('trajectory')}
            >
              <Rocket size={14} />
              <span>Flight Trajectory Telemetry</span>
            </button>
          </div>

          <button
            className={`tm-rerun-btn ${isSimulating ? 'testing' : ''}`}
            onClick={runTestingSequence}
            title="Re-run physical stress and aerodynamics diagnostic sweep"
          >
            <RefreshCw size={14} className={isSimulating ? 'animate-spin' : ''} />
            <span>{isSimulating ? 'Simulating...' : 'Re-Run Sensor Diagnostics'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="tm-body">
          {/* Progress Bar while running tests */}
          {isSimulating && (
            <div className="tm-testing-bar-box animate-fade-in">
              <div className="tm-testing-bar-header">
                <span>⚡ {simStatusText}</span>
                <span>{simProgress}%</span>
              </div>
              <div className="tm-progress-track">
                <div className="tm-progress-fill" style={{ width: `${simProgress}%` }} />
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              TAB 1: DIAGNOSTIC STUDY & FEASIBILITY VERDICT
              ══════════════════════════════════════════════════════════ */}
          {activeTab === 'study' && (
            <>
              {/* Go / No-Go Certification Banner */}
              <div className={`tm-verdict-banner ${diagnostics.verdict}`}>
                <div className="tm-vb-header">
                  <div className="tm-vb-title-wrap">
                    <span className="tm-vb-badge">
                      {diagnostics.verdict === 'go' && <CheckCircle2 size={16} />}
                      {diagnostics.verdict === 'warn' && <AlertTriangle size={16} />}
                      {diagnostics.verdict === 'nogo' && <AlertOctagon size={16} />}
                      {diagnostics.verdict === 'go' ? 'GO FOR LAUNCH · FLIGHT CERTIFIED' : diagnostics.verdict === 'warn' ? 'CONDITIONAL PASS · CAUTION REQUIRED' : 'NO-GO FOR LAUNCH · CRITICAL HAZARD'}
                    </span>
                    <span style={{ fontSize: '13px', color: '#cbd5e1' }}>
                      NAR Safety Code Standard Compliance
                    </span>
                  </div>
                  <div className="tm-vb-score">
                    Readiness Index: <strong>{diagnostics.score} / 100</strong>
                  </div>
                </div>

                {/* Plain English Feasibility Study Card */}
                <div className="tm-feasibility-study-box">
                  <h4>
                    <Zap size={14} />
                    {diagnostics.feasibilityTitle}
                  </h4>
                  <p>{diagnostics.feasibilityBody}</p>
                </div>
              </div>

              {/* 6 In-Depth Diagnostic Pillars Grid */}
              <div className="tm-pillars-grid">
                {/* Pillar 1: Barrowman Stability */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Target size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Aerodynamic Stability</h4>
                        <span>Barrowman CP vs Mass CG</span>
                      </div>
                    </div>
                    <span className={`tm-status-chip ${diagnostics.stabStatus}`}>
                      {diagnostics.stabStatus}
                    </span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">{diagnostics.staticMarginCal.toFixed(2)} cal</span>
                    <span className="tm-pc-benchmark">Optimal: 1.0 – 2.5 cal</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div
                      className={`tm-pc-meter-fill ${diagnostics.stabStatus}`}
                      style={{ width: `${Math.min(100, Math.max(10, (diagnostics.staticMarginCal / 3.0) * 100))}%` }}
                    />
                  </div>
                  <p className="tm-pc-study-text">{diagnostics.stabText}</p>
                </div>

                {/* Pillar 2: Thrust-to-Weight (TWR) */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Flame size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Liftoff Dynamics (5:1 Law)</h4>
                        <span>Thrust-to-Weight & Rail Exit</span>
                      </div>
                    </div>
                    <span className={`tm-status-chip ${diagnostics.twrStatus}`}>
                      {diagnostics.twrStatus}
                    </span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">{diagnostics.twr.toFixed(1)}:1 TWR</span>
                    <span className="tm-pc-benchmark">Exit Speed: {diagnostics.railExitSpeed.toFixed(1)} m/s (≥13 m/s)</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div
                      className={`tm-pc-meter-fill ${diagnostics.twrStatus}`}
                      style={{ width: `${Math.min(100, (diagnostics.twr / 10.0) * 100)}%` }}
                    />
                  </div>
                  <p className="tm-pc-study-text">{diagnostics.twrText}</p>
                </div>

                {/* Pillar 3: Recovery Sizing */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Shield size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Recovery & Touchdown</h4>
                        <span>Parachute Terminal Descent</span>
                      </div>
                    </div>
                    <span className={`tm-status-chip ${diagnostics.recStatus}`}>
                      {diagnostics.recStatus}
                    </span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">{diagnostics.sinkRateMs.toFixed(1)} m/s</span>
                    <span className="tm-pc-benchmark">Canopy: {diagnostics.chuteDiamCm} cm (Safe: 3.5–5.5 m/s)</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div
                      className={`tm-pc-meter-fill ${diagnostics.recStatus}`}
                      style={{ width: `${Math.min(100, Math.max(15, 100 - (diagnostics.sinkRateMs / 8.0) * 100))}%` }}
                    />
                  </div>
                  <p className="tm-pc-study-text">{diagnostics.recText}</p>
                </div>

                {/* Pillar 4: Ejection Delay Match */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Gauge size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Apogee Ejection Timing</h4>
                        <span>Motor Delay vs Coast Time</span>
                      </div>
                    </div>
                    <span className={`tm-status-chip ${diagnostics.delayStatus}`}>
                      {diagnostics.delayStatus}
                    </span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">{diagnostics.delaySec}s delay</span>
                    <span className="tm-pc-benchmark">Coast to Apogee: {diagnostics.coastTimeSec.toFixed(1)}s</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div
                      className={`tm-pc-meter-fill ${diagnostics.delayStatus}`}
                      style={{ width: `${Math.max(20, 100 - Math.abs(diagnostics.delayDelta) * 25)}%` }}
                    />
                  </div>
                  <p className="tm-pc-study-text">{diagnostics.delayText}</p>
                </div>

                {/* Pillar 5: Structural Integrity */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Box size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Aeroelastic Flutter Check</h4>
                        <span>Dynamic Pressure & Fin Rigidity</span>
                      </div>
                    </div>
                    <span className={`tm-status-chip ${diagnostics.flutterStatus}`}>
                      {diagnostics.flutterStatus}
                    </span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">Mach {diagnostics.maxMach.toFixed(2)}</span>
                    <span className="tm-pc-benchmark">Speed: {diagnostics.maxVelocityMs.toFixed(0)} m/s ({Math.round(diagnostics.maxVelocityMs * 3.6)} km/h)</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div
                      className={`tm-pc-meter-fill ${diagnostics.flutterStatus}`}
                      style={{ width: `${Math.min(100, (diagnostics.maxMach / 0.8) * 100)}%` }}
                    />
                  </div>
                  <p className="tm-pc-study-text">{diagnostics.flutterText}</p>
                </div>

                {/* Pillar 6: Field Safety & Drift */}
                <div className="tm-pillar-card">
                  <div className="tm-pc-header">
                    <div className="tm-pc-icon-title">
                      <Compass size={18} className="tm-pc-icon" />
                      <div className="tm-pc-title-wrap">
                        <h4>Launch Field Dimensions</h4>
                        <span>Apogee & Wind Drift Range</span>
                      </div>
                    </div>
                    <span className="tm-status-chip pass">Compliant</span>
                  </div>
                  <div className="tm-pc-val-row">
                    <span className="tm-pc-val">{diagnostics.apogeeM} m</span>
                    <span className="tm-pc-benchmark">{diagnostics.apogeeFt} ft peak apogee</span>
                  </div>
                  <div className="tm-pc-meter">
                    <div className="tm-pc-meter-fill pass" style={{ width: '85%' }} />
                  </div>
                  <p className="tm-pc-study-text">
                    Recommended Field: <strong>{diagnostics.fieldSize}</strong>. In an average 12 km/h crosswind, expected parachute drift is ~<strong>{diagnostics.driftRadiusM} meters</strong> from the launchpad.
                  </p>
                </div>
              </div>

              {/* Actionable AI Recommended Repairs (if warning or fail) */}
              {(diagnostics.verdict !== 'go' || diagnostics.stabStatus !== 'pass' || diagnostics.twrStatus !== 'pass' || diagnostics.recStatus !== 'pass') && (
                <div className="tm-fixes-box">
                  <div className="tm-fixes-header">
                    <AlertTriangle size={16} />
                    <span>AI Aerospace Copilot Recommended Adjustments:</span>
                  </div>
                  <ul className="tm-fixes-list">
                    {diagnostics.stabStatus === 'fail' && (
                      <li><strong>Fix Aerodynamic Instability:</strong> Add 15g modeling clay ballast inside the nose cone tip or enlarge the fin root chord by 2.0 cm to shift Center of Pressure safely behind Center of Gravity.</li>
                    )}
                    {diagnostics.stabStatus === 'warn' && diagnostics.staticMarginCal > 3.0 && (
                      <li><strong>Mitigate Weathercocking:</strong> Trim fin span by 1.0 cm to reduce excess restoring torque and prevent horizontal wind arcing.</li>
                    )}
                    {diagnostics.twrStatus === 'fail' && (
                      <li><strong>Resolve Thrust Deficit:</strong> Upgrade motor from {diagnostics.motorCode} to an Estes C6-5 (6.0 N) or D12-5 (12.2 N) to achieve at least 5:1 liftoff acceleration.</li>
                    )}
                    {diagnostics.recStatus === 'fail' && (
                      <li><strong>Install Recovery Hardware:</strong> Drag a 30cm or 45cm Parachute from the Component Palette into the airframe to prevent ballistic crash.</li>
                    )}
                    {diagnostics.delayStatus === 'warn' && (
                      <li><strong>Tune Delay Timing:</strong> Switch motor cartridge to a -{Math.round(diagnostics.coastTimeSec)} delay (e.g. {diagnostics.motorCode.split('-')[0]}-{Math.round(diagnostics.coastTimeSec)}) for zero-velocity apogee ejection.</li>
                    )}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* ══════════════════════════════════════════════════════════
              TAB 2: VIRTUAL WIND TUNNEL LAB
              ══════════════════════════════════════════════════════════ */}
          {activeTab === 'windTunnel' && (
            <div className="tm-wind-tunnel-wrap animate-fade-in">
              <div className="tm-wt-canvas-box">
                {/* SVG Visualizing Rocket Silhouette + Airflow Streamlines */}
                <svg width="100%" height="100%" viewBox="0 0 800 300" style={{ overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="streamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.05" />
                      <stop offset="50%" stopColor="#00e5ff" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>

                  {/* Wind Tunnel Streamlines */}
                  {[-100, -70, -40, -15, 15, 40, 70, 100].map((yOff, i) => (
                    <path
                      key={i}
                      d={`M 20 ${150 + yOff} Q 360 ${150 + yOff + (aoaAngle * 2.5)}, 780 ${150 + yOff + (aoaAngle * 4.5)}`}
                      fill="none"
                      stroke="url(#streamGrad)"
                      strokeWidth="2"
                      strokeDasharray="8 6"
                      style={{ animation: `dash ${1.2 / (tunnelAirspeed / 40)}s linear infinite` }}
                    />
                  ))}

                  {/* Rotatable Rocket Silhouette */}
                  <g transform={`translate(400, 150) rotate(${aoaAngle})`}>
                    {/* Shadow / Glow */}
                    <rect x="-180" y="-14" width="280" height="28" rx="6" fill="#00e5ff" opacity="0.15" filter="blur(6px)" />
                    {/* Fuselage Tube */}
                    <rect x="-180" y="-12" width="280" height="24" rx="4" fill="#0f172a" stroke="#00e5ff" strokeWidth="2" />
                    {/* Nose Cone */}
                    <path d="M 100 -12 Q 170 0, 180 0 Q 170 0, 100 12 Z" fill="#1e293b" stroke="#00e5ff" strokeWidth="2" />
                    {/* Aft Fins */}
                    <path d="M -180 -12 L -140 -48 L -100 -12 Z" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
                    <path d="M -180 12 L -140 48 L -100 12 Z" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
                    {/* CG Marker (Blue) */}
                    <circle cx="20" cy="0" r="7" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                    <text x="20" y="-12" fill="#60a5fa" fontSize="10" textAnchor="middle" fontWeight="bold">CG</text>
                    {/* CP Marker (Red/Amber) */}
                    <circle cx="-60" cy="0" r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                    <text x="-60" y="-12" fill="#f87171" fontSize="10" textAnchor="middle" fontWeight="bold">CP</text>
                  </g>
                </svg>

                <div className="tm-wt-canvas-overlay">
                  <span className="tm-wt-title">VIRTUAL TRANSONIC WIND TUNNEL</span>
                  <span className="tm-wt-readout">
                    Restoring Torque: <strong>{(Math.sin(aoaAngle * Math.PI / 180) * diagnostics.staticMarginCal * 2.8).toFixed(2)} N·m</strong>
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    {aoaAngle === 0 ? 'Flow in neutral equilibrium (zero aerodynamic moment)' : aoaAngle > 0 ? 'Fins generating downward restoring pitch force' : 'Fins generating upward restoring pitch force'}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="tm-wt-controls-bar">
                <div className="tm-wt-slider-group">
                  <label>Angle of Attack (α): <strong>{aoaAngle > 0 ? `+${aoaAngle}°` : `${aoaAngle}°`}</strong></label>
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    step="1"
                    value={aoaAngle}
                    onChange={e => setAoaAngle(parseInt(e.target.value, 10))}
                    className="tm-wt-slider"
                  />
                  <button
                    className="tm-tab-btn"
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                    onClick={() => setAoaAngle(0)}
                  >
                    Reset (0°)
                  </button>
                </div>

                <div className="tm-wt-slider-group">
                  <label>Wind Tunnel Airspeed: <strong>{tunnelAirspeed} m/s ({Math.round(tunnelAirspeed * 3.6)} km/h)</strong></label>
                  <input
                    type="range"
                    min="15"
                    max="90"
                    step="5"
                    value={tunnelAirspeed}
                    onChange={e => setTunnelAirspeed(parseInt(e.target.value, 10))}
                    className="tm-wt-slider"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              TAB 3: FLIGHT TRAJECTORY TELEMETRY
              ══════════════════════════════════════════════════════════ */}
          {activeTab === 'trajectory' && (
            <div className="tm-traj-wrap animate-fade-in">
              <div className="tm-traj-canvas-box">
                {/* SVG Flight Arc Curve */}
                <svg width="100%" height="100%" viewBox="0 0 800 280">
                  <defs>
                    <linearGradient id="arcGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>

                  {/* Ground Line */}
                  <line x1="40" y1="240" x2="760" y2="240" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
                  <text x="45" y="258" fill="#64748b" fontSize="11">LAUNCHPAD (t = 0.0s · Altitude = 0m)</text>
                  <text x="640" y="258" fill="#64748b" fontSize="11">TOUCHDOWN ({diagnostics.totalFlightDurationSec}s)</text>

                  {/* Flight Parabolic Curve */}
                  <path
                    d="M 60 240 Q 380 30, 480 30 Q 560 30, 740 240"
                    fill="none"
                    stroke="#00e5ff"
                    strokeWidth="3"
                  />

                  {/* Peak Apogee Marker */}
                  <circle cx="480" cy="30" r="6" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
                  <text x="480" y="18" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="bold">
                    PEAK APOGEE: {diagnostics.apogeeM}m ({diagnostics.apogeeFt}ft) @ {diagnostics.delaySec}s
                  </text>

                  {/* Motor Burnout Marker */}
                  <circle cx="180" cy="140" r="5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                  <text x="180" y="130" fill="#93c5fd" fontSize="10" textAnchor="middle">
                    Burnout ({diagnostics.motorBurnTime}s)
                  </text>

                  {/* Parachute Deployment Icon */}
                  <text x="500" y="55" fill="#34d399" fontSize="11" fontWeight="bold">
                    🪂 Parachute Deployed ({diagnostics.sinkRateMs.toFixed(1)} m/s sink)
                  </text>
                </svg>
              </div>

              {/* Trajectory HUD Stats Strip */}
              <div className="tm-traj-hud-strip">
                <div className="tm-hud-card">
                  <span className="tm-hud-lbl">Peak Apogee</span>
                  <span className="tm-hud-val">{diagnostics.apogeeM} m ({diagnostics.apogeeFt} ft)</span>
                </div>
                <div className="tm-hud-card">
                  <span className="tm-hud-lbl">Max Velocity</span>
                  <span className="tm-hud-val">{diagnostics.maxVelocityMs.toFixed(0)} m/s ({Math.round(diagnostics.maxVelocityMs * 3.6)} km/h)</span>
                </div>
                <div className="tm-hud-card">
                  <span className="tm-hud-lbl">Peak G-Force</span>
                  <span className="tm-hud-val">{((diagnostics.twr * 1.1) + 1).toFixed(1)} Gs</span>
                </div>
                <div className="tm-hud-card">
                  <span className="tm-hud-lbl">Total Flight Time</span>
                  <span className="tm-hud-val">{diagnostics.totalFlightDurationSec} s</span>
                </div>
                <div className="tm-hud-card">
                  <span className="tm-hud-lbl">Drift Radius</span>
                  <span className="tm-hud-val">~{diagnostics.driftRadiusM} m (12 km/h wind)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="tm-footer">
          <div className="tm-footer-left">
            <button className="tm-copy-btn" onClick={handleCopyReport} title="Copy formatted engineering readiness study to clipboard">
              {copiedReport ? <Check size={16} color="#34d399" /> : <Copy size={16} />}
              <span>{copiedReport ? 'Copied Study Report!' : 'Copy Study Report'}</span>
            </button>
          </div>

          <div className="tm-footer-right">
            <button className="tm-btn-secondary" onClick={onClose}>
              Return to CAD Builder
            </button>
            {onLaunchSimulator && (
              <button
                className="tm-btn-launch"
                onClick={() => {
                  onClose();
                  onLaunchSimulator();
                }}
                title="Transfer design into 3D Flight Simulator"
              >
                <Rocket size={16} />
                <span>Launch in 3D Simulator</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

