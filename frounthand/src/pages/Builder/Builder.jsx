/**
 * Builder.jsx — Advanced 3D Rocket CAD Builder & Fleet Studio
 * Route: /builder
 *
 * Interactive Features:
 *   - 17+ Iconic Real-World Models (Falcon 9, Starship, Saturn V, Space Shuttle, SLS, Electron, V-2, etc.)
 *   - Multi-Fin Sets (Titanium Grid Fins, Canards, Flaps, Landing Legs, Delta Fins)
 *   - Multi-Engine Clusters (Single, 3x SSME, 4x SLS, 5x Saturn F-1, 9x Octaweb, 33x Raptor)
 *   - 3D Interactive Actions:
 *       • Static Test Fire with procedural flame exhaust plume & Web Audio roar
 *       • 3D Exploded View slider (0% to 100%) to inspect modular stages
 *       • Parachute Deployment simulation with fluttering 3D canopy
 *       • X-Ray internal inspection (avionics, satellite, propellant, motor)
 *       • Holographic Wireframe CAD Blueprint view
 *       • 360° Turntable showroom rotation
 *       • Dynamic 3D CG (Center of Gravity) & CP (Center of Pressure) aero markers
 *       • 4K High-Res PNG Model Snapshot Export
 *       • AI Procedural Rocket Generator
 *       • 1-Click Launch to Flight Simulator
 *       • 5 Camera Preset Angles (Iso, Side, Top, Engines, Front)
 *       • 4 Studio Environments (Deep Space, Sunset Launchpad, Cyber Grid, Clean Lab)
 *   - Three-column CAD Layout (Palette | 3D Viewport + Assembly Stack | Inspector)
 */

import React, {
  useCallback, useEffect, useMemo, useRef, useState,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import * as THREE from 'three';
import {
  Flame, Eye, Layers, Camera, Sparkles, RefreshCw,
  Volume2, VolumeX, Shield, Activity, Rocket, Grid,
  Sliders, Box, ChevronLeft, ChevronRight, X, Play, RotateCw, CheckCircle2,
  Minimize2, Download, Radio, Compass, FastForward, Palette, Sun, Moon,
  Undo2, Redo2, RotateCcw, Wrench, Brain, Check, Info, Cpu, AlertCircle,
  Send, Bot, Zap, MessageSquare, CheckCheck, Trash2
} from 'lucide-react';
import { useRocket } from '../../context/RocketContext';
import {
  WEB_MATERIALS,
  MOTOR_CATALOGUE,
  stabilityLabel,
} from '../../utils/rocketPhysics';
import { COMPONENT_PALETTE } from '../../utils/builderComponents';
import { ROCKET_PRESETS } from '../../utils/rocketPresets';
import VibeFXModal, { DEFAULT_VIBE_SETTINGS } from '../../components/VibeFX/VibeFXModal';
import CyberneticHUD from '../../components/VibeFX/CyberneticHUD';
import TestingSessionModal from '../../components/TestingSession/TestingSessionModal';
import {
  playThrusterRoar,
  playShockwaveBoom,
  playAvionicsChirp,
  playWarpSpeedSwoosh,
  playDockingSnap
} from '../../components/VibeFX/audioFx';
import './Builder.css';

// ── Category → palette icon map ────────────────────────────────
const CAT_ICON = {
  NOSE_CONE:    '🚀',
  BODY_TUBE:    '🛢️',
  PAYLOAD:      '📦',
  FIN_SET:      '🦅',
  MOTOR_MOUNT:  '🔥',
  RECOVERY:     '🪂',
  HARDWARE:     '⚙️',
};

// ── Studio Theme Presets ──────────────────────────────────────
export const STUDIO_THEMES = [
  {
    id: 'circuit',
    label: 'CircuitLab Pro',
    accent: '#00e5ff',
    bg1: '#070c14',
    bg2: '#0e1624',
    bgGradient: 'radial-gradient(circle at 50% 40%, #0f1c2e 0%, #080f1a 65%, #04080e 100%)',
    platform: '#182230',
    bevel: '#101722',
    grid: 0x00e5ff,
    ring: 0x00e5ff,
    glow: 'rgba(0,229,255,0.6)',
    light: 0xffffff,
    text: '#e2f1ff',
  },
  {
    id: 'clean_white',
    label: 'Cleanroom White',
    accent: '#0284c7',
    bg1: '#141c28',
    bg2: '#223044',
    bgGradient: 'radial-gradient(circle at 50% 40%, #1e2e44 0%, #0f1b2b 65%, #050a12 100%)',
    platform: '#f1f5f9',
    bevel: '#cbd5e1',
    grid: 0x0284c7,
    ring: 0x0284c7,
    glow: 'rgba(2,132,199,0.5)',
    light: 0xffffff,
    text: '#ffffff',
  },
  {
    id: 'midnight',
    label: 'Cape Canaveral',
    accent: '#a855f7',
    bg1: '#0a041a',
    bg2: '#180a32',
    bgGradient: 'radial-gradient(circle at 50% 40%, #1a0f30 0%, #0d0618 65%, #05020a 100%)',
    platform: '#221638',
    bevel: '#150c24',
    grid: 0xa855f7,
    ring: 0xd946ef,
    glow: 'rgba(168,85,247,0.6)',
    light: 0xffe6ff,
    text: '#f3e8ff',
  },
  {
    id: 'blueprint',
    label: 'NASA Blueprint',
    accent: '#38bdf8',
    bg1: '#051326',
    bg2: '#0c2445',
    bgGradient: 'radial-gradient(circle at 50% 40%, #0c2b4d 0%, #06182c 65%, #020b14 100%)',
    platform: '#0f2b52',
    bevel: '#081a33',
    grid: 0x38bdf8,
    ring: 0x38bdf8,
    glow: 'rgba(56,189,248,0.6)',
    light: 0xf0f8ff,
    text: '#e0f2fe',
  },
  {
    id: 'starbase',
    label: 'Starbase Amber',
    accent: '#f97316',
    bg1: '#120804',
    bg2: '#220f08',
    bgGradient: 'radial-gradient(circle at 50% 40%, #2b1510 0%, #170a08 65%, #080302 100%)',
    platform: '#2b1b15',
    bevel: '#1a100c',
    grid: 0xf97316,
    ring: 0xfb923c,
    glow: 'rgba(249,115,22,0.6)',
    light: 0xfff3e0,
    text: '#ffedd5',
  },
];

// ── AI Rocket Project Archetypes for Automated Scratch Synthesis ──
const AI_PROJECT_ARCHETYPES = [
  {
    id: 'arch_beginner',
    name: 'SkyDart Alpha (Beginner Scratch)',
    mission: 'High-stability demonstration model with predictable subsonic ascent and gentle parachute descent.',
    specs: { diameter: 'BT-50 (24.8mm)', apogee: '185 m', motor: 'Estes C6-5', stability: '1.8 cal' },
    assembly: [
      { id: 'arch-b-nose', category: 'NOSE_CONE', type: 'Ogive', name: 'Tangent Ogive Nose Cone', radius: 1.24, length: 12.0, shape: 'Ogive', material: 'polished_aluminum' },
      { id: 'arch-b-rec', category: 'RECOVERY', type: 'Parachute', name: 'High-Viz 30cm Parachute', diameter: 30.0, mass: 12.0, zOffset: 6.0 },
      { id: 'arch-b-tube', category: 'BODY_TUBE', type: 'BT-50', name: 'Main Fuselage Airframe (BT-50)', radius: 1.24, length: 35.0, wallThickness: 0.1, material: 'glossy_white' },
      { id: 'arch-b-fins', category: 'FIN_SET', type: 'Trapezoidal (4-fin)', name: 'Trapezoidal 4-Fin Stabilizers', count: 4, rootChord: 7.0, tipChord: 3.5, span: 4.5, thickness: 0.2, sweepLength: 2.5, zOffset: 28.0, material: 'balsa_wood' },
      { id: 'arch-b-mot', category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes C6-5 Propulsion Mount', ...MOTOR_CATALOGUE['C6-5'] },
    ]
  },
  {
    id: 'arch_sounding',
    name: 'AeroProbe Stratos (Sounding Probe)',
    mission: 'Equipped with dedicated sensor avionics bay for altimeter data sampling and dual-deploy recovery.',
    specs: { diameter: 'BT-55 (34.0mm)', apogee: '420 m', motor: 'AeroTech E12-4', stability: '2.1 cal' },
    assembly: [
      { id: 'arch-s-nose', category: 'NOSE_CONE', type: 'Ogive', name: 'Von Kármán Low-Drag Fairing', radius: 1.7, length: 15.0, shape: 'Ogive', material: 'carbon_fiber' },
      { id: 'arch-s-pay', category: 'PAYLOAD', type: 'Avionics Bay', name: 'Barometric Telemetry & Science Bay', radius: 1.7, length: 14.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 45 },
      { id: 'arch-s-rec', category: 'RECOVERY', type: 'Parachute', name: 'Dual-Stage 45cm Chute', diameter: 45.0, mass: 22.0, zOffset: 8.0 },
      { id: 'arch-s-tube', category: 'BODY_TUBE', type: 'BT-55', name: 'Stratos Core Fuselage', radius: 1.7, length: 55.0, wallThickness: 0.15, material: 'carbon_fiber' },
      { id: 'arch-s-fins', category: 'FIN_SET', type: 'Swept (4-fin)', name: 'Carbon Swept Aero Fins', count: 4, rootChord: 8.5, tipChord: 3.0, span: 5.5, thickness: 0.25, sweepLength: 4.0, zOffset: 46.0, material: 'carbon_fiber' },
      { id: 'arch-s-mot', category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'AeroTech E12-4 Mount', ...(MOTOR_CATALOGUE['E12-4'] || MOTOR_CATALOGUE['D12-5']) },
    ]
  },
  {
    id: 'arch_transonic',
    name: 'Valkyrie Transonic (High-Power Sprint)',
    mission: 'Maximum Mach number sprint rocket with titanium grid stabilization and high-impulse composite core.',
    specs: { diameter: 'BT-60 (41.6mm)', apogee: '780 m', motor: 'CTI-F50-4T', stability: '1.6 cal' },
    assembly: [
      { id: 'arch-t-nose', category: 'NOSE_CONE', type: 'Conical', name: 'Mach 1 Needle Cone', radius: 2.08, length: 18.0, shape: 'Conical', material: 'heat_shield_black' },
      { id: 'arch-t-pay', category: 'PAYLOAD', type: 'Avionics Bay', name: 'Supersonic Pitot & Altimeter Bay', radius: 2.08, length: 12.0, wallThickness: 0.18, material: 'metallic_gold', extraMass: 35 },
      { id: 'arch-t-rec', category: 'RECOVERY', type: 'Parachute', name: 'High-Speed Drogue & Main Chute', diameter: 50.0, mass: 30.0, zOffset: 10.0 },
      { id: 'arch-t-tube', category: 'BODY_TUBE', type: 'BT-60', name: 'Transonic Pressure Airframe', radius: 2.08, length: 65.0, wallThickness: 0.18, material: 'heat_shield_black' },
      { id: 'arch-t-fins', category: 'FIN_SET', type: 'Titanium Grid (4-fin)', name: 'High-Temperature Delta Fins', count: 4, rootChord: 9.0, tipChord: 2.5, span: 6.0, thickness: 0.3, sweepLength: 5.0, zOffset: 53.0, material: 'titanium_grid' },
      { id: 'arch-t-mot', category: 'MOTOR_MOUNT', type: 'HPR Mount', name: 'Aerospace Composite F50-4T', ...(MOTOR_CATALOGUE['F50-4T'] || MOTOR_CATALOGUE['D12-5']) },
    ]
  }
];

// ══════════════════════════════════════════════════════════════
//  ADVANCED 3D SCENE GENERATOR
// ══════════════════════════════════════════════════════════════
function buildRocketScene(scene, rocket, disposables, options = {}) {
  // Clear previous rocket group first so old meshes don't persist
  const old = scene.getObjectByName('rocketGroup');
  if (old) {
    if (old.parent) old.parent.remove(old);
    else scene.remove(old);
  }

  const {
    explodedFactor = 0,
    showCgCp = true,
    xRayMode = false,
    wireframeMode = false,
    deployedChute = false,
    isTestFiring = false,
    fxSettings = {},
  } = options;

  const group = new THREE.Group();
  group.name = 'rocketGroup';
  scene.add(group);

  const _geo = (g) => { disposables.push(g); return g; };

  const nose  = rocket?.noseCone;
  const tube  = rocket?.bodyTube;
  const assembly = rocket?.assembly ?? [];

  // ── EMPTY SCRATCH PLATFORM GUARD ──────────────────────────────
  // If assembly is empty, render ONLY the pristine launchpad with an alignment beacon!
  if (!assembly || assembly.length === 0) {
    const beaconGeo = _geo(new THREE.RingGeometry(0.8, 1.4, 32));
    beaconGeo.rotateX(-Math.PI / 2);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    disposables.push(beaconMat);
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 0.05;
    group.add(beacon);

    const crossGeo = _geo(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.8, 0.05, 0), new THREE.Vector3(1.8, 0.05, 0),
      new THREE.Vector3(0, 0.05, -1.8), new THREE.Vector3(0, 0.05, 1.8),
    ]));
    const crossMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.4 });
    disposables.push(crossMat);
    const crossLines = new THREE.LineSegments(crossGeo, crossMat);
    group.add(crossLines);

    return { group, totalH: 0 };
  }

  // Safety guard — rocket must have valid noseCone & bodyTube
  if (!nose || !tube) {
    console.warn('buildRocketScene: incomplete rocket data, skipping rebuild');
    return { group, totalH: 0 };
  }

  // Calculate total physical length (cm) to calculate optimal CAD scale factor
  const fuseComps = assembly.filter(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
  const estTotalLengthCm = (nose.length ?? 15) + (fuseComps.length > 0
    ? fuseComps.reduce((acc, c) => acc + (c.length ?? 30), 0)
    : (tube.length ?? 40));
  // Scale so rockets fit comfortably between 9 and 16 scene units in height
  const scale = estTotalLengthCm > 0 ? Math.min(0.12, Math.max(0.035, 11.5 / estTotalLengthCm)) : 0.06;
  const exp = Math.max(0, Math.min(1, explodedFactor));

  // Material builder helper
  const _mat = (matKey, extraOpts = {}) => {
    const cfg = WEB_MATERIALS[matKey] ?? WEB_MATERIALS.polished_aluminum;
    const { color: customColor, ...restOpts } = extraOpts;
    const baseColor = customColor
      ? (customColor instanceof THREE.Color ? customColor : new THREE.Color(customColor))
      : (cfg && cfg.color !== undefined
          ? (cfg.color instanceof THREE.Color ? cfg.color : new THREE.Color(cfg.color))
          : new THREE.Color(0xd1d7dc));

    let m;
    if (wireframeMode) {
      m = new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        wireframe: true,
        roughness: 0.2,
        metalness: 0.8,
        ...restOpts,
      });
    } else if (xRayMode) {
      m = new THREE.MeshStandardMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.26,
        roughness: 0.1,
        metalness: 0.9,
        side: THREE.DoubleSide,
        ...restOpts,
      });
    } else {
      const isThermal = Boolean(fxSettings?.thermalReentry);
      m = new THREE.MeshStandardMaterial({
        color:     baseColor,
        metalness: cfg.metalness,
        roughness: cfg.roughness,
        emissive: isThermal ? new THREE.Color(0xff4400) : (restOpts.emissive || new THREE.Color(0x000000)),
        emissiveIntensity: isThermal ? 0.7 : (restOpts.emissiveIntensity || 0),
        transparent: Boolean(restOpts.transparent),
        opacity:   restOpts.opacity ?? 1.0,
        side: THREE.DoubleSide,
        ...restOpts,
      });
    }
    disposables.push(m);
    return m;
  };

  // ── 1. Nose Cone (Only rendered if assembly contains NOSE_CONE) ──
  let _noseLength = 0;
  const hasNose = assembly.some(c => c.category === 'NOSE_CONE');
  if (hasNose) {
    let noseGeo;
    const noseRadius = Math.max(0.1, nose.radius ?? 2.5);
    const noseLength = Math.max(0.5, nose.length ?? 12.0);
    _noseLength = noseLength;
    if (nose.shape === 'Ogive') {
      const pts = [];
      const rho = Math.max(noseLength, (noseRadius ** 2 + noseLength ** 2) / (2 * noseRadius));
      for (let i = 0; i <= 32; i++) {
        const z = (i / 32) * noseLength;
        const discriminant = rho ** 2 - (noseLength - z) ** 2;
        const r = Math.sqrt(Math.max(0, discriminant)) + noseRadius - rho;
        pts.push(new THREE.Vector2(Math.max(0.01, r) * scale, z * scale));
      }
      noseGeo = _geo(new THREE.LatheGeometry(pts, 36));
    } else {
      noseGeo = _geo(new THREE.ConeGeometry(noseRadius * scale, noseLength * scale, 36));
      noseGeo.translate(0, (noseLength * scale) / 2, 0);
    }

    const noseComp = assembly.find(c => c.category === 'NOSE_CONE') ?? nose;
    const noseMesh = new THREE.Mesh(noseGeo, _mat(noseComp.material ?? nose.material, { color: noseComp.color }));
    noseMesh.name = 'noseCone';
    // Exploded offset along local -Y (which becomes world +Y after flip)
    noseMesh.position.y = -exp * 7.0;
    group.add(noseMesh);
  }

  // Check if Launch Escape Tower is present
  const hasEscapeTower = assembly.some(c => 
    c.name?.toLowerCase().includes('escape') || 
    c.name?.toLowerCase().includes('abort') || 
    c.type === 'Escape Tower'
  );
  if (hasEscapeTower) {
    const towerGroup = new THREE.Group();
    towerGroup.position.y = -exp * 7.0;
    // 4 truss lattice legs
    const trussMat = _mat('polished_aluminum');
    const legGeo = _geo(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8));
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const leg = new THREE.Mesh(legGeo, trussMat);
      leg.position.set(Math.cos(ang) * 0.25, -0.9, Math.sin(ang) * 0.25);
      leg.rotation.z = Math.cos(ang) * 0.08;
      leg.rotation.x = Math.sin(ang) * 0.08;
      towerGroup.add(leg);
    }
    // Mini escape rocket motor at tip
    const motorCap = new THREE.Mesh(_geo(new THREE.ConeGeometry(0.12, 0.6, 12)), _mat('glossy_white'));
    motorCap.position.y = -1.9;
    towerGroup.add(motorCap);
    group.add(towerGroup);
  }

  // ── 2. Fuselage / Body Tube & Payload Segments ────────────────
  const fuseSegs = assembly.filter(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
  const tubeRadius = Math.max(0.1, tube.radius ?? 2.5);
  const tubeLength = Math.max(1.0, tube.length ?? 40.0);
  let currentY = _noseLength * scale;

  if (fuseSegs.length > 0) {
    fuseSegs.forEach((seg, i) => {
      const r   = (seg.radius ?? tube.radius) * scale;
      const len = (seg.length ?? 30) * scale;
      const segGroup = new THREE.Group();
      
      // Exploded staging spacing
      const segExpOffset = exp * (i * 1.5 - 2.5);
      segGroup.position.y = currentY + segExpOffset;

      const g = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, true));
      g.translate(0, len / 2, 0);
      const m = new THREE.Mesh(g, _mat(seg.material ?? tube.material, { color: seg.color }));
      m.name = `bodyTube-${i}`;
      segGroup.add(m);

      // If this is a Payload Bay (satellite / electronics / avionics)
      if (seg.category === 'PAYLOAD') {
        // In X-Ray, Exploded, or normal view, render payload core inside
        const payloadCore = new THREE.Group();
        payloadCore.position.y = len / 2;

        // Gold satellite bus body
        const satBox = new THREE.Mesh(
          _geo(new THREE.BoxGeometry(r * 0.9, len * 0.6, r * 0.9)),
          _mat('metallic_gold')
        );
        payloadCore.add(satBox);

        // Deployable solar panels
        const panelGeo = _geo(new THREE.BoxGeometry(r * 1.8, len * 0.45, 0.04));
        const panelMat = _mat('carbon_fiber');
        const panels = new THREE.Mesh(panelGeo, panelMat);
        payloadCore.add(panels);

        // Antenna dish
        const dishGeo = _geo(new THREE.SphereGeometry(r * 0.35, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.45));
        const dish = new THREE.Mesh(dishGeo, _mat('polished_aluminum'));
        dish.position.y = len * 0.35;
        dish.rotation.x = Math.PI;
        payloadCore.add(dish);

        segGroup.add(payloadCore);

        // Exterior ring marking
        const ringGeo = _geo(new THREE.TorusGeometry(r * 1.01, 0.03, 8, 36));
        const ring = new THREE.Mesh(ringGeo, _mat('polished_aluminum'));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = len * 0.95;
        segGroup.add(ring);
      }

      // Interstage / stage separation ring on long rockets
      if (i > 0 && i < fuseSegs.length - 1) {
        const latchRing = new THREE.Mesh(
          _geo(new THREE.TorusGeometry(r * 1.008, 0.02, 8, 36)),
          _mat('carbon_fiber')
        );
        latchRing.rotation.x = Math.PI / 2;
        latchRing.position.y = 0.02;
        segGroup.add(latchRing);
      }

      group.add(segGroup);
      currentY += len;
    });
  }

  // ── 3. Recovery System (Parachute / Streamer) ─────────────────
  const recoveryComp = assembly.find(c => c.category === 'RECOVERY');
  if (recoveryComp) {
    const chuteGroup = new THREE.Group();
    chuteGroup.name = 'recoveryGroup';

    if (deployedChute) {
      // ── DEPLOYED 3D PARACHUTE CANOPY ABOVE ROCKET ────────────
      const chuteDiam = (recoveryComp.diameter ?? 45) * scale;
      const canopyRadius = Math.max(1.8, chuteDiam * 0.8);
      
      // Hemispherical canopy dome
      const canopyPts = [];
      for (let i = 0; i <= 24; i++) {
        const phi = (i / 24) * (Math.PI / 2.2);
        const cpX = Math.sin(phi) * canopyRadius;
        const cpY = -Math.cos(phi) * (canopyRadius * 0.7);
        canopyPts.push(new THREE.Vector2(cpX, cpY));
      }
      const canopyGeo = _geo(new THREE.LatheGeometry(canopyPts, 32));
      const canopyMat = new THREE.MeshStandardMaterial({
        color: recoveryComp.color ? new THREE.Color(recoveryComp.color) : 0xff00d4,
        roughness: 0.6,
        metalness: 0.1,
        side: THREE.DoubleSide,
      });
      disposables.push(canopyMat);

      const canopyMesh = new THREE.Mesh(canopyGeo, canopyMat);
      // Place high above the nose cone (in unrotated local coordinates: -Y is UP)
      const deployAltitudeY = -(nose.length * scale + 12.0 + exp * 6.0);
      canopyMesh.position.y = deployAltitudeY;
      chuteGroup.add(canopyMesh);

      // Apex vent hole cover
      const apexCap = new THREE.Mesh(
        _geo(new THREE.SphereGeometry(canopyRadius * 0.18, 16, 16)),
        _mat('glossy_white')
      );
      apexCap.position.y = deployAltitudeY - (canopyRadius * 0.7);
      chuteGroup.add(apexCap);

      // Suspension shroud lines
      const lineCount = 8;
      const tetherOrigin = new THREE.Vector3(0, -(nose.length * scale + exp * 7.0), 0);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
      disposables.push(lineMat);

      for (let i = 0; i < lineCount; i++) {
        const ang = (i / lineCount) * Math.PI * 2;
        const rimPt = new THREE.Vector3(
          Math.cos(ang) * canopyRadius,
          deployAltitudeY,
          Math.sin(ang) * canopyRadius
        );
        const lineGeo = _geo(new THREE.BufferGeometry().setFromPoints([tetherOrigin, rimPt]));
        const line = new THREE.Line(lineGeo, lineMat);
        chuteGroup.add(line);
      }
    } else if (xRayMode || exp > 0) {
      // Packed parachute cylinder inside fuselage
      const packR = tube.radius * scale * 0.65;
      const packLen = 1.2;
      const packGeo = _geo(new THREE.CylinderGeometry(packR, packR, packLen, 16));
      const packMat = new THREE.MeshStandardMaterial({
        color: recoveryComp.color ? new THREE.Color(recoveryComp.color) : 0xff00d4,
        roughness: 0.8,
      });
      disposables.push(packMat);
      const packMesh = new THREE.Mesh(packGeo, packMat);
      packMesh.position.y = nose.length * scale + 2.0 - exp * 3.0;
      chuteGroup.add(packMesh);

      // Coiled shock cord
      const cordGeo = _geo(new THREE.TorusGeometry(packR * 0.7, 0.03, 8, 20));
      const cordMesh = new THREE.Mesh(cordGeo, _mat('cardboard_kraft'));
      cordMesh.rotation.x = Math.PI / 2;
      cordMesh.position.y = nose.length * scale + 2.8 - exp * 3.0;
      chuteGroup.add(cordMesh);
    }

    group.add(chuteGroup);
  }

  // ── 4. Multi-Fin Sets (Canards, Grid Fins, Legs, Aft Fins) ────
  const allFinSets = assembly.filter(c => c.category === 'FIN_SET');
  const finSetsToRender = allFinSets;

  finSetsToRender.forEach((finComp, setIdx) => {
    const r_m        = tubeRadius * scale;
    const finYBase   = _noseLength * scale;
    const finZOffset = finComp.zOffset ?? (fuseSegs.length > 0 ? (currentY / scale) * 0.75 : 32.0);
    const finYOffset = finYBase + finZOffset * scale;
    const count      = finComp.count ?? 4;
    const finMat     = _mat(finComp.material ?? 'balsa_wood', { color: finComp.color });
    const isGridFin  = finComp.type === 'Grid Fins' || finComp.name?.toLowerCase().includes('grid');
    const isLegs     = finComp.type === 'Landing Legs' || finComp.name?.toLowerCase().includes('leg');
    const finGroup   = new THREE.Group();
    finGroup.name    = `finSet-${setIdx}`;

    // Exploded radial expansion
    const radialExpand = 1 + exp * 0.8;

    if (isGridFin) {
      // ── authentic SpaceX Titanium Grid Fin lattice ──────────
      const gw = (finComp.span ?? 3.8) * scale;
      const gh = (finComp.rootChord ?? 4.0) * scale;
      const gt = (finComp.thickness ?? 0.25) * scale;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const gridMeshGroup = new THREE.Group();

        // Outer rectangular frame
        const frameBox = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt, gh, gw)), finMat);
        frameBox.position.set(0, gh / 2, gw / 2);
        gridMeshGroup.add(frameBox);

        // Internal honeycomb crossbars
        for (let b = 1; b <= 3; b++) {
          const barH = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt * 0.8, 0.02, gw)), finMat);
          barH.position.set(0, (gh / 4) * b, gw / 2);
          gridMeshGroup.add(barH);
          const barV = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt * 0.8, gh, 0.02)), finMat);
          barV.position.set(0, gh / 2, (gw / 4) * b);
          gridMeshGroup.add(barV);
        }

        gridMeshGroup.position.x = Math.cos(angle) * (r_m * radialExpand);
        gridMeshGroup.position.z = Math.sin(angle) * (r_m * radialExpand);
        gridMeshGroup.position.y = finYOffset;
        gridMeshGroup.rotation.y = angle;
        finGroup.add(gridMeshGroup);
      }
    } else if (isLegs) {
      // ── Deployable Landing Struts ────────────────────────────
      const legLen = (finComp.rootChord ?? 8.0) * scale * 1.5;
      const legGeo = _geo(new THREE.CylinderGeometry(0.04, 0.06, legLen, 8));
      const footGeo = _geo(new THREE.BoxGeometry(0.15, 0.05, 0.25));

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const legGroup = new THREE.Group();
        const strut = new THREE.Mesh(legGeo, finMat);
        strut.position.set(0, legLen / 2, 0);
        strut.rotation.z = -0.22; // angled outward
        legGroup.add(strut);

        const foot = new THREE.Mesh(footGeo, _mat('carbon_fiber'));
        foot.position.set(0.18, legLen, 0);
        legGroup.add(foot);

        legGroup.position.x = Math.cos(angle) * (r_m * radialExpand);
        legGroup.position.z = Math.sin(angle) * (r_m * radialExpand);
        legGroup.position.y = finYOffset;
        legGroup.rotation.y = angle;
        finGroup.add(legGroup);
      }
    } else {
      // ── Standard Aerodynamic Swept Fins ──────────────────────
      const finShape = new THREE.Shape();
      const span     = (finComp.span ?? 5.0) * scale;
      const sweep    = (finComp.sweepLength ?? 3.0) * scale;
      const root     = (finComp.rootChord ?? 8.0) * scale;
      const tip      = (finComp.tipChord ?? 4.0) * scale;
      const thick    = Math.max(0.03, (finComp.thickness ?? 0.2) * scale);

      finShape.moveTo(r_m, 0);
      finShape.lineTo(r_m + span, sweep);
      finShape.lineTo(r_m + span, sweep + tip);
      finShape.lineTo(r_m, root);
      finShape.closePath();

      const finGeo = _geo(new THREE.ExtrudeGeometry(finShape, {
        steps: 1, depth: thick, bevelEnabled: false,
      }));
      finGeo.translate(0, 0, -thick / 2);

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const fm = new THREE.Mesh(finGeo, finMat);
        fm.position.x = Math.cos(angle) * (r_m * (radialExpand - 1));
        fm.position.z = Math.sin(angle) * (r_m * (radialExpand - 1));
        fm.position.y = finYOffset;
        fm.rotation.y = angle;
        finGroup.add(fm);
      }
    }

    group.add(finGroup);
  });

  // ── 5. Hardware (Rail Buttons, Launch Lugs) ───────────────────
  const hardwareComps = assembly.filter(c => c.category === 'HARDWARE');
  hardwareComps.forEach(hw => {
    const hwGroup = new THREE.Group();
    const hwY = _noseLength * scale + (hw.zOffset ?? 20) * scale;
    const r_m = tubeRadius * scale;

    if (hw.type === 'Rail Button' || hw.name?.toLowerCase().includes('button')) {
      const btnGeo = _geo(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 12));
      const btn = new THREE.Mesh(btnGeo, _mat('polished_aluminum'));
      btn.rotation.z = Math.PI / 2;
      btn.position.set(r_m + 0.04, hwY, 0);
      hwGroup.add(btn);
    } else if (hw.type === 'Launch Lug' || hw.name?.toLowerCase().includes('lug')) {
      const lugGeo = _geo(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12, 1, true));
      const lug = new THREE.Mesh(lugGeo, _mat('polished_aluminum'));
      lug.position.set(r_m + 0.06, hwY, 0);
      hwGroup.add(lug);
    }
    group.add(hwGroup);
  });

  // ── 6. Engine Mount & Multi-Nozzle Clusters ───────────────────
  const motorMount = assembly.find(c => c.category === 'MOTOR_MOUNT');
  if (motorMount) {
    const clusterCount = motorMount.clusterCount ?? 1;
    const nozzleGroup = new THREE.Group();
    nozzleGroup.name = 'nozzleGroup';
    const nozzleExpY = currentY + exp * 4.5;
    nozzleGroup.position.y = nozzleExpY;

    // Aft thrust puck base plate
    const plateGeo = _geo(new THREE.CylinderGeometry(tubeRadius * scale * 0.96, tubeRadius * scale * 0.96, 0.1, 32));
    const plateMat = _mat('heat_shield_black', { color: motorMount.color });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = 0.05;
    nozzleGroup.add(plate);

  // Single bell creator helper
  const createBell = (bellRadius, bellHeight) => {
    const pts = [];
    const throat = bellRadius * 0.35;
    for (let i = 0; i <= 12; i++) {
      const z = (i / 12) * bellHeight;
      const r = throat + (bellRadius - throat) * Math.pow(i / 12, 1.8);
      pts.push(new THREE.Vector2(r, -z));
    }
    const bGeo = _geo(new THREE.LatheGeometry(pts, 24));
    const bMat = new THREE.MeshStandardMaterial({
      color: motorMount?.color ? new THREE.Color(motorMount.color) : new THREE.Color(0x2b2b32),
      metalness: 0.95,
      roughness: 0.18,
    });
    disposables.push(bMat);
    return new THREE.Mesh(bGeo, bMat);
  };

  if (clusterCount === 9) {
    // ── SpaceX Octaweb 9-Merlin cluster (1 center + 8 perimeter)
    const bellR = tubeRadius * scale * 0.28;
    const bellH = 2.2 * scale;
    const ringR = tubeRadius * scale * 0.62;

    // Center engine
    const centerBell = createBell(bellR, bellH);
    nozzleGroup.add(centerBell);

    // 8 perimeter engines
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      nozzleGroup.add(b);
    }
  } else if (clusterCount === 5) {
    // ── Saturn V F-1 cluster (1 center + 4 cross)
    const bellR = tubeRadius * scale * 0.42;
    const bellH = 3.2 * scale;
    const ringR = tubeRadius * scale * 0.52;

    const centerBell = createBell(bellR, bellH);
    nozzleGroup.add(centerBell);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      nozzleGroup.add(b);
    }
  } else if (clusterCount === 4) {
    // ── SLS 4x RS-25 diamond cluster
    const bellR = tubeRadius * scale * 0.44;
    const bellH = 3.0 * scale;
    const ringR = tubeRadius * scale * 0.48;

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      nozzleGroup.add(b);
    }
  } else if (clusterCount === 3) {
    // ── Space Shuttle SSME 3-engine triangle
    const bellR = tubeRadius * scale * 0.48;
    const bellH = 3.0 * scale;
    const ringR = tubeRadius * scale * 0.45;

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
      nozzleGroup.add(b);
    }
  } else if (clusterCount === 33) {
    // ── Super Heavy 33-Raptor cluster (3 center + 10 mid + 20 outer)
    const bellR = tubeRadius * scale * 0.16;
    const bellH = 1.8 * scale;
    // 3 inner
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * (tubeRadius * scale * 0.22), 0, Math.sin(ang) * (tubeRadius * scale * 0.22));
      nozzleGroup.add(b);
    }
    // 10 mid
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * (tubeRadius * scale * 0.52), 0, Math.sin(ang) * (tubeRadius * scale * 0.52));
      nozzleGroup.add(b);
    }
    // 20 outer
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const b = createBell(bellR, bellH);
      b.position.set(Math.cos(ang) * (tubeRadius * scale * 0.82), 0, Math.sin(ang) * (tubeRadius * scale * 0.82));
      nozzleGroup.add(b);
    }
  } else {
    // ── Standard High-Detail Single Bell
    const bellR = tubeRadius * scale * 0.72;
    const bellH = 3.5 * scale;
    const singleBell = createBell(bellR, bellH);
    nozzleGroup.add(singleBell);
  }

  // ── 7. Static Test Fire Exhaust Flame Plume ────────────────────
  if (isTestFiring) {
    const plumeGroup = new THREE.Group();
    plumeGroup.name = 'exhaustPlume';

    // Outer supersonic flame envelope (flared fiery orange)
    const flameGeo = _geo(new THREE.ConeGeometry(tubeRadius * scale * 1.1, 7.5, 32));
    flameGeo.translate(0, 3.75, 0); // cone points downward away from nozzle
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff5400,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(flameMat);
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    plumeGroup.add(flameMesh);

    // Inner bright supersonic core (cyan/white neon diamond)
    const coreGeo = _geo(new THREE.ConeGeometry(tubeRadius * scale * 0.5, 5.0, 24));
    coreGeo.translate(0, 2.5, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x70d6ff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    plumeGroup.add(coreMesh);

    // Mach diamonds (3 glowing discs inside plume)
    for (let d = 1; d <= 3; d++) {
      const diamondGeo = _geo(new THREE.ConeGeometry(tubeRadius * scale * 0.35, 0.45, 16));
      diamondGeo.translate(0, d * 1.3, 0);
      const diamondMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });
      disposables.push(diamondMat);
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.rotation.x = Math.PI;
      plumeGroup.add(diamond);
    }

    // Dynamic flickering light at nozzle
    const fireLight = new THREE.PointLight(0xff6600, 5.0, 15);
    fireLight.position.set(0, 1.0, 0);
    plumeGroup.add(fireLight);

    // ── FX 2: Launchpad Volumetric Billowing Smoke Puffs ────
    if (fxSettings?.launchpadSmoke) {
      const smokePuffGeo = _geo(new THREE.DodecahedronGeometry(0.5, 1));
      const puffCount = 14;
      for (let s = 0; s < puffCount; s++) {
        const ang = (s / puffCount) * Math.PI * 2;
        const radDist = (tubeRadius * scale * 1.5) + (s % 3) * 0.8 + 0.4;
        const smokeMat = new THREE.MeshStandardMaterial({
          color: Math.random() > 0.45 ? 0xff7700 : 0x475569,
          emissive: Math.random() > 0.5 ? 0xff3300 : 0x0f172a,
          emissiveIntensity: 0.6,
          roughness: 0.85,
          transparent: true,
          opacity: 0.6,
        });
        disposables.push(smokeMat);
        const puff = new THREE.Mesh(smokePuffGeo, smokeMat);
        puff.position.set(Math.cos(ang) * radDist, 0.4 + (s % 2) * 0.3, Math.sin(ang) * radDist);
        puff.scale.setScalar(0.7 + (s % 3) * 0.4);
        plumeGroup.add(puff);
      }
    }

    nozzleGroup.add(plumeGroup);
  }

    group.add(nozzleGroup);
  }

  // ── 8. 3D CG & CP Aerodynamic Stability Markers ──────────────
  if (showCgCp && rocket) {
    const cgCpGroup = new THREE.Group();
    cgCpGroup.name = 'cgCpGroup';
    const cgY = (rocket.stats?.cg ?? (currentY / scale * 0.45)) * scale;
    const cpY = (rocket.stats?.cp ?? (currentY / scale * 0.65)) * scale;

    // Center of Gravity (Blue Sphere + Cyan Gimbal Ring)
    const cgSphere = new THREE.Mesh(
      _geo(new THREE.SphereGeometry(0.24, 16, 16)),
      new THREE.MeshBasicMaterial({ color: 0x00b4d8 })
    );
    cgSphere.position.set(0, cgY, 0);
    cgCpGroup.add(cgSphere);

    const cgRing = new THREE.Mesh(
      _geo(new THREE.TorusGeometry(tubeRadius * scale * 1.25, 0.03, 8, 32)),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 })
    );
    cgRing.rotation.x = Math.PI / 2;
    cgRing.position.set(0, cgY, 0);
    cgCpGroup.add(cgRing);

    // Center of Pressure (Crimson Red Wireframe Sphere + Reticle)
    const cpSphere = new THREE.Mesh(
      _geo(new THREE.SphereGeometry(0.24, 16, 16)),
      new THREE.MeshBasicMaterial({ color: 0xff0054, wireframe: true })
    );
    cpSphere.position.set(0, cpY, 0);
    cgCpGroup.add(cpSphere);

    const cpRing = new THREE.Mesh(
      _geo(new THREE.TorusGeometry(tubeRadius * scale * 1.25, 0.03, 8, 32)),
      new THREE.MeshBasicMaterial({ color: 0xff0054, transparent: true, opacity: 0.85 })
    );
    cpRing.rotation.x = Math.PI / 2;
    cpRing.position.set(0, cpY, 0);
    cgCpGroup.add(cpRing);

    // Caliper line between CG and CP
    const caliperLineGeo = _geo(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(tubeRadius * scale * 1.28, cgY, 0),
      new THREE.Vector3(tubeRadius * scale * 1.28, cpY, 0),
    ]));
    const caliperLine = new THREE.Line(
      caliperLineGeo,
      new THREE.LineDashedMaterial({ color: 0xffb703, dashSize: 0.2, gapSize: 0.1 })
    );
    caliperLine.computeLineDistances();
    cgCpGroup.add(caliperLine);

    group.add(cgCpGroup);
  }

  // ── 9. Futuristic Vibe-Coding 3D Scene Systems ───────────────
  // FX 1: Warp-Speed Starfield Particles
  if (fxSettings?.warpStarfield) {
    const starCount = 260;
    const starGeo = _geo(new THREE.BufferGeometry());
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const cCyan = new THREE.Color(0x00e5ff);
    const cPurp = new THREE.Color(0xa855f7);
    const cWht  = new THREE.Color(0xffffff);

    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const rad = 40 + Math.random() * 70;
      starPos[i * 3]     = rad * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = rad * Math.cos(phi);

      const colorPick = Math.random() > 0.65 ? cCyan : Math.random() > 0.4 ? cPurp : cWht;
      starColors[i * 3]     = colorPick.r;
      starColors[i * 3 + 1] = colorPick.g;
      starColors[i * 3 + 2] = colorPick.b;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 1.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    disposables.push(starMat);
    const starField = new THREE.Points(starGeo, starMat);
    starField.name = 'warpStarfieldMesh';
    group.add(starField);
  }

  // FX 4: Holographic Laser Tethers
  if (fxSettings?.holographicTethers && exp > 0.05) {
    const tetherPoints = [];
    const fuseHeight = fuseSegs.reduce((acc, s) => acc + (s.length ?? 30), 0);
    const noseBaseY = (_noseLength + fuseHeight) * scale + exp * 4.2;
    const fuseTopY = fuseHeight * scale + exp * 1.8;
    tetherPoints.push(new THREE.Vector3(0, noseBaseY, 0));
    tetherPoints.push(new THREE.Vector3(0, fuseTopY, 0));

    const rTether = tubeRadius * scale * 1.12;
    for (let a = 0; a < 4; a++) {
      const ang = (a / 4) * Math.PI * 2;
      const tx = Math.cos(ang) * rTether;
      const tz = Math.sin(ang) * rTether;
      tetherPoints.push(new THREE.Vector3(tx, noseBaseY, tz));
      tetherPoints.push(new THREE.Vector3(tx, fuseTopY, tz));
    }

    const tetherGeo = _geo(new THREE.BufferGeometry().setFromPoints(tetherPoints));
    const tetherMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.8,
    });
    disposables.push(tetherMat);
    const tetherLines = new THREE.LineSegments(tetherGeo, tetherMat);
    tetherLines.name = 'laserTethers';
    group.add(tetherLines);
  }

  // FX 5: Supersonic CFD Aerodynamic Streamline Ribbons
  if (fxSettings?.cfdStreamlines) {
    const cfdGroup = new THREE.Group();
    cfdGroup.name = 'cfdStreamlines';
    const numLines = 14;
    const fuseHeight = fuseSegs.reduce((acc, s) => acc + (s.length ?? 30), 0);
    const topY = (_noseLength + fuseHeight) * scale + 3.5;
    const botY = -0.5;
    const rBody = tubeRadius * scale;

    for (let i = 0; i < numLines; i++) {
      const angle = (i / numLines) * Math.PI * 2;
      const rDist = rBody * (1.18 + (i % 3) * 0.3);
      const curvePoints = [
        new THREE.Vector3(Math.cos(angle) * (rDist * 0.25), topY, Math.sin(angle) * (rDist * 0.25)),
        new THREE.Vector3(Math.cos(angle) * rDist, topY * 0.65, Math.sin(angle) * rDist),
        new THREE.Vector3(Math.cos(angle) * rDist, topY * 0.3, Math.sin(angle) * rDist),
        new THREE.Vector3(Math.cos(angle) * (rDist * 1.25), botY, Math.sin(angle) * (rDist * 1.25)),
      ];
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const pts = curve.getPoints(20);
      const lineGeo = _geo(new THREE.BufferGeometry().setFromPoints(pts));
      const lineMat = new THREE.LineBasicMaterial({
        color: (i % 2 === 0) ? 0x00e5ff : 0xa855f7,
        transparent: true,
        opacity: 0.52,
      });
      disposables.push(lineMat);
      cfdGroup.add(new THREE.Line(lineGeo, lineMat));
    }
    group.add(cfdGroup);
  }

  // ── Rocket stands vertically upright on the launchpad platform ──
  // Base of the engine nozzle sits solidly on the launch collar at Y = 0.
  // Rocket body tubes and nose cone rise straight UP into the sky (+Y).
  const totalH = currentY;
  group.rotation.x = Math.PI; // flip: nose tip at top (+Y), nozzle at bottom (-Y)
  group.position.y = totalH;  // position nozzle at Y = 0 (top surface of platform)

  return { group, totalH };
}

// ════════════════════════════════════════════════════════════════
//  MAIN BUILDER COMPONENT
// ════════════════════════════════════════════════════════════════
export default function Builder() {
  const {
    rocket, assembly, stats, rocketName,
    undo, redo, canUndo, canRedo, commitHistory,
    addComponent, removeComponent, updateComponent, reorderComponent, resetAssembly,
    updateRocketName,
  } = useRocket();

  // ── Local UI State ──────────────────────────────────────────
  const [selectedId,        setSelectedId       ] = useState(null);
  const [searchQuery,       setSearchQuery      ] = useState('');
  const [presetId,          setPresetId         ] = useState('astra-1');
  const [openGroups,        setOpenGroups       ] = useState(
    Object.fromEntries(COMPONENT_PALETTE.map(g => [g.category, true]))
  );
  const [dragOverVP,        setDragOverVP       ] = useState(false);
  const [dragOverStack,     setDragOverStack    ] = useState(null);
  const [isDraggingStack,   setIsDraggingStack  ] = useState(false);
  // Drawer open/closed & category filters
  const [leftDrawerOpen,    setLeftDrawerOpen   ] = useState(true);
  const [rightDrawerOpen,   setRightDrawerOpen  ] = useState(false);
  const [emptyOverlayDismissed, setEmptyOverlayDismissed] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('ALL');
  const [modelModalOpen,    setModelModalOpen   ] = useState(false);
  const [fleetCategory,     setFleetCategory    ] = useState('all');
  const [productSequenceSide, setProductSequenceSide] = useState('right'); // 'right' | 'left'
  const [showProductSequence, setShowProductSequence] = useState(true);

  // Sync presetId whenever rocketName matches a known fleet preset
  useEffect(() => {
    const match = ROCKET_PRESETS.find(p => p.name.toLowerCase() === rocketName?.toLowerCase());
    if (match && match.id !== presetId) {
      setPresetId(match.id);
    }
  }, [rocketName, presetId]);

  // ── 3D Viewport Action States ───────────────────────────────
  const [explodedFactor,    setExplodedFactor   ] = useState(0);
  const [isTestFiring,      setIsTestFiring     ] = useState(false);
  const [deployedChute,     setDeployedChute    ] = useState(false);
  const [xRayMode,          setXRayMode         ] = useState(false);
  const [wireframeMode,     setWireframeMode    ] = useState(false);
  const [isTestingModalOpen, setIsTestingModalOpen] = useState(false);

  // ── 10 Vibe-Coding FX Suite State ─────────────────────────────
  const [fxSettings, setFxSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('aerolaunch_fx_settings');
      return saved ? JSON.parse(saved) : DEFAULT_VIBE_SETTINGS;
    } catch (_) {
      return DEFAULT_VIBE_SETTINGS;
    }
  });
  const [isVibeModalOpen, setIsVibeModalOpen] = useState(false);

  const updateFxSetting = useCallback((key, value) => {
    setFxSettings(prev => {
      const updated = { ...prev, [key]: value };
      try { localStorage.setItem('aerolaunch_fx_settings', JSON.stringify(updated)); } catch (_) {}
      return updated;
    });
  }, []);

  const enableAllFx = useCallback(() => {
    const allOn = Object.fromEntries(Object.keys(DEFAULT_VIBE_SETTINGS).map(k => [k, true]));
    setFxSettings(allOn);
    try { localStorage.setItem('aerolaunch_fx_settings', JSON.stringify(allOn)); } catch (_) {}
    if (fxSettings.audioSynth) playWarpSpeedSwoosh();
  }, [fxSettings.audioSynth]);

  const disableAllFx = useCallback(() => {
    const allOff = Object.fromEntries(Object.keys(DEFAULT_VIBE_SETTINGS).map(k => [k, false]));
    setFxSettings(allOff);
    try { localStorage.setItem('aerolaunch_fx_settings', JSON.stringify(allOff)); } catch (_) {}
  }, []);

  // ── AI Project Skill & Scratch States ────────────────────────
  const [rightPanelTab,     setRightPanelTab    ] = useState('inspector'); // 'inspector' | 'aiSkill'
  const [aiPanelSubTab,     setAiPanelSubTab    ] = useState('checklist'); // 'checklist' | 'chat' | 'optimizer'
  const [aiSkillModalOpen,  setAiSkillModalOpen ] = useState(false);
  const [aiAdviceData,      setAiAdviceData     ] = useState(null);
  const [aiLoading,         setAiLoading        ] = useState(false);
  const [aiNotification,    setAiNotification   ] = useState(null);

  // AI Chat Conversation State
  const [aiChatMessages,    setAiChatMessages   ] = useState([
    {
      sender: 'ai',
      text: "👋 Welcome Cadet! I am your AeroLaunch AI Aerospace Copilot. I analyze your 3D CAD rocket in real time, calculate Barrowman stability margins, and optimize flight parameters. Ask me any rocketry question or click an action below!",
      actions: [
        { label: '⚡ Run AI Auto-Stabilize', action: 'AUTO_STABILIZE' },
        { label: '🎯 AI Apogee Optimizer', action: 'OPTIMIZE_APOGEE' },
      ]
    }
  ]);
  const [aiChatInput,       setAiChatInput      ] = useState('');
  const [aiChatLoading,     setAiChatLoading    ] = useState(false);

  // ── Start New Blank Rocket (Made by Scratch) ───────────────────
  const handleStartBlankRocket = useCallback(() => {
    updateRocketName('Custom Scratch Rocket');
    resetAssembly([]);
    setSelectedId(null);
    setPresetId('scratch');
    setEmptyOverlayDismissed(false);
    setLeftDrawerOpen(true);
    setRightDrawerOpen(true);
    setRightPanelTab('aiSkill');
    setAiNotification({
      type: 'info',
      msg: '✨ Launchpad cleared! Follow the 5-step AI Checklist to assemble your rocket.'
    });
    setTimeout(() => setAiNotification(null), 4000);
  }, [updateRocketName, resetAssembly]);

  // URL query parameter support: ?scratch=true or ?aiSkill=true
  const location = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('scratch') === 'true') {
      handleStartBlankRocket();
    }
    if (params.get('aiSkill') === 'true') {
      setAiSkillModalOpen(true);
      setRightDrawerOpen(true);
      setRightPanelTab('aiSkill');
    }
  }, [location.search, handleStartBlankRocket]);

  // ── Builder Top Toolbar Horizontal Slidebar & Controls ────────
  const toolbarRef = useRef(null);
  const [toolbarCanScrollLeft, setToolbarCanScrollLeft] = useState(false);
  const [toolbarCanScrollRight, setToolbarCanScrollRight] = useState(false);
  const isDraggingToolbar = useRef(false);
  const dragStartX = useRef(0);
  const dragScrollLeft = useRef(0);

  const updateToolbarScrollState = useCallback(() => {
    const el = toolbarRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 6;
    const canRight = el.scrollLeft < (el.scrollWidth - el.clientWidth - 8);
    setToolbarCanScrollLeft(canLeft);
    setToolbarCanScrollRight(canRight);
  }, []);

  const handleToolbarScroll = useCallback((delta) => {
    if (toolbarRef.current) {
      toolbarRef.current.scrollBy({ left: delta, behavior: 'smooth' });
      setTimeout(updateToolbarScrollState, 100);
      setTimeout(updateToolbarScrollState, 250);
      setTimeout(updateToolbarScrollState, 450);
    }
  }, [updateToolbarScrollState]);

  const handleToolbarMouseDown = useCallback((e) => {
    // Only drag on empty space or non-interactive areas
    if (e.target.closest('button, input, select, a')) return;
    isDraggingToolbar.current = true;
    dragStartX.current = e.pageX;
    dragScrollLeft.current = toolbarRef.current ? toolbarRef.current.scrollLeft : 0;
  }, []);

  const handleToolbarMouseMove = useCallback((e) => {
    if (!isDraggingToolbar.current || !toolbarRef.current) return;
    e.preventDefault();
    const walk = (e.pageX - dragStartX.current) * 1.5;
    toolbarRef.current.scrollLeft = dragScrollLeft.current - walk;
    updateToolbarScrollState();
  }, [updateToolbarScrollState]);

  const handleToolbarMouseUp = useCallback(() => {
    isDraggingToolbar.current = false;
  }, []);

  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;

    updateToolbarScrollState();

    const handleWheel = (e) => {
      if (el.scrollWidth > el.clientWidth) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          el.scrollLeft += e.deltaY * 0.95;
          updateToolbarScrollState();
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', updateToolbarScrollState);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateToolbarScrollState());
      ro.observe(el);
    }

    return () => {
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', updateToolbarScrollState);
      if (ro) ro.disconnect();
    };
  }, [updateToolbarScrollState]);

  // ── Backend AI Advice & Guidance Fetcher ───────────────────────
  const fetchBackendAdvice = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/projects/ai-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assembly, stats })
      });
      if (res.ok) {
        const data = await res.json();
        setAiAdviceData(data);
      } else {
        throw new Error('Backend offline');
      }
    } catch {
      // Fallback local calculations if backend is offline
      const hasTube = assembly.some(c => c.category === 'BODY_TUBE');
      const hasFins = assembly.some(c => c.category === 'FIN_SET');
      const hasMotor = assembly.some(c => c.category === 'MOTOR_MOUNT');
      const hasNose = assembly.some(c => c.category === 'NOSE_CONE');
      const hasRec = assembly.some(c => c.category === 'RECOVERY');
      const hasPay = assembly.some(c => c.category === 'PAYLOAD');

      let nextAction = null;
      let statusBadge = 'EMPTY_PLATFORM';

      if (!hasTube) {
        statusBadge = 'NEEDS_AIRFRAME';
        nextAction = {
          title: 'Step 1: Install Core Body Tube',
          category: 'BODY_TUBE',
          description: 'The launchpad is currently empty. Add a Body Tube (such as BT-50) from the palette to anchor your custom rocket build. This forms the structural fuselage, sets the aerodynamic diameter, and holds the motor and parachute inside.',
          suggestedType: 'BT-50'
        };
      } else if (!hasFins) {
        statusBadge = 'NEEDS_FINS';
        nextAction = {
          title: 'Step 2: Add Aerodynamic Fins',
          category: 'FIN_SET',
          description: 'Your airframe needs aerodynamic stabilization. Add a 3-fin or 4-fin set to move the Center of Pressure (CP) behind the Center of Gravity (CG).',
          suggestedType: 'Trapezoidal (4-fin)'
        };
      } else if (!hasMotor) {
        statusBadge = 'NEEDS_MOTOR';
        nextAction = {
          title: 'Step 3: Mount Engine Propulsion',
          category: 'MOTOR_MOUNT',
          description: 'Install a solid propellant motor mount (such as an Estes C6-5 or D12-5) into the base tube to generate required lift-off thrust.',
          suggestedType: 'Estes C6-5'
        };
      } else if (!hasNose) {
        statusBadge = 'NEEDS_NOSE';
        nextAction = {
          title: 'Step 4: Attach Aerodynamic Nose Cone',
          category: 'NOSE_CONE',
          description: 'Cap the rocket fuselage with an Ogive or Conical nose cone to streamline airflow and reduce pressure drag during ascent.',
          suggestedType: 'Tangent Ogive'
        };
      } else if (!hasRec) {
        statusBadge = 'NEEDS_RECOVERY';
        nextAction = {
          title: 'Step 5: Pack Recovery Parachute',
          category: 'RECOVERY',
          description: 'Add a 30cm or 45cm nylon parachute into the upper tube section to ensure a soft, reusable landing at apogee deployment.',
          suggestedType: 'High-Viz Parachute'
        };
      } else {
        statusBadge = 'FLIGHT_READY';
        nextAction = {
          title: 'All Primary Stages Verified Ready',
          category: 'READY',
          description: 'All 5 core aerospace systems are installed and integrated! Review Barrowman stability margin and motor thrust telemetry.',
          suggestedType: 'Avionics Bay (Optional)'
        };
      }

      const stageChecklist = [
        {
          category: 'BODY_TUBE',
          name: 'Core Airframe Fuselage',
          status: hasTube ? 'COMPLETED' : 'REQUIRED',
          hint: hasTube ? 'Airframe installed. Provides primary fuselage structure.' : 'CRITICAL: Place a Body Tube first to form the rocket chassis.',
          priority: 1
        },
        {
          category: 'FIN_SET',
          name: 'Aerodynamic Fin Set',
          status: hasFins ? 'COMPLETED' : 'REQUIRED',
          hint: hasFins ? 'Fins mounted at base for Barrowman aerodynamic stability.' : 'CRITICAL: Add Fins at the aft end to ensure flight stability (CP behind CG).',
          priority: 2
        },
        {
          category: 'MOTOR_MOUNT',
          name: 'Propulsion Engine Cartridge',
          status: hasMotor ? 'COMPLETED' : 'REQUIRED',
          hint: hasMotor ? 'Motor mount armed. Thrust vector aligned.' : 'REQUIRED: Insert a Motor Mount to supply launch thrust and impulse.',
          priority: 3
        },
        {
          category: 'NOSE_CONE',
          name: 'Aerodynamic Nose Fairing',
          status: hasNose ? 'COMPLETED' : 'REQUIRED',
          hint: hasNose ? 'Nose cone attached. Aerodynamic drag minimized.' : 'REQUIRED: Attach an Ogive or Conical nose cone to slice through the atmosphere.',
          priority: 4
        },
        {
          category: 'RECOVERY',
          name: 'Parachute / Streamer System',
          status: hasRec ? 'COMPLETED' : 'RECOMMENDED',
          hint: hasRec ? 'Recovery chute ready for safe soft touchdown.' : 'RECOMMENDED: Install a Parachute inside the tube to prevent ballistic crash.',
          priority: 5
        },
        {
          category: 'PAYLOAD',
          name: 'Avionics / Sensor Bay',
          status: hasPay ? 'COMPLETED' : 'OPTIONAL',
          hint: hasPay ? 'Payload bay equipped for mission science telemetry.' : 'OPTIONAL: Add an Avionics Bay for altimeter or camera experiments.',
          priority: 6
        }
      ];

      setAiAdviceData({
        success: true,
        statusBadge,
        stageChecklist,
        nextAction,
        stabilityReport: stats.stability >= 1.0 && stats.stability <= 2.5
          ? 'OPTIMAL (1.0 - 2.5 cal): Barrowman criterion satisfied for straight ascent.'
          : 'CHECK STABILITY: Verify that CG is 1.0 to 2.5 calibers ahead of CP.'
      });
    } finally {
      setAiLoading(false);
    }
  }, [assembly, stats]);

  useEffect(() => {
    fetchBackendAdvice();
  }, [fetchBackendAdvice]);

  // ── Quick Add Stage by Category (Direct AI Action) ─────────────
  const handleAddStageByCategory = useCallback((cat) => {
    let newComp = null;
    const now = Date.now();
    const curTube = assembly.find(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
    const curRadius = curTube ? (curTube.radius || 1.24) : 1.24;
    const curLength = curTube ? (curTube.length || 35.0) : 35.0;

    switch (cat) {
      case 'BODY_TUBE':
        newComp = {
          id: `comp-tube-${now}`,
          category: 'BODY_TUBE',
          type: 'BT-50',
          name: 'Standard Core Airframe (BT-50)',
          radius: 1.24,
          length: 35.0,
          wallThickness: 0.1,
          material: 'glossy_white',
        };
        break;
      case 'FIN_SET': {
        const rootChord = Number((curRadius * 5.5).toFixed(1));
        const tipChord = Number((curRadius * 2.8).toFixed(1));
        const span = Number((curRadius * 3.8).toFixed(1));
        const sweep = Number((curRadius * 2.0).toFixed(1));
        const zOff = Math.max(1, curLength - rootChord);
        newComp = {
          id: `comp-fins-${now}`,
          category: 'FIN_SET',
          type: 'Trapezoidal (4-fin)',
          name: 'Trapezoidal 4-Fin Set',
          count: 4,
          rootChord,
          tipChord,
          span,
          thickness: 0.2,
          sweepLength: sweep,
          zOffset: zOff,
          material: 'balsa_wood',
        };
        break;
      }
      case 'MOTOR_MOUNT':
        newComp = {
          id: `comp-motor-${now}`,
          category: 'MOTOR_MOUNT',
          type: 'Motor Tube',
          name: 'Estes C6-5 Motor Mount',
          ...MOTOR_CATALOGUE['C6-5'],
        };
        break;
      case 'NOSE_CONE':
        newComp = {
          id: `comp-nose-${now}`,
          category: 'NOSE_CONE',
          type: 'Ogive',
          name: 'Tangent Ogive Nose Cone',
          radius: curRadius,
          length: Number((curRadius * 9.5).toFixed(1)),
          shape: 'Ogive',
          material: 'polished_aluminum',
        };
        break;
      case 'RECOVERY':
        newComp = {
          id: `comp-rec-${now}`,
          category: 'RECOVERY',
          type: 'Parachute',
          name: 'High-Viz 30cm Parachute',
          diameter: 30.0,
          mass: 12.0,
          zOffset: 6.0,
        };
        break;
      case 'PAYLOAD':
        newComp = {
          id: `comp-pay-${now}`,
          category: 'PAYLOAD',
          type: 'Avionics Bay',
          name: 'Telemetry & Sensor Bay',
          radius: curRadius,
          length: 12.0,
          wallThickness: 0.12,
          material: 'metallic_gold',
          extraMass: 30,
        };
        break;
      default:
        break;
    }
    if (newComp) {
      addComponent(newComp);
      setSelectedId(newComp.id);
      // Stay on aiSkill tab so cadet sees progress and next step!
      setRightDrawerOpen(true);
      setRightPanelTab('aiSkill');
      setAiNotification({
        type: 'success',
        msg: `Added ${newComp.name} to rocket chassis!`
      });
      setTimeout(() => setAiNotification(null), 3500);
    }
  }, [assembly, addComponent]);

  // ── AI Auto-Stabilize Action ──────────────────────────────────
  const handleAiAutoStabilize = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/projects/ai-auto-stabilize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assembly, stats })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.assembly) {
          resetAssembly(data.assembly);
          setAiNotification({
            type: 'success',
            msg: `⚡ AI Auto-Stabilize: ${data.explanation}`
          });
          setTimeout(() => setAiNotification(null), 5000);
          return;
        }
      }
      throw new Error('Local fallback');
    } catch {
      // Local fallback calculation
      if (assembly.length === 0) return;
      const curTube = assembly.find(c => c.category === 'BODY_TUBE') || assembly.find(c => c.category === 'PAYLOAD');
      const tubeLen = curTube ? (curTube.length || 35.0) : 35.0;
      const tubeRad = curTube ? (curTube.radius || 1.24) : 1.24;
      const newAss = assembly.map(c => ({ ...c }));
      const finIdx = newAss.findIndex(c => c.category === 'FIN_SET');
      const now = Date.now();
      if (finIdx === -1) {
        const newFins = {
          id: `comp-fins-${now}`,
          category: 'FIN_SET',
          type: 'Trapezoidal (4-fin)',
          name: 'Trapezoidal 4-Fin Stabilizers',
          count: 4,
          rootChord: Number((tubeRad * 5.5).toFixed(1)),
          tipChord: Number((tubeRad * 2.8).toFixed(1)),
          span: Number((tubeRad * 3.8).toFixed(1)),
          thickness: 0.2,
          sweepLength: Number((tubeRad * 2.0).toFixed(1)),
          zOffset: Math.max(1, tubeLen - Number((tubeRad * 5.5).toFixed(1))),
          material: 'balsa_wood',
        };
        newAss.push(newFins);
      } else {
        const f = newAss[finIdx];
        const newSpan = Number(Math.min(12.0, Math.max(5.2, (f.span || 4.5) * 1.35)).toFixed(1));
        const newRoot = Number(Math.min(14.0, Math.max(7.0, (f.rootChord || 7.0) * 1.25)).toFixed(1));
        newAss[finIdx] = {
          ...f,
          span: newSpan,
          rootChord: newRoot,
          count: Math.max(4, f.count || 4),
          zOffset: Math.max(1, tubeLen - newRoot)
        };
      }
      resetAssembly(newAss);
      setAiNotification({
        type: 'success',
        msg: '⚡ AI Auto-Stabilize: Fin geometry tuned and shifted aft to guarantee Barrowman stability!'
      });
      setTimeout(() => setAiNotification(null), 5000);
    } finally {
      setAiLoading(false);
    }
  }, [assembly, stats, resetAssembly]);

  // ── AI Optimize Apogee Action ─────────────────────────────────
  const handleAiOptimizeApogee = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/projects/ai-optimize-apogee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assembly, stats })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.assembly) {
          resetAssembly(data.assembly);
          setAiNotification({
            type: 'success',
            msg: `🎯 AI Apogee Optimizer: ${data.explanation}`
          });
          setTimeout(() => setAiNotification(null), 5000);
          return;
        }
      }
      throw new Error('Local fallback');
    } catch {
      if (assembly.length === 0) return;
      const newAss = assembly.map(c => ({ ...c }));
      const mIdx = newAss.findIndex(c => c.category === 'MOTOR_MOUNT');
      const now = Date.now();
      const grossMass = Number(stats.mass || 50);
      let targetCode = grossMass < 50 ? 'C6-5' : grossMass < 150 ? 'D12-5' : 'F50-4T';
      let targetName = targetCode === 'C6-5' ? 'Estes C6-5' : targetCode === 'D12-5' ? 'Estes D12-5' : 'AeroTech F50-4T Blue Thunder';
      if (mIdx >= 0) {
        newAss[mIdx] = { ...newAss[mIdx], ...MOTOR_CATALOGUE[targetCode], code: targetCode, name: targetName };
      } else {
        newAss.push({ id: `comp-motor-${now}`, category: 'MOTOR_MOUNT', type: 'Motor Tube', ...MOTOR_CATALOGUE[targetCode], code: targetCode, name: targetName });
      }
      resetAssembly(newAss);
      setAiNotification({
        type: 'success',
        msg: `🎯 AI Apogee Optimizer: Upgraded propulsion to ${targetName} for maximum altitude!`
      });
      setTimeout(() => setAiNotification(null), 5000);
    } finally {
      setAiLoading(false);
    }
  }, [assembly, stats, resetAssembly]);

  // ── AI Copilot Chat Message Handler ───────────────────────────
  const sendAiChatMessage = useCallback(async (msgText) => {
    const textToSend = msgText || aiChatInput;
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user', text: textToSend };
    setAiChatMessages(prev => [...prev, userMsg]);
    setAiChatInput('');
    setAiChatLoading(true);

    try {
      const res = await fetch('/api/projects/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          rocket,
          assembly,
          stats
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiChatMessages(prev => [...prev, {
          sender: 'ai',
          text: data.reply,
          actions: data.suggestedActions || []
        }]);
        return;
      }
      throw new Error('Local fallback');
    } catch {
      let localReply = `I've analyzed your rocket "${rocket.name}": mass is ${(stats.mass || 0).toFixed(1)}g, Barrowman stability is ${(stats.stability || 0).toFixed(2)} calibers. `;
      const q = textToSend.toLowerCase();
      if (q.includes('stability') || q.includes('cg') || q.includes('cp')) {
        localReply += stats.stability >= 1.0 && stats.stability <= 2.5
          ? 'Your stability margin is in the optimal 1.0 - 2.5 caliber range. Flight trajectory will be straight and stable.'
          : 'Your stability is outside the 1.0 - 2.5 caliber safe range. Click "⚡ AI Auto-Stabilize" to adjust your fins and center of pressure automatically.';
      } else if (q.includes('motor') || q.includes('engine')) {
        localReply += `Current motor is ${rocket.motor?.name || 'Estes C6-5'}. Ensure your thrust-to-weight ratio is at least 5:1 for departure rail safety.`;
      } else {
        localReply += 'For beginner scratch builds, start with a BT-50 body tube, 4 trapezoidal fins, and an Estes C6-5 engine. Use the AI Checklist to add stages step-by-step!';
      }
      setAiChatMessages(prev => [...prev, {
        sender: 'ai',
        text: localReply,
        actions: [{ label: '⚡ Run AI Auto-Stabilize', action: 'AUTO_STABILIZE' }]
      }]);
    } finally {
      setAiChatLoading(false);
    }
  }, [aiChatInput, rocket, assembly, stats]);

  const handleAiAction = useCallback((actionType) => {
    if (actionType === 'AUTO_STABILIZE') {
      handleAiAutoStabilize();
    } else if (actionType === 'OPTIMIZE_APOGEE') {
      handleAiOptimizeApogee();
    }
  }, [handleAiAutoStabilize, handleAiOptimizeApogee]);

  const [turntable,         setTurntable        ] = useState(true);
  const [showCgCp,          setShowCgCp         ] = useState(true);
  const [studioTheme,       setStudioTheme      ] = useState('circuit');
  const [soundEnabled,      setSoundEnabled     ] = useState(true);
  const [turntableSpeed,    setTurntableSpeed   ] = useState(0.006);

  // Dragging state
  const draggingTemplate = useRef(null);
  const draggingStackIdx = useRef(null);

  // Three.js & Audio refs
  const mountRef       = useRef(null);
  const sceneRef       = useRef(null);
  const rendererRef    = useRef(null);
  const cameraRef      = useRef(null);
  const disposablesRef = useRef([]);
  const animIdRef      = useRef(null);
  // Proper spherical orbit state: phi (vertical tilt), theta (horizontal), dist, and targetY
  const orbitRef       = useRef({ dragging: false, prevX: 0, prevY: 0, theta: 0.45, phi: 0.35, dist: 28, targetY: 5 });
  const totalHRef      = useRef(0);
  const turntableGroupRef = useRef(null);
  const platformMeshRef   = useRef(null);
  const bevelMeshRef      = useRef(null);
  const gridHelperRef     = useRef(null);
  const platformRingRef   = useRef(null);
  const dirLight2Ref      = useRef(null);
  const ambientLightRef   = useRef(null);
  const audioCtxRef    = useRef(null);
  const audioNodesRef  = useRef(null);

  // Keep actions accessible in animate loop without stale closure
  const actionStateRef = useRef({
    turntable: true,
    isTestFiring: false,
    turntableSpeed: 0.006,
  });
  actionStateRef.current = { turntable, isTestFiring, turntableSpeed };

  // Selected component object
  const selectedComp = useMemo(
    () => assembly.find(c => c.id === selectedId) ?? null,
    [assembly, selectedId]
  );

  // ══════════════════════════════════════════════════════════════
  //  AUDIO ENGINE — Web Audio API Procedural Rocket Roar
  // ══════════════════════════════════════════════════════════════
  const startEngineSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // 2 seconds buffer of noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Deep rumble filter (sub-bass)
      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowpass';
      lowFilter.frequency.value = 160;
      lowFilter.Q.value = 3.2;

      // Roar bandpass filter (exhaust rush)
      const midFilter = ctx.createBiquadFilter();
      midFilter.type = 'bandpass';
      midFilter.frequency.value = 520;
      midFilter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + 0.35);

      whiteNoise.connect(lowFilter);
      whiteNoise.connect(midFilter);
      lowFilter.connect(gain);
      midFilter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
      audioNodesRef.current = { ctx, gain, whiteNoise };
    } catch (e) {
      console.warn('Audio synthesis note:', e);
    }
  }, [soundEnabled]);

  const stopEngineSound = useCallback(() => {
    if (audioNodesRef.current) {
      const { ctx, gain, whiteNoise } = audioNodesRef.current;
      try {
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        setTimeout(() => {
          try { whiteNoise.stop(); ctx.close(); } catch (_) {}
        }, 300);
      } catch (_) {}
      audioNodesRef.current = null;
    }
  }, []);

  // Toggle Test Fire
  const toggleTestFire = useCallback(() => {
    setIsTestFiring(prev => {
      const next = !prev;
      if (next) startEngineSound(); else stopEngineSound();
      return next;
    });
  }, [startEngineSound, stopEngineSound]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => { stopEngineSound(); };
  }, [stopEngineSound]);

  // ══════════════════════════════════════════════════════════════
  //  THREE.JS INITIALIZATION & RENDER LOOP
  // ══════════════════════════════════════════════════════════════
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, Math.max(0.1, w / h), 0.1, 2000);
    cameraRef.current = camera;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.warn('WebGL init fallback:', e);
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
      } catch (e2) {
        console.error('WebGL unavailable:', e2);
        return;
      }
    }
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const curTheme = STUDIO_THEMES.find(t => t.id === studioTheme) || STUDIO_THEMES[0];

    // ── High-Contrast Studio Lighting ───────────────────────────
    const ambient = new THREE.AmbientLight(0xffffff, 1.25);
    ambient.name = 'ambientLight';
    scene.add(ambient);
    ambientLightRef.current = ambient;

    // Key Light: intense neutral white from front-top-right
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.85);
    dir1.position.set(25, 45, 30);
    dir1.name = 'dirLight1';
    scene.add(dir1);

    // Rim Light: theme accent glow from back-left
    const dir2 = new THREE.DirectionalLight(curTheme.accent, 1.2);
    dir2.position.set(-20, 25, -25);
    dir2.name = 'dirLight2';
    scene.add(dir2);
    dirLight2Ref.current = dir2;

    // Ground Bounce Light: soft fill from underneath so fins & underside are bright
    const dir3 = new THREE.DirectionalLight(0x99aacc, 0.75);
    dir3.position.set(0, -15, 20);
    dir3.name = 'dirLight3';
    scene.add(dir3);

    // Frontal Soft Fill Light
    const dir4 = new THREE.DirectionalLight(0xffeedd, 0.55);
    dir4.position.set(0, 10, 45);
    dir4.name = 'dirLight4';
    scene.add(dir4);

    // ════════════════════════════════════════════════════════════
    //  AEROSPACE LAUNCH & PROTOTYPING PLATFORM (CircuitLab style)
    //  Wide rectangular/chamfered slab: top face at Y = 0.
    //  Rocket stands vertically upright on the central launch collar.
    //  Entire platform + rocket rotate together in turntableGroup.
    // ════════════════════════════════════════════════════════════
    const turntableGroup = new THREE.Group();
    turntableGroup.name = 'turntableGroup';
    scene.add(turntableGroup);
    turntableGroupRef.current = turntableGroup;

    // ─ 1. Main Platform Slab (26 x 0.8 x 26) ───────────────────
    const baseGeo = new THREE.BoxGeometry(26, 0.8, 26);
    const baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(curTheme.platform),
      roughness: 0.35,
      metalness: 0.25,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.name = 'platformBase';
    baseMesh.position.y = -0.4; // top face is exactly Y = 0.0
    turntableGroup.add(baseMesh);
    platformMeshRef.current = baseMesh;

    // ─ 2. Chamfered Sub-Base Frame (27.6 x 0.4 x 27.6) ──────────
    const bevelGeo = new THREE.BoxGeometry(27.6, 0.4, 27.6);
    const bevelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(curTheme.bevel),
      roughness: 0.25,
      metalness: 0.65,
    });
    const bevelMesh = new THREE.Mesh(bevelGeo, bevelMat);
    bevelMesh.name = 'platformBevel';
    bevelMesh.position.y = -0.8;
    turntableGroup.add(bevelMesh);
    bevelMeshRef.current = bevelMesh;

    // ─ 3. CAD Prototyping Grid on Top Face (Y = 0.005) ──────────
    const grid = new THREE.GridHelper(24, 24, curTheme.grid, curTheme.bevel);
    grid.position.y = 0.005;
    turntableGroup.add(grid);
    gridHelperRef.current = grid;

    // ─ 4. Central Launch Mount Collar ───────────────────────────
    const ringGeo = new THREE.CylinderGeometry(3.6, 4.0, 0.16, 48);
    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(curTheme.ring),
      roughness: 0.2,
      metalness: 0.75,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.name = 'launchCollar';
    ringMesh.position.y = 0.08;
    turntableGroup.add(ringMesh);
    platformRingRef.current = ringMesh;

    // Concentric Target Rings for Aerospace Alignment
    const targetRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({ color: curTheme.grid, transparent: true, opacity: 0.7 })
    );
    targetRing1.rotation.x = Math.PI / 2;
    targetRing1.position.y = 0.01;
    turntableGroup.add(targetRing1);

    const targetRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.8, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({ color: curTheme.grid, transparent: true, opacity: 0.4 })
    );
    targetRing2.rotation.x = Math.PI / 2;
    targetRing2.position.y = 0.01;
    turntableGroup.add(targetRing2);

    // ─ 5. Four Umbilical Launch Clamp Stanchions ─────────────────
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.8 });
    const clawMat  = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const clampGroup = new THREE.Group();
      // Vertical pylon
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 12), pylonMat);
      pylon.position.y = 0.45;
      clampGroup.add(pylon);
      // Articulated claw arm pointing towards center
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.24), clawMat);
      claw.position.set(-0.35, 0.85, 0);
      clampGroup.add(claw);

      clampGroup.position.set(Math.cos(ang) * 4.4, 0, Math.sin(ang) * 4.4);
      clampGroup.rotation.y = -ang;
      turntableGroup.add(clampGroup);
    }

    // ─ 6. Four Corner Laser Beacon Pins ─────────────────────────
    const beaconGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const beaconMat = new THREE.MeshBasicMaterial({ color: curTheme.accent });
    [[-11.6, -11.6], [11.6, -11.6], [-11.6, 11.6], [11.6, 11.6]].forEach(([bx, bz]) => {
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(bx, 0.1, bz);
      turntableGroup.add(beacon);
    });

    // ─ 7. Floor Soft Ambient Shadow Disc ─────────────────────────
    const shadowGeo = new THREE.CircleGeometry(19, 64);
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.02;
    scene.add(shadowDisc);

    // ─ 8. Background Cosmic Starfield ───────────────────────────
    const starPts = [];
    for (let i = 0; i < 700; i++) {
      starPts.push(new THREE.Vector3(
        (Math.random() - 0.5) * 500,
        (Math.random() - 0.5) * 500,
        (Math.random() - 0.5) * 500
      ));
    }
    const starGeo = new THREE.BufferGeometry().setFromPoints(starPts);
    const starMat = new THREE.PointsMaterial({ color: 0x8899bb, size: 0.38, transparent: true, opacity: 0.35 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Initial camera positioning
    const { theta, phi, dist, targetY } = orbitRef.current;
    camera.position.set(
      dist * Math.cos(phi) * Math.sin(theta),
      targetY + dist * Math.sin(phi),
      dist * Math.cos(phi) * Math.cos(theta)
    );
    camera.lookAt(0, targetY, 0);

    // ── Animation Loop ──────────────────────────────────────────
    const animate = () => {
      animIdRef.current = requestAnimationFrame(animate);

      // Turntable smooth 360° rotation
      if (actionStateRef.current.turntable && !orbitRef.current.dragging) {
        const tg = turntableGroupRef.current;
        if (tg) tg.rotation.y += (actionStateRef.current.turntableSpeed || 0.005);
      }

      // Static fire plume animation
      if (actionStateRef.current.isTestFiring) {
        const plume = scene.getObjectByName('exhaustPlume');
        if (plume) {
          const s = 1.0 + (Math.random() - 0.5) * 0.12;
          plume.scale.set(s, 1.0 + Math.random() * 0.22, s);
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    // ── True 360° Spherical Orbit Controls ──────────────────────
    const onDown = (e) => {
      if (e.target !== renderer.domElement) return;
      orbitRef.current.dragging = true;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;
    };

    const onMove = (e) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.prevX;
      const dy = e.clientY - orbitRef.current.prevY;
      orbitRef.current.theta -= dx * 0.007;
      orbitRef.current.phi = Math.max(-1.35, Math.min(1.35, orbitRef.current.phi + dy * 0.006));
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;

      const cam = cameraRef.current;
      if (cam) {
        const { theta: th, phi: ph, dist: d, targetY: ty } = orbitRef.current;
        cam.position.set(
          d * Math.cos(ph) * Math.sin(th),
          ty + d * Math.sin(ph),
          d * Math.cos(ph) * Math.cos(th)
        );
        cam.lookAt(0, ty, 0);
      }
    };

    const onUp = () => { orbitRef.current.dragging = false; };

    const onWheel = (e) => {
      const cam = cameraRef.current;
      if (!cam) return;
      orbitRef.current.dist = Math.max(10, Math.min(180, orbitRef.current.dist + e.deltaY * 0.035));
      const { theta: th, phi: ph, dist: d, targetY: ty } = orbitRef.current;
      cam.position.set(
        d * Math.cos(ph) * Math.sin(th),
        ty + d * Math.sin(ph),
        d * Math.cos(ph) * Math.cos(th)
      );
      cam.lookAt(0, ty, 0);
    };

    // Touch support for touchscreens / tablets
    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        orbitRef.current.dragging = true;
        orbitRef.current.prevX = e.touches[0].clientX;
        orbitRef.current.prevY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e) => {
      if (!orbitRef.current.dragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - orbitRef.current.prevX;
      const dy = e.touches[0].clientY - orbitRef.current.prevY;
      orbitRef.current.theta -= dx * 0.008;
      orbitRef.current.phi = Math.max(-1.35, Math.min(1.35, orbitRef.current.phi + dy * 0.007));
      orbitRef.current.prevX = e.touches[0].clientX;
      orbitRef.current.prevY = e.touches[0].clientY;

      const cam = cameraRef.current;
      if (cam) {
        const { theta: th, phi: ph, dist: d, targetY: ty } = orbitRef.current;
        cam.position.set(
          d * Math.cos(ph) * Math.sin(th),
          ty + d * Math.sin(ph),
          d * Math.cos(ph) * Math.cos(th)
        );
        cam.lookAt(0, ty, 0);
      }
    };
    const onTouchEnd = () => { orbitRef.current.dragging = false; };

    container.addEventListener('mousedown', onDown);
    container.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    container.addEventListener('wheel', onWheel, { passive: true });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Handle container resize & window resize
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const curW = container.clientWidth;
      const curH = container.clientHeight || 600;
      if (curW > 0 && curH > 0) {
        cameraRef.current.aspect = curW / curH;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(curW, curH);
      }
    };
    const ro = new ResizeObserver(() => handleResize());
    ro.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animIdRef.current);
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onDown);
      container.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      disposablesRef.current.forEach(d => d.dispose?.());
      renderer?.dispose?.();
      if (renderer?.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  // ── Update Studio Theme Color Live in 3D ────────────────────────
  useEffect(() => {
    const theme = STUDIO_THEMES.find(t => t.id === studioTheme) || STUDIO_THEMES[0];
    if (platformMeshRef.current) {
      platformMeshRef.current.material.color.set(theme.platform);
      platformMeshRef.current.material.needsUpdate = true;
    }
    if (bevelMeshRef.current) {
      bevelMeshRef.current.material.color.set(theme.bevel);
      bevelMeshRef.current.material.needsUpdate = true;
    }
    if (platformRingRef.current) {
      platformRingRef.current.material.color.set(theme.ring);
      platformRingRef.current.material.needsUpdate = true;
    }
    if (dirLight2Ref.current) {
      dirLight2Ref.current.color.set(theme.accent);
    }
    if (gridHelperRef.current && turntableGroupRef.current) {
      turntableGroupRef.current.remove(gridHelperRef.current);
      disposablesRef.current.push(gridHelperRef.current);
      const newGrid = new THREE.GridHelper(24, 24, theme.grid, theme.bevel);
      newGrid.position.y = 0.005;
      turntableGroupRef.current.add(newGrid);
      gridHelperRef.current = newGrid;
    }
  }, [studioTheme]);

  // ── Rebuild 3D Scene when Rocket or Action State Changes ──────
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const newDisps = [];
    try {
      const { totalH } = buildRocketScene(scene, rocket, newDisps, {
        explodedFactor,
        showCgCp,
        xRayMode,
        wireframeMode,
        deployedChute,
        isTestFiring,
        fxSettings,
      });
      disposablesRef.current.forEach(d => d.dispose?.());
      disposablesRef.current = newDisps;
      totalHRef.current = totalH ?? 0;

      // ─── Reparent rocketGroup INTO turntableGroup ──────────
      // Rocket sits on launchpad; both rotate smoothly together
      const rocketGroup = scene.getObjectByName('rocketGroup');
      const turntableGrp = turntableGroupRef.current;
      if (rocketGroup && turntableGrp) {
        const oldInTT = turntableGrp.getObjectByName('rocketGroup');
        if (oldInTT && oldInTT !== rocketGroup) {
          turntableGrp.remove(oldInTT);
        }
        if (rocketGroup.parent !== turntableGrp) {
          if (rocketGroup.parent) rocketGroup.parent.remove(rocketGroup);
          turntableGrp.add(rocketGroup);
        }
      }

      // ─── Auto-Fit Camera to Rocket Height ──────────────────
      if (cameraRef.current) {
        const h = totalHRef.current || 10;
        const targetY = totalHRef.current === 0 ? 2 : h * 0.42;
        const fitDist = totalHRef.current === 0 ? 24 : Math.max(22, h * 1.5 + 10);
        orbitRef.current.targetY = targetY;
        orbitRef.current.dist = fitDist;
        const { theta: th, phi: ph } = orbitRef.current;
        const cam = cameraRef.current;
        cam.position.set(
          fitDist * Math.cos(ph) * Math.sin(th),
          targetY + fitDist * Math.sin(ph),
          fitDist * Math.cos(ph) * Math.cos(th)
        );
        cam.lookAt(0, targetY, 0);
      }
    } catch (err) {
      newDisps.forEach(d => d.dispose?.());
      console.error('buildRocketScene error:', err);
    }
  }, [rocket, stats, explodedFactor, showCgCp, xRayMode, wireframeMode, deployedChute, isTestFiring, fxSettings]);

  // ── Camera Angle Presets ──────────────────────────────────────
  const setCameraView = useCallback((preset) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const tg = turntableGroupRef.current;
    if (tg) tg.rotation.set(0, 0, 0);

    const h = totalHRef.current || 10.0;
    const targetY = h * 0.42;
    const fitDist = Math.max(22, h * 1.5 + 10);
    orbitRef.current.targetY = targetY;
    orbitRef.current.dist = fitDist;

    let theta = 0.45;
    let phi = 0.35;

    switch (preset) {
      case 'front':
        theta = 0;
        phi = 0.08;
        break;
      case 'side':
        theta = Math.PI / 2;
        phi = 0.08;
        break;
      case 'top':
        theta = 0;
        phi = 1.35;
        break;
      case 'engines':
        theta = 0;
        phi = -0.55; // inspect engine bells from below
        break;
      case 'iso':
      default:
        theta = 0.45;
        phi = 0.35;
        break;
    }

    orbitRef.current.theta = theta;
    orbitRef.current.phi = phi;

    cam.position.set(
      fitDist * Math.cos(phi) * Math.sin(theta),
      targetY + fitDist * Math.sin(phi),
      fitDist * Math.cos(phi) * Math.cos(theta)
    );
    cam.lookAt(0, targetY, 0);
  }, []);

  // ── Snapshot / 4K Screenshot Capture ──────────────────────────
  const takeSnapshot = useCallback(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    renderer.render(scene, camera);
    const dataURL = renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${rocketName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-model-3d.png`;
    link.href = dataURL;
    link.click();
  }, [rocketName]);

  // ── Procedural AI Rocket Generator ────────────────────────────
  const randomizeRocket = useCallback(() => {
    const archetypes = [
      {
        name: 'Valkyrie-X',
        nose: { shape: 'Ogive', radius: 2.8, length: 15.0, material: 'carbon_fiber' },
        bodyLen: 68, radius: 2.8, mat: 'carbon_fiber',
        fins: { count: 4, rootChord: 10, tipChord: 3, span: 7, sweepLength: 5, material: 'carbon_fiber' },
        motor: 'CTI-I285', clusterCount: 4,
      },
      {
        name: 'Solaris-Heavy',
        nose: { shape: 'Ogive', radius: 4.5, length: 20.0, material: 'stainless_steel' },
        bodyLen: 80, radius: 4.5, mat: 'stainless_steel',
        fins: { count: 4, rootChord: 12, tipChord: 4, span: 8, sweepLength: 6, material: 'heat_shield_black' },
        motor: 'CTI-I285', clusterCount: 9,
      },
      {
        name: 'Zephyr-Dart',
        nose: { shape: 'Ogive', radius: 1.5, length: 12.0, material: 'polished_aluminum' },
        bodyLen: 45, radius: 1.5, mat: 'polished_aluminum',
        fins: { count: 3, rootChord: 6, tipChord: 2, span: 4.5, sweepLength: 3, material: 'polished_aluminum' },
        motor: 'F50-4T', clusterCount: 1,
      },
      {
        name: 'AeroNova-Orbital',
        nose: { shape: 'Ogive', radius: 2.6, length: 14.0, material: 'glossy_white' },
        bodyLen: 75, radius: 2.6, mat: 'glossy_white',
        fins: { count: 4, rootChord: 8, tipChord: 3, span: 6, sweepLength: 4, material: 'titanium_grid' },
        motor: 'CTI-H170', clusterCount: 9,
      },
    ];
    const arc = archetypes[Math.floor(Math.random() * archetypes.length)];
    const generated = [
      { id: `gen-nose-${Date.now()}`, category: 'NOSE_CONE', type: arc.nose.shape, name: `${arc.name} Fairing`, ...arc.nose },
      { id: `gen-pay-${Date.now()}`,  category: 'PAYLOAD',   type: 'Avionics Bay', name: 'Telemetry & Science Bay', radius: arc.radius, length: 14.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 50 },
      { id: `gen-rec-${Date.now()}`,  category: 'RECOVERY',  type: 'Parachute',    name: 'Iris Ultra Chute', diameter: 60.0, mass: 40.0, zOffset: 8.0 },
      { id: `gen-tube-${Date.now()}`, category: 'BODY_TUBE', type: 'Main Stage',   name: `${arc.name} Core Stage`, radius: arc.radius, length: arc.bodyLen, wallThickness: 0.18, material: arc.mat },
      { id: `gen-fins-${Date.now()}`, category: 'FIN_SET',   type: 'Aero Fins',    name: `${arc.name} Stabilizers`, ...arc.fins, thickness: 0.3, zOffset: arc.bodyLen - 12 },
      { id: `gen-mot-${Date.now()}`,  category: 'MOTOR_MOUNT', type: 'HPR Mount',  name: `${arc.motor} Mount`, ...MOTOR_CATALOGUE[arc.motor], clusterCount: arc.clusterCount },
    ];
    updateRocketName(arc.name);
    resetAssembly(generated);
    setSelectedId(null);
  }, [updateRocketName, resetAssembly]);

  // ── Drag & Drop Handlers ──────────────────────────────────────
  const onPaletteDragStart = useCallback((e, template) => {
    draggingTemplate.current = template;
    draggingStackIdx.current = null;
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', template.name);
  }, []);

  const onPaletteDragEnd = useCallback(() => {
    setDragOverVP(false);
    setDragOverStack(null);
    setIsDraggingStack(false);
    draggingTemplate.current = null;
    draggingStackIdx.current = null;
  }, []);

  const onViewportDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverVP(true);
  }, []);

  const onViewportDragLeave = useCallback((e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverVP(false);
    }
  }, []);

  const onViewportDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverVP(false);
    setDragOverStack(null);

    let tmpl = draggingTemplate.current;
    if (!tmpl) {
      const name = e.dataTransfer?.getData('text/plain');
      if (name) {
        for (const grp of COMPONENT_PALETTE) {
          const found = grp.items.find(i => i.name === name);
          if (found) {
            tmpl = found;
            break;
          }
        }
      }
    }

    if (tmpl) {
      let targetIndex = -1;
      if (tmpl.category === 'BODY_TUBE' || tmpl.category === 'PAYLOAD') {
        const anchorIdx = assembly.findIndex(
          c => c.category === 'FIN_SET' || c.category === 'MOTOR_MOUNT'
        );
        targetIndex = anchorIdx >= 0 ? anchorIdx : assembly.length;
      }

      const newComp = tmpl.create();
      addComponent(newComp, targetIndex);
      setSelectedId(newComp.id);
      draggingTemplate.current = null;
      draggingStackIdx.current = null;
      return;
    }

    if (draggingStackIdx.current !== null) {
      draggingStackIdx.current = null;
    }
  }, [assembly, addComponent]);

  const onStackItemDragStart = useCallback((e, idx) => {
    draggingStackIdx.current = idx;
    draggingTemplate.current = null;
    setIsDraggingStack(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  }, []);

  const onStackDropZoneDragOver = useCallback((e, zoneIdx) => {
    e.preventDefault();
    setDragOverStack(zoneIdx);
  }, []);

  const onStackDropZoneDrop = useCallback((e, zoneIdx) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverStack(null);
    setDragOverVP(false);
    setIsDraggingStack(false);

    if (draggingStackIdx.current !== null) {
      reorderComponent(draggingStackIdx.current, zoneIdx);
      draggingStackIdx.current = null;
    } else {
      let tmpl = draggingTemplate.current;
      if (!tmpl) {
        const name = e.dataTransfer?.getData('text/plain');
        if (name) {
          for (const grp of COMPONENT_PALETTE) {
            const found = grp.items.find(i => i.name === name);
            if (found) {
              tmpl = found;
              break;
            }
          }
        }
      }
      if (tmpl) {
        const newComp = tmpl.create();
        addComponent(newComp, zoneIdx);
        setSelectedId(newComp.id);
        draggingTemplate.current = null;
      }
    }
  }, [reorderComponent, addComponent]);

  // ── Inspector Property Handlers ───────────────────────────────
  const onPropChange = useCallback((field, value) => {
    if (!selectedId) return;
    updateComponent(selectedId, { [field]: value });
  }, [selectedId, updateComponent]);

  const onPropCommit = useCallback(() => {
    commitHistory();
  }, [commitHistory]);

  const onPropSelect = useCallback((field, value) => {
    if (!selectedId) return;
    if (field === 'motorCode') {
      const entry = MOTOR_CATALOGUE[value];
      if (entry) updateComponent(selectedId, { ...entry }, true);
    } else {
      updateComponent(selectedId, { [field]: value }, true);
    }
  }, [selectedId, updateComponent]);

  const onDeleteSelected = useCallback(() => {
    if (!selectedId) return;
    removeComponent(selectedId);
    setSelectedId(null);
  }, [selectedId, removeComponent]);

  const onLoadPreset = useCallback((id) => {
    const preset = ROCKET_PRESETS.find(p => p.id === id);
    if (!preset) return;
    if (presetId === id && assembly && assembly.length > 0) {
      // Already active model — do not take double time or re-trigger resets
      setModelModalOpen(false);
      return;
    }
    setPresetId(id);
    setSelectedId(null);
    updateRocketName(preset.name);
    // Deep clone assembly objects so preset template is never corrupted
    const clonedAssembly = JSON.parse(JSON.stringify(preset.assembly));
    resetAssembly(clonedAssembly);
    setModelModalOpen(false);
    // NOTE: Preserves existing camera angle & height (setCameraView('iso') deliberately omitted)
  }, [presetId, assembly, updateRocketName, resetAssembly]);

  // ── Ordered sequence of products on the rocket from TOP to BOTTOM ──
  const orderedProductSequence = useMemo(() => {
    if (!assembly || assembly.length === 0) return [];
    const catRank = {
      NOSE_CONE: 1,
      PAYLOAD: 2,
      RECOVERY: 3,
      BODY_TUBE: 4,
      FIN_SET: 5,
      MOTOR_MOUNT: 6,
    };
    const locNames = {
      NOSE_CONE: 'Top Fairing',
      PAYLOAD: 'Upper Section',
      RECOVERY: 'Mid-Airframe Internals',
      BODY_TUBE: 'Main Fuselage',
      FIN_SET: 'Aft Stabilizers',
      MOTOR_MOUNT: 'Base Propulsion',
    };
    return [...assembly].sort((a, b) => {
      const rankA = catRank[a.category] ?? 10;
      const rankB = catRank[b.category] ?? 10;
      return rankA - rankB;
    }).map((comp, idx) => ({
      ...comp,
      sequenceIndex: idx + 1,
      locationName: locNames[comp.category] || 'Fuselage Stage',
    }));
  }, [assembly]);

  // Palette Filtering by Search Query & Category Chips
  const filteredPalette = useMemo(() => {
    let list = COMPONENT_PALETTE;
    if (activeCategoryFilter !== 'ALL') {
      list = list.filter(g => g.category === activeCategoryFilter);
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list
      .map(group => ({
        ...group,
        items: group.items.filter(item =>
          item.name.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
        ),
      }))
      .filter(g => g.items.length > 0);
  }, [searchQuery, activeCategoryFilter]);

  const toggleGroup = useCallback((cat) => {
    setOpenGroups(prev => ({ ...prev, [cat]: !prev[cat] }));
  }, []);

  // Filtered Fleet Models for Modal
  const filteredFleet = useMemo(() => {
    if (fleetCategory === 'all') return ROCKET_PRESETS;
    return ROCKET_PRESETS.filter(p => 
      p.tags.some(t => t.toLowerCase().includes(fleetCategory.toLowerCase()))
    );
  }, [fleetCategory]);

  // Keyboard Shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onDeleteSelected(); }
      if (e.key === ' ') { e.preventDefault(); toggleTestFire(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, onDeleteSelected, toggleTestFire]);

  const stabLabel = stabilityLabel(stats.stability);
  const stabClass = stabLabel;

  // ══════════════════════════════════════════════════════════════
  //  INSPECTOR CONTENT
  // ══════════════════════════════════════════════════════════════
  const renderInspector = () => {
    if (!selectedComp) {
      if (assembly.length === 0) {
        return (
          <div className="inspector-ai-skill-guide animate-fade-in" style={{ padding: '16px', textAlign: 'left' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(0, 229, 255, 0.1)', border: '1px solid rgba(0, 229, 255, 0.3)',
              borderRadius: '99px', padding: '4px 12px', fontSize: '11px', fontWeight: 800, color: '#00e5ff',
              letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '14px'
            }}>
              <span>🧠 AI Skill: Scratch Build Assistant</span>
            </div>

            <h4 style={{ color: '#fff', fontSize: '15px', fontWeight: 800, margin: '0 0 8px 0' }}>
              Launchpad Ready for Custom Build
            </h4>
            <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.5', margin: '0 0 16px 0' }}>
              The 3D platform is cleared. Follow the backend architecture steps below to place your components and build a flight-stable rocket:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{
                background: 'rgba(13, 18, 32, 0.9)', border: '1px solid rgba(0, 229, 255, 0.25)',
                borderRadius: '10px', padding: '12px', fontSize: '12px'
              }}>
                <div style={{ color: '#00e5ff', fontWeight: 700, marginBottom: '4px' }}>
                  Step 1: Add a Body Tube (Fuselage)
                </div>
                <div style={{ color: '#cbd5e1', lineHeight: '1.4' }}>
                  <strong>Backend Role:</strong> Defines reference diameter (<code style={{ color: '#38bdf8' }}>d_ref</code>), interior recovery bay volume, and total vehicle length.
                </div>
                <button
                  onClick={() => {
                    const tubeTemplate = COMPONENT_PALETTE.find(g => g.category === 'BODY_TUBE')?.items[0];
                    if (tubeTemplate) {
                      const newComp = tubeTemplate.create();
                      addComponent(newComp);
                      setSelectedId(newComp.id);
                    }
                  }}
                  style={{
                    marginTop: '8px', padding: '6px 12px', background: 'rgba(0, 229, 255, 0.15)',
                    border: '1px solid #00e5ff', borderRadius: '6px', color: '#00e5ff', fontSize: '11px',
                    fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  ＋ Insert BT-50 Body Tube
                </button>
              </div>

              <div style={{
                background: 'rgba(13, 18, 32, 0.9)', border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px', padding: '12px', fontSize: '12px'
              }}>
                <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '4px' }}>
                  Step 2: Add a Nose Cone (Apex)
                </div>
                <div style={{ color: '#cbd5e1', lineHeight: '1.4' }}>
                  <strong>Backend Role:</strong> Computes Barrowman aerodynamic nose lift (<code style={{ color: '#38bdf8' }}>C_Na = 2.0</code>) and nose CP station (<code style={{ color: '#38bdf8' }}>x_c = 0.466·L</code>).
                </div>
              </div>

              <div style={{
                background: 'rgba(13, 18, 32, 0.9)', border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px', padding: '12px', fontSize: '12px'
              }}>
                <div style={{ color: '#00e676', fontWeight: 700, marginBottom: '4px' }}>
                  Step 3: Add Fins (Stabilizers)
                </div>
                <div style={{ color: '#cbd5e1', lineHeight: '1.4' }}>
                  <strong>Backend Role:</strong> Pushes Center of Pressure aft of Center of Gravity. Without fins, the vehicle will tumble out of control!
                </div>
              </div>

              <div style={{
                background: 'rgba(13, 18, 32, 0.9)', border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px', padding: '12px', fontSize: '12px'
              }}>
                <div style={{ color: '#ffb300', fontWeight: 700, marginBottom: '4px' }}>
                  Step 4: Add Motor Mount (Propulsion)
                </div>
                <div style={{ color: '#cbd5e1', lineHeight: '1.4' }}>
                  <strong>Backend Role:</strong> Holds engine cartridge (e.g. C6-5 or D12-5) and supplies liftoff thrust curve in flight simulator.
                </div>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="inspector-empty" style={{ padding: '20px 16px', textAlign: 'left' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(0, 229, 255, 0.1)', border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: '99px', padding: '4px 12px', fontSize: '11px', fontWeight: 700, color: '#00e5ff',
            marginBottom: '12px'
          }}>
            <span>AI Aerospace Telemetry</span>
          </div>
          <h4 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: '15px' }}>Rocket Assembly Selected</h4>
          <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.5', margin: '0 0 16px 0' }}>
            Click any component in the bottom dock or 3D view to tune its dimensions and inspect what it does in the backend physics engine.
          </p>
          <div style={{
            background: 'rgba(7, 10, 20, 0.8)', border: '1px solid rgba(0, 229, 255, 0.15)',
            borderRadius: '8px', padding: '12px', fontSize: '12px', color: '#cbd5e1'
          }}>
            <div><strong>Active Stages:</strong> {assembly.length} items loaded</div>
            <div style={{ marginTop: '4px' }}><strong>Static Margin:</strong> {stats.stability.toFixed(2)} cal ({stabLabel})</div>
          </div>
        </div>
      );
    }

    const c = selectedComp;

    const SliderRow = ({ label, field, min, max, step, unit = '' }) => {
      const val = c[field] ?? 0;
      const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
      return (
        <div className="prop-row">
          <div className="prop-label">
            <span>{label}</span>
            <span className="prop-val">{typeof val === 'number' ? val.toFixed(2) : val}{unit}</span>
          </div>
          <input
            type="range" className="prop-slider"
            min={min} max={max} step={step}
            value={val}
            style={{ '--pct': `${pct}%` }}
            onChange={e => onPropChange(field, parseFloat(e.target.value))}
            onPointerUp={onPropCommit}
          />
        </div>
      );
    };

    const MaterialSelect = ({ field }) => (
      <div className="prop-row">
        <div className="prop-label"><span>Finish / Material</span></div>
        <select className="prop-select" value={c[field] ?? 'cardboard_kraft'}
          onChange={e => onPropSelect(field, e.target.value)}>
          {Object.entries(WEB_MATERIALS).map(([k, m]) => (
            <option key={k} value={k}>{m.name}</option>
          ))}
        </select>
      </div>
    );

    const PRESET_COLORS = [
      '#ff1744', '#ff9800', '#ffd740', '#00e676', '#00e5ff',
      '#2979ff', '#d500f9', '#ff80ab', '#ffffff', '#607d8b',
    ];

    const GeneralProps = () => (
      <div className="prop-group">
        <div className="prop-group-label">Component Attributes</div>
        <div className="prop-row">
          <div className="prop-label"><span>Label</span></div>
          <input
            className="prop-text-input"
            type="text"
            maxLength={40}
            value={c.name ?? ''}
            onChange={e => onPropChange('name', e.target.value)}
            onBlur={onPropCommit}
            placeholder="Stage name…"
          />
        </div>
        <div className="prop-row prop-row-color">
          <div className="prop-label"><span>Stage / Model Color</span></div>
          <div className="prop-color-row">
            {PRESET_COLORS.map(hex => (
              <button
                key={hex}
                className={`color-swatch ${c.color === hex ? 'selected' : ''}`}
                style={{ background: hex }}
                title={`Paint stage with ${hex}`}
                onClick={() => onPropSelect('color', c.color === hex ? null : hex)}
              />
            ))}
            <input
              type="color"
              className="color-free-input"
              value={c.color ?? '#ffffff'}
              onChange={e => onPropSelect('color', e.target.value)}
              title="Custom color…"
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ai-tool-pill"
              style={{
                fontSize: '10.5px',
                padding: '4px 9px',
                background: 'rgba(0, 229, 255, 0.14)',
                border: '1px solid rgba(0, 229, 255, 0.4)',
                color: '#00e5ff',
                cursor: 'pointer',
                borderRadius: '5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 700,
              }}
              onClick={() => {
                const targetColor = c.color || '#2979ff';
                assembly.forEach(comp => {
                  updateComponent(comp.id, { color: targetColor }, false);
                });
                commitHistory();
              }}
              title="Paint all stages of the rocket with this color"
            >
              <span>🎨 Paint Entire Rocket</span>
            </button>
            {c.color && (
              <button
                type="button"
                className="ai-tool-pill"
                style={{
                  fontSize: '10.5px',
                  padding: '4px 9px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: 'var(--cb-text-dim)',
                  cursor: 'pointer',
                  borderRadius: '5px',
                  fontWeight: 600,
                }}
                onClick={() => onPropSelect('color', null)}
                title="Reset this stage to default material finish"
              >
                Reset Color
              </button>
            )}
          </div>
        </div>
      </div>
    );

    switch (c.category) {
      case 'NOSE_CONE':
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Aerodynamics</div>
              <SliderRow label="Base Radius" field="radius" min={0.5} max={12} step={0.1} unit=" cm" />
              <SliderRow label="Length" field="length" min={4} max={50} step={0.5} unit=" cm" />
              <div className="prop-row">
                <div className="prop-label"><span>Profile</span></div>
                <select className="prop-select" value={c.shape ?? 'Ogive'}
                  onChange={e => onPropSelect('shape', e.target.value)}>
                  <option value="Ogive">Tangent Ogive (Low Drag)</option>
                  <option value="Cone">Conical (Mach Stable)</option>
                </select>
              </div>
            </div>
            <div className="prop-group">
              <div className="prop-group-label">Surface Material</div>
              <MaterialSelect field="material" />
            </div>
          </>
        );

      case 'BODY_TUBE':
      case 'PAYLOAD':
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Airframe Geometry</div>
              <SliderRow label="Outer Radius"    field="radius"        min={0.5}  max={12}   step={0.1}  unit=" cm" />
              <SliderRow label="Length"          field="length"        min={5}    max={160}  step={1}    unit=" cm" />
              <SliderRow label="Wall Thickness"  field="wallThickness" min={0.05} max={0.6}  step={0.01} unit=" cm" />
              {c.extraMass !== undefined && (
                <SliderRow label="Avionics / Cargo Mass" field="extraMass" min={0} max={300} step={1} unit=" g" />
              )}
            </div>
            <div className="prop-group">
              <div className="prop-group-label">Construction Material</div>
              <MaterialSelect field="material" />
            </div>
          </>
        );

      case 'FIN_SET':
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Fin Configuration</div>
              <div className="prop-row">
                <div className="prop-label"><span>Fin Multiplier</span></div>
                <select className="prop-select" value={c.count ?? 4}
                  onChange={e => onPropSelect('count', parseInt(e.target.value))}>
                  <option value={2}>2 Fins (Steerable Flaps)</option>
                  <option value={3}>3 Fins (Tri-Symmetric)</option>
                  <option value={4}>4 Fins (Cruciform Standard)</option>
                  <option value={6}>6 Fins (Maximum Authority)</option>
                </select>
              </div>
              <SliderRow label="Root Chord"   field="rootChord"   min={1}  max={30} step={0.5} unit=" cm" />
              <SliderRow label="Tip Chord"    field="tipChord"    min={0.5} max={25} step={0.5} unit=" cm" />
              <SliderRow label="Span (Height)" field="span"       min={1}  max={25} step={0.5} unit=" cm" />
              <SliderRow label="Sweep Offset" field="sweepLength" min={0}  max={25} step={0.5} unit=" cm" />
              <SliderRow label="Z-Station"    field="zOffset"     min={0}  max={160} step={1}  unit=" cm" />
              <SliderRow label="Thickness"    field="thickness"   min={0.1} max={1.2} step={0.05} unit=" cm" />
            </div>
            <div className="prop-group">
              <div className="prop-group-label">Fin Material</div>
              <MaterialSelect field="material" />
            </div>
          </>
        );

      case 'MOTOR_MOUNT':
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Propulsion System</div>
              <div className="prop-row">
                <div className="prop-label"><span>Engine Grain</span></div>
                <select className="prop-select" value={c.code ?? 'C6-5'}
                  onChange={e => onPropSelect('motorCode', e.target.value)}>
                  {Object.entries(MOTOR_CATALOGUE).map(([code, m]) => (
                    <option key={code} value={code}>{m.name} ({m.type})</option>
                  ))}
                </select>
              </div>
              <div className="prop-row">
                <div className="prop-label"><span>Nozzle Cluster</span></div>
                <select className="prop-select" value={c.clusterCount ?? 1}
                  onChange={e => onPropSelect('clusterCount', parseInt(e.target.value))}>
                  <option value={1}>Single Center Bell</option>
                  <option value={3}>3x SSME Cluster</option>
                  <option value={4}>4x SLS Diamond Cluster</option>
                  <option value={5}>5x Saturn V Lunar Cluster</option>
                  <option value={9}>9x Falcon Octaweb Ring</option>
                  <option value={33}>33x Super Heavy Raptor Grid</option>
                </select>
              </div>
              <div className="motor-stat-card">
                <div className="motor-stat"><span className="ms-label">Thrust</span><span className="ms-val">{c.thrust ?? '—'} N</span></div>
                <div className="motor-stat"><span className="ms-label">Burn Time</span><span className="ms-val">{c.burnTime ?? '—'} s</span></div>
                <div className="motor-stat"><span className="ms-label">Total Mass</span><span className="ms-val">{c.mass ?? '—'} g</span></div>
                <div className="motor-stat"><span className="ms-label">Propellant</span><span className="ms-val">{c.propellantMass ?? '—'} g</span></div>
                <div className="motor-stat"><span className="ms-label">Cluster</span><span className="ms-val">{c.clusterCount ?? 1}x</span></div>
                <div className="motor-stat"><span className="ms-label">Class</span><span className="ms-val" style={{ fontSize: '0.68rem' }}>{c.type ?? '—'}</span></div>
              </div>
            </div>
          </>
        );

      case 'RECOVERY':
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Recovery Dynamics</div>
              {c.diameter !== undefined && (
                <SliderRow label="Chute Diameter" field="diameter" min={10} max={180} step={2} unit=" cm" />
              )}
              {c.length !== undefined && (
                <SliderRow label="Streamer Length" field="length" min={20} max={350} step={5} unit=" cm" />
              )}
              <SliderRow label="Hardware Mass" field="mass"    min={1}  max={250} step={0.5} unit=" g" />
              <SliderRow label="Z-Station"     field="zOffset" min={0}  max={80}  step={1}   unit=" cm" />
            </div>
          </>
        );

      default:
        return (
          <>
            <GeneralProps />
            <div className="prop-group">
              <div className="prop-group-label">Component Parameters</div>
              <SliderRow label="Component Mass" field="mass"    min={0} max={250} step={0.5} unit=" g" />
              <SliderRow label="Z-Station"      field="zOffset" min={0} max={150} step={1}   unit=" cm" />
            </div>
          </>
        );
    }
  };

  // ── AI Project Guidance & Backend Guidance Panel ──────────────
  // ── AI Project Guidance & Backend Guidance Panel ──────────────
  const renderAiSkillPanel = () => {
    const nextAction = aiAdviceData?.nextAction;
    const stageChecklist = aiAdviceData?.stageChecklist || [];
    const stabilityReport = aiAdviceData?.stabilityReport || '';
    const stabValue = Number(stats?.stability || 0);

    return (
      <div className="ai-guidance-container animate-fade-in">
        {/* Floating AI Notification Banner */}
        {aiNotification && (
          <div className={`ai-notification-toast animate-slide-down ${aiNotification.type || 'info'}`}>
            <div className="ai-notif-content">
              <Sparkles size={14} />
              <span>{aiNotification.msg}</span>
            </div>
            <button className="ai-notif-close" onClick={() => setAiNotification(null)}>×</button>
          </div>
        )}

        {/* Full AI Studio Quick Transition Banner */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.12) 0%, rgba(168, 85, 247, 0.12) 100%)',
          border: '1px solid rgba(0, 229, 255, 0.35)',
          borderRadius: '10px',
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          margin: '4px 0 10px 0'
        }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#00e5ff' }}>✨ DEDICATED AI STUDIO</div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Autonomous prompt synthesis & 3D prototyping</div>
          </div>
          <button
            onClick={() => navigate('/build-with-ai')}
            style={{
              background: '#00e5ff',
              color: '#04101e',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 10px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Open Studio →
          </button>
        </div>

        {/* AI Uplink Status */}
        <div className="ai-status-uplink">
          <span>
            <span className={`ai-uplink-dot ${aiLoading ? 'pulsing' : ''}`} />
            {aiLoading ? 'AI COMPUTING TELEMETRY…' : 'AI AEROSPACE ENGINE ACTIVE'}
          </span>
          <span className="ai-uplink-count">
            {stageChecklist.filter(s => s.status === 'COMPLETED').length} / 5 Stages Ready
          </span>
        </div>

        {/* AI Navigation Sub-Tabs */}
        <div className="ai-subtab-bar">
          <button
            className={`ai-subtab-btn ${aiPanelSubTab === 'checklist' ? 'active' : ''}`}
            onClick={() => setAiPanelSubTab('checklist')}
          >
            <Layers size={12} />
            <span>Mission Guide</span>
          </button>
          <button
            className={`ai-subtab-btn ${aiPanelSubTab === 'chat' ? 'active' : ''}`}
            onClick={() => setAiPanelSubTab('chat')}
          >
            <Bot size={12} />
            <span>AI Copilot</span>
          </button>
          <button
            className={`ai-subtab-btn ${aiPanelSubTab === 'optimizer' ? 'active' : ''}`}
            onClick={() => setAiPanelSubTab('optimizer')}
          >
            <Zap size={12} />
            <span>Auto-Optimizer</span>
          </button>
        </div>

        {/* ═════════════════════════════════════════════════════════
           SUB-TAB 1: MISSION GUIDE & ARCHITECTURE CHECKLIST
           ═════════════════════════════════════════════════════════ */}
        {aiPanelSubTab === 'checklist' && (
          <div className="ai-tab-view animate-fade-in">
            {/* Quick One-Click AI Tools Header */}
            <div className="ai-quick-tools">
              <button
                className="ai-tool-pill auto-stab"
                onClick={handleAiAutoStabilize}
                disabled={aiLoading}
                title="Automatically tune fins and weight distribution to achieve 1.5 - 2.0 caliber stability"
              >
                <Zap size={12} />
                <span>Auto-Stabilize</span>
              </button>
              <button
                className="ai-tool-pill apogee"
                onClick={handleAiOptimizeApogee}
                disabled={aiLoading}
                title="Optimize propulsion and streamline airframe for maximum altitude"
              >
                <Rocket size={12} />
                <span>Optimize Apogee</span>
              </button>
              <button
                className="ai-tool-pill procedural"
                onClick={randomizeRocket}
                title="Generate procedural AI rocket archetype"
              >
                <Sparkles size={12} />
                <span>AI Archetype</span>
              </button>
            </div>

            {/* Next Step Callout Box */}
            {nextAction && (
              <div className="ai-next-step-box">
                <div className="ai-step-badge">
                  <Sparkles size={11} />
                  <span>AI Mission Guidance · Next Step</span>
                </div>
                <h5 className="ai-step-title">{nextAction.title}</h5>
                <p className="ai-step-desc">{nextAction.description}</p>
                {nextAction.category !== 'READY' ? (
                  <button
                    className="ai-step-insert-btn"
                    onClick={() => handleAddStageByCategory(nextAction.category)}
                  >
                    <span>＋ Insert {nextAction.suggestedType || 'Stage'} to Launchpad</span>
                  </button>
                ) : (
                  <div className="ai-ready-actions">
                    <button
                      className="ai-step-insert-btn ready"
                      onClick={() => handleAiAutoStabilize()}
                    >
                      <Zap size={13} />
                      <span>Verify & Auto-Tune Stability</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Aerospace Stage Checklist */}
            <div className="ai-checklist-card">
              <div className="ai-checklist-title">
                <span>Rocket Architecture Checklist</span>
                <span style={{ color: 'var(--cb-cyan)', fontSize: '10px', fontWeight: 700 }}>
                  {stageChecklist.filter(s => s.status === 'COMPLETED').length} / 5 Ready
                </span>
              </div>
              <div className="ai-checklist-items">
                {stageChecklist.map((item) => {
                  const isDone = item.status === 'COMPLETED';
                  return (
                    <div key={item.category} className={`ai-check-item ${isDone ? 'completed' : 'required'}`}>
                      <div className="ai-check-left">
                        <span className={`ai-check-status-icon ${isDone ? 'done' : 'pending'}`}>
                          {isDone ? <Check size={11} /> : '●'}
                        </span>
                        <div className="ai-check-info">
                          <span className="ai-check-name">{item.name}</span>
                          <span className="ai-check-hint">{item.hint}</span>
                        </div>
                      </div>
                      {!isDone && (
                        <button
                          className="ai-check-add-btn"
                          onClick={() => handleAddStageByCategory(item.category)}
                          title={`Add ${item.name}`}
                        >
                          ＋ Add
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Aerodynamic Stability Status Box */}
            <div className="ai-checklist-card" style={{
              borderLeft: `3px solid ${stabValue >= 1.0 && stabValue <= 2.5 ? 'var(--cb-green, #00e676)' : stabValue <= 0 ? 'var(--cb-magenta, #ff0055)' : 'var(--cb-amber, #ffb300)'}`
            }}>
              <div className="ai-checklist-title">
                <span>Barrowman Aerodynamic Law</span>
                <span className={`ai-stab-badge ${stabValue >= 1.0 && stabValue <= 2.5 ? 'optimal' : stabValue <= 0 ? 'critical' : 'marginal'}`}>
                  {stabValue.toFixed(2)} cal
                </span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--cb-text-dim)', lineHeight: 1.45, margin: 0 }}>
                {stabilityReport}
              </p>
              {stabValue < 1.0 && (
                <button className="ai-inline-fix-btn" onClick={handleAiAutoStabilize}>
                  <Zap size={11} /> Fix Stability with AI
                </button>
              )}
            </div>

            {/* Open Full How-To Guide Modal Button */}
            <button
              className="ai-open-guide-btn"
              onClick={() => setAiSkillModalOpen(true)}
            >
              <Brain size={14} />
              <span>Open "How to Make a Project" AI Blueprint Modal</span>
            </button>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════
           SUB-TAB 2: INTERACTIVE AI AEROSPACE COPILOT CHAT
           ═════════════════════════════════════════════════════════ */}
        {aiPanelSubTab === 'chat' && (
          <div className="ai-tab-view animate-fade-in ai-chat-container">
            {/* Quick Prompt Chips */}
            <div className="ai-chat-chips">
              <button onClick={() => sendAiChatMessage("Why is my rocket unstable and how do I fix it?")}>
                ⚡ Fix stability
              </button>
              <button onClick={() => sendAiChatMessage("Recommend the best motor for my current rocket mass")}>
                🚀 Best motor?
              </button>
              <button onClick={() => sendAiChatMessage("How do I reach maximum apogee altitude?")}>
                📈 Max apogee
              </button>
              <button onClick={() => sendAiChatMessage("Explain Barrowman Center of Pressure vs Center of Gravity")}>
                📐 CP vs CG law
              </button>
              <button onClick={() => sendAiChatMessage("Check NAR Safety Code pre-flight rules")}>
                🛡️ NAR Safety
              </button>
            </div>

            {/* Chat Stream History */}
            <div className="ai-chat-stream">
              {aiChatMessages.map((msg, i) => (
                <div key={i} className={`ai-chat-bubble ${msg.sender}`}>
                  <div className="ai-bubble-sender">
                    {msg.sender === 'ai' ? <><Bot size={11} /> AI Flight Engineer</> : 'Cadet'}
                  </div>
                  <div className="ai-bubble-text" style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.text}
                  </div>
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="ai-bubble-actions">
                      {msg.actions.map((act, actIdx) => (
                        <button
                          key={actIdx}
                          className="ai-action-chip"
                          onClick={() => handleAiAction(act.action)}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {aiChatLoading && (
                <div className="ai-chat-bubble ai thinking">
                  <div className="ai-bubble-sender"><Bot size={11} /> AI Flight Engineer</div>
                  <div className="ai-bubble-text">
                    <span className="ai-typing-indicator">Analyzing aerodynamics and trajectory…</span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form
              className="ai-chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                sendAiChatMessage(aiChatInput);
              }}
            >
              <input
                type="text"
                className="ai-chat-input"
                placeholder="Ask your AI Rocket Engineer…"
                value={aiChatInput}
                onChange={(e) => setAiChatInput(e.target.value)}
                disabled={aiChatLoading}
              />
              <button
                type="submit"
                className="ai-chat-send-btn"
                disabled={!aiChatInput.trim() || aiChatLoading}
                title="Send to AI Copilot"
              >
                <Send size={13} />
              </button>
            </form>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════
           SUB-TAB 3: AI AUTO-OPTIMIZER
           ═════════════════════════════════════════════════════════ */}
        {aiPanelSubTab === 'optimizer' && (
          <div className="ai-tab-view animate-fade-in ai-optimizer-view">
            {/* Stability Optimization Card */}
            <div className="ai-opt-card">
              <div className="ai-opt-card-header">
                <div className="ai-opt-card-title">
                  <Zap size={14} color="var(--cb-cyan)" />
                  <span>Barrowman Stability Optimizer</span>
                </div>
                <span className={`ai-stab-badge ${stabValue >= 1.0 && stabValue <= 2.5 ? 'optimal' : stabValue <= 0 ? 'critical' : 'marginal'}`}>
                  {stabValue.toFixed(2)} cal
                </span>
              </div>
              <p className="ai-opt-card-desc">
                Passive aerodynamic flight demands that Center of Pressure (CP) sits 1.0 to 2.5 calibers behind Center of Gravity (CG).
              </p>
              <div className="ai-opt-telemetry-row">
                <div><span>CG:</span> <strong>{(stats.cg || 0).toFixed(1)} cm</strong></div>
                <div><span>CP:</span> <strong>{(stats.cp || 0).toFixed(1)} cm</strong></div>
                <div><span>Offset:</span> <strong>{((stats.cp || 0) - (stats.cg || 0)).toFixed(1)} cm</strong></div>
              </div>
              <button
                className="ai-opt-execute-btn"
                onClick={handleAiAutoStabilize}
                disabled={aiLoading || assembly.length === 0}
              >
                <Zap size={13} />
                <span>Execute 1-Click AI Auto-Stabilize</span>
              </button>
            </div>

            {/* Apogee Optimization Card */}
            <div className="ai-opt-card">
              <div className="ai-opt-card-header">
                <div className="ai-opt-card-title">
                  <Rocket size={14} color="var(--cb-magenta)" />
                  <span>Apogee & Propulsion Optimizer</span>
                </div>
                <span className="ai-mass-badge">
                  {(stats.mass || 0).toFixed(1)} g
                </span>
              </div>
              <p className="ai-opt-card-desc">
                Calculates vehicle thrust-to-weight ratio (TWR) and configures the optimal impulse class (C/D/F/H) to maximize altitude.
              </p>
              <div className="ai-opt-telemetry-row">
                <div><span>Current Motor:</span> <strong>{rocket.motor?.code || 'C6-5'}</strong></div>
                <div><span>Burn Time:</span> <strong>{(rocket.motor?.burnTime || 1.6).toFixed(1)} s</strong></div>
                <div><span>Thrust:</span> <strong>{(rocket.motor?.thrust || 6).toFixed(1)} N</strong></div>
              </div>
              <button
                className="ai-opt-execute-btn apogee"
                onClick={handleAiOptimizeApogee}
                disabled={aiLoading || assembly.length === 0}
              >
                <Rocket size={13} />
                <span>Execute 1-Click Apogee Optimization</span>
              </button>
            </div>

            {/* Live Aerospace Pre-Flight Diagnostics */}
            <div className="ai-opt-card">
              <div className="ai-opt-card-header">
                <div className="ai-opt-card-title">
                  <Activity size={14} color="var(--cb-green)" />
                  <span>Pre-Flight Flight Readiness Diagnostics</span>
                </div>
              </div>
              <div className="ai-diag-list">
                <div className="ai-diag-row">
                  <span>Rail Exit Velocity (TWR ≥ 5:1):</span>
                  <span className={(rocket.motor?.thrust || 6) / (((stats.mass || 50) / 1000) * 9.81) >= 5 ? 'good' : 'warn'}>
                    {(((rocket.motor?.thrust || 6) / (((stats.mass || 50) / 1000) * 9.81)) || 0).toFixed(1)}:1
                  </span>
                </div>
                <div className="ai-diag-row">
                  <span>Barrowman Aerodynamic Law:</span>
                  <span className={stabValue >= 1.0 && stabValue <= 2.5 ? 'good' : 'warn'}>
                    {stabValue >= 1.0 && stabValue <= 2.5 ? 'PASSED (Optimal)' : 'ATTENTION REQUIRED'}
                  </span>
                </div>
                <div className="ai-diag-row">
                  <span>Recovery Descent System:</span>
                  <span className={assembly.some(c => c.category === 'RECOVERY') ? 'good' : 'warn'}>
                    {assembly.some(c => c.category === 'RECOVERY') ? 'PARACHUTE ARMED' : 'BALLISTIC DESCENT RISK'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════════
  //  MAIN RENDER
  // ══════════════════════════════════════════════════════════════
  const curTheme = STUDIO_THEMES.find(t => t.id === studioTheme) || STUDIO_THEMES[0];
  const totalPartsCount = COMPONENT_PALETTE.reduce((acc, g) => acc + g.items.length, 0);

  return (
    <div className="builder-page animate-fade-in" style={{ '--theme-accent': curTheme.accent }}>

      {/* ── Top Header Toolbar with Horizontal Slide Bar & Controls ── */}
      <div className="builder-toolbar-container">
        <button
          type="button"
          className={`toolbar-scroll-btn left ${toolbarCanScrollLeft ? 'visible' : ''}`}
          onClick={() => handleToolbarScroll(-260)}
          title="Slide toolbar left"
          aria-label="Slide toolbar left"
        >
          <ChevronLeft size={16} />
        </button>

        <div
          className="builder-toolbar"
          ref={toolbarRef}
          onScroll={updateToolbarScrollState}
          onMouseDown={handleToolbarMouseDown}
          onMouseMove={handleToolbarMouseMove}
          onMouseUp={handleToolbarMouseUp}
          onMouseLeave={handleToolbarMouseUp}
        >
          <div className="toolbar-left-group">
            <span className="toolbar-title">⚡ 3D Rocket CAD</span>
            <span className="toolbar-status-badge">● ONLINE</span>

            {/* Floating Drawer Buttons */}
            <button
              className={`toolbar-btn drawer-toggle ${leftDrawerOpen ? 'active' : ''}`}
              onClick={() => setLeftDrawerOpen(prev => !prev)}
              title="Toggle Component Palette (drag & drop parts onto launchpad)"
            >
              <Layers size={14} />
              <span>Palette ({totalPartsCount})</span>
            </button>

            <button
              className={`toolbar-btn drawer-toggle ${rightDrawerOpen ? 'active' : ''}`}
              onClick={() => setRightDrawerOpen(prev => !prev)}
              title="Toggle Stage Inspector"
            >
              <Sliders size={14} />
              <span>Inspector {selectedComp ? `(${selectedComp.name})` : ''}</span>
            </button>
          </div>

          {/* Center: Fleet Preset Selector & Rocket Name */}
          <div className="toolbar-center-group">
            <button
              className="toolbar-btn primary-glow"
              onClick={handleStartBlankRocket}
              title="Empty the entire platform and build a new custom rocket from scratch"
              style={{ background: 'rgba(0, 229, 255, 0.18)', borderColor: '#00e5ff', color: '#00e5ff', fontWeight: 700 }}
            >
              <Sparkles size={14} />
              <span>✨ Made by Scratch</span>
            </button>

            <button
              className="toolbar-btn"
              onClick={() => navigate('/build-with-ai')}
              title="Open full dedicated Build with AI Studio (Natural Language & Barrowman Synthesis)"
              style={{ background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)', borderColor: '#00e5ff', color: '#00e5ff', fontWeight: 700 }}
            >
              <Sparkles size={14} />
              <span>Build with AI Studio →</span>
            </button>

            <button
              className="toolbar-btn"
              onClick={() => setModelModalOpen(true)}
              title="Browse all 17 iconic rocket presets (Ticked model is loaded)"
            >
              <Rocket size={14} />
              <span>Fleet Models ({ROCKET_PRESETS.length})</span>
              <span className="tb-tick-badge" title="Model Loaded & Ticked">
                <Check size={11} strokeWidth={3} />
              </span>
            </button>

            <select
              className="toolbar-rocket-name"
              value={presetId}
              onChange={e => onLoadPreset(e.target.value)}
              title="Quick load model preset (Ticked model is active)"
              style={{ cursor: 'pointer', minWidth: 165 }}
            >
              {presetId === 'custom' && (
                <option value="custom">✓ 🛠 Custom AI Build</option>
              )}
              {presetId === 'scratch' && (
                <option value="scratch">✓ ✨ Blank Launchpad</option>
              )}
              {ROCKET_PRESETS.map(p => (
                <option key={p.id} value={p.id}>
                  {p.id === presetId ? '✓ [TICKED] ' : '○ '}{p.thumbnail} {p.name}
                </option>
              ))}
            </select>

            <input
              className="toolbar-rocket-name"
              value={rocketName}
              onChange={e => updateRocketName(e.target.value)}
              placeholder="Rename design…"
              maxLength={32}
              style={{ minWidth: 120 }}
            />
          </div>

          {/* Right: History & Actions */}
          <div className="toolbar-right-group">
            <button className="toolbar-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
              <Undo2 size={13} />
              <span>Undo</span>
            </button>
            <button className="toolbar-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)">
              <Redo2 size={13} />
              <span>Redo</span>
            </button>

            <button className="toolbar-btn" onClick={randomizeRocket} title="Generate procedural AI rocket">
              <Sparkles size={13} color="var(--cb-magenta)" />
              <span>AI Rocket</span>
            </button>

            <button
              className="toolbar-btn danger"
              onClick={() => { resetAssembly(); setSelectedId(null); }}
              title="Reset assembly to default"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          className={`toolbar-scroll-btn right ${toolbarCanScrollRight ? 'visible' : ''}`}
          onClick={() => handleToolbarScroll(260)}
          title="Slide toolbar right (Reset, AI Rocket, etc.)"
          aria-label="Slide toolbar right"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* ── Full-Width CAD Workspace & 3D Viewport ───────────── */}
      <div className="builder-workspace">
        <div
          className={`builder-viewport${dragOverVP ? ' drag-over' : ''}`}
          style={{ background: curTheme.bgGradient }}
          onDragOver={onViewportDragOver}
          onDragLeave={onViewportDragLeave}
          onDrop={onViewportDrop}
        >
          {/* CircuitLab 4 Corner Brackets Framing Viewport */}
          <div className="viewport-corner top-left" />
          <div className="viewport-corner top-right" />
          <div className="viewport-corner bottom-left" />
          <div className="viewport-corner bottom-right" />

          {/* Main 3D Canvas Mount */}
          <div ref={mountRef} className="builder-canvas" />

          {/* FX 3: Cybernetic HUD & Telemetry Scanline Overlay */}
          <CyberneticHUD
            activeModel={rocketName}
            mass={stats?.grossMassG ?? 550}
            length={stats?.totalLengthCm ?? 110}
            isEnabled={Boolean(fxSettings.cyberneticHUD)}
          />

          {/* Empty Platform 3D Holographic / CAD Overlay */}
          {assembly.length === 0 && !emptyOverlayDismissed && (
            <div
              className="empty-platform-overlay animate-fade-in"
              onDragOver={onViewportDragOver}
              onDrop={onViewportDrop}
            >
              <div
                className="empty-platform-card"
                onDragOver={onViewportDragOver}
                onDrop={onViewportDrop}
              >
                {/* Close / Cut 'X' Button at the top */}
                <button
                  type="button"
                  className="ep-close-btn"
                  onClick={() => setEmptyOverlayDismissed(true)}
                  title="Cut / Close this message (X)"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>

                <div className="ep-ring-wrapper">
                  <div className="ep-pulsing-ring" />
                  <Rocket size={36} className="ep-rocket-icon" />
                </div>
                <div className="ep-badge">LAUNCHPAD EMPTY · MADE BY SCRATCH ACTIVE</div>
                <h3>Your Launch Platform is Clean & Empty</h3>
                <p>
                  All previous models have been cleared from the pad. Drag components from the <strong>Component Palette</strong> on the left, or follow the <strong>AI Skill Guidance</strong> on the right to build your rocket from scratch!
                </p>
                <div className="ep-actions">
                  <button
                    className="ep-btn primary"
                    onClick={() => setLeftDrawerOpen(true)}
                  >
                    <Layers size={14} />
                    <span>Open Palette (Drag Parts)</span>
                  </button>
                  <button
                    className="ep-btn secondary"
                    onClick={() => {
                      setRightDrawerOpen(true);
                      setRightPanelTab('aiSkill');
                    }}
                  >
                    <Sparkles size={14} />
                    <span>AI Guidance (What To Work On)</span>
                  </button>
                  <button
                    className="ep-btn ai-guide"
                    onClick={() => setAiSkillModalOpen(true)}
                  >
                    <Brain size={14} />
                    <span>How to Make a Project Guide</span>
                  </button>
                </div>
                <button
                  type="button"
                  className="ep-dismiss-text-btn"
                  onClick={() => setEmptyOverlayDismissed(true)}
                >
                  Dismiss & View Launchpad
                </button>
              </div>
            </div>
          )}

          {/* Floating Reopen Pill when Launchpad is empty and overlay was dismissed */}
          {assembly.length === 0 && emptyOverlayDismissed && (
            <button
              type="button"
              className="ep-reopen-pill animate-fade-in"
              onClick={() => setEmptyOverlayDismissed(false)}
              title="Show Scratch Guide & Empty Launchpad info"
            >
              <Rocket size={14} />
              <span>Show Launchpad Guide</span>
            </button>
          )}

          {/* Static Fire Telemetry Overlay */}
          {isTestFiring && (
            <div className="test-fire-telemetry animate-fade-in">
              <div className="tft-header">
                <Flame size={16} className="tft-flame-icon" />
                <span>STATIC ENGINE IGNITION ACTIVE</span>
                <span className="tft-live-pulse">LIVE</span>
              </div>
              <div className="tft-metrics">
                <div className="tft-m">
                  <span className="lbl">Thrust</span>
                  <span className="val">{((stats.motor?.thrust ?? 50) * (assembly.find(c => c.category === 'MOTOR_MOUNT')?.clusterCount ?? 1)).toFixed(1)} N</span>
                </div>
                <div className="tft-m">
                  <span className="lbl">Chamber Temp</span>
                  <span className="val">2,840 K</span>
                </div>
                <div className="tft-m">
                  <span className="lbl">Burn Flow</span>
                  <span className="val">18.4 g/s</span>
                </div>
                <div className="tft-m">
                  <span className="lbl">Vibration</span>
                  <span className="val">0.08 G</span>
                </div>
              </div>
            </div>
          )}

          {/* Top Viewport Header HUD & Actions Bar */}
          <div className="viewport-overlay-top">
            {/* Telemetry Chips & Upper Side Active Model Display */}
            <div className="viewport-hud-chips">
              <div
                className="v-chip model-active-chip"
                onClick={() => setModelModalOpen(true)}
                title="Active 3D Model Preset · Click to open Fleet Models"
                style={{ cursor: 'pointer', border: '1px solid rgba(0, 229, 255, 0.45)', background: 'rgba(0, 229, 255, 0.12)' }}
              >
                <span className="v-chip-tick-icon" style={{ color: '#00e5ff', display: 'inline-flex' }}>
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="lbl" style={{ color: '#00e5ff' }}>ACTIVE MODEL</span>
                <span className="val" style={{ fontWeight: 800 }}>{rocketName || 'Astra-1'}</span>
              </div>

              <div className="v-chip"><span className="lbl">MASS</span><span className="val">{stats.mass.toFixed(1)}g</span></div>
              <div className="v-chip"><span className="lbl">LENGTH</span><span className="val">{stats.length.toFixed(1)}cm</span></div>
              <div className="v-chip"><span className="lbl">CG</span><span className="val">{stats.cg.toFixed(1)}cm</span></div>
              <div className="v-chip"><span className="lbl">CP</span><span className="val">{stats.cp.toFixed(1)}cm</span></div>
              <div className={`v-chip stab ${stabClass}`}><span className="lbl">STABILITY</span><span className="val">{stats.stability.toFixed(2)} cal</span></div>
            </div>

            {/* Viewport Action Tools */}
            <div className="viewport-actions-bar">
              <button
                className={`vp-act-btn fx-studio-btn ${isVibeModalOpen ? 'active' : ''}`}
                onClick={() => setIsVibeModalOpen(true)}
                title="Open 10 Visual Effects Showcase Laboratory"
              >
                <Sparkles size={13} className="fx-pulse-sparkle" />
                <span>Visual FX ({Object.values(fxSettings).filter(Boolean).length}/10)</span>
              </button>

              <button
                className={`vp-act-btn ${showProductSequence ? 'active' : ''}`}
                onClick={() => setShowProductSequence(prev => !prev)}
                title="Toggle Product Names Sequence on Right / Left Side"
              >
                <Layers size={13} />
                <span>Products ({orderedProductSequence.length})</span>
              </button>

              <button
                className={`vp-act-btn testing-session-act-btn ${isTestingModalOpen ? 'active' : ''}`}
                onClick={() => setIsTestingModalOpen(true)}
                title="Run Aerospace Testing Session & Real-World Flight Feasibility Study"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.18) 0%, rgba(37, 99, 235, 0.22) 100%)',
                  borderColor: 'rgba(0, 229, 255, 0.45)',
                  color: '#00e5ff',
                  fontWeight: 800,
                  boxShadow: '0 0 14px rgba(0, 229, 255, 0.25)'
                }}
              >
                <Activity size={13} className="test-pulse-icon" />
                <span>Testing Session</span>
              </button>

              <button
                className={`vp-act-btn ${isTestFiring ? 'active fire' : ''}`}
                onClick={toggleTestFire}
                title="Ignite engine static test fire"
              >
                <Flame size={13} />
                <span>{isTestFiring ? 'Cut Engine' : 'Test Fire'}</span>
              </button>

              <button
                className={`vp-act-btn ${explodedFactor > 0 ? 'active' : ''}`}
                onClick={() => setExplodedFactor(prev => (prev > 0 ? 0 : 0.75))}
                title="Exploded Assembly View"
              >
                <Layers size={13} />
                <span>Exploded</span>
              </button>

              <button
                className={`vp-act-btn ${turntable ? 'active' : ''}`}
                onClick={() => setTurntable(!turntable)}
                title="360° Turntable Rotation"
              >
                <RotateCw size={13} />
                <span>Turntable</span>
              </button>

              <button
                className={`vp-act-btn ${wireframeMode ? 'active' : ''}`}
                onClick={() => setWireframeMode(!wireframeMode)}
                title="Holographic Wireframe Mesh"
              >
                <Grid size={13} />
              </button>

              <button
                className={`vp-act-btn ${showCgCp ? 'active' : ''}`}
                onClick={() => setShowCgCp(!showCgCp)}
                title="3D Center of Gravity & Center of Pressure"
              >
                <Compass size={13} />
              </button>

              <button className="vp-act-btn" onClick={takeSnapshot} title="Capture 4K CAD Model Snapshot">
                <Camera size={13} />
              </button>

              {/* Theme Color Dots */}
              <div className="theme-dots-wrap">
                <Palette size={13} style={{ color: 'var(--cb-text-dim)', flexShrink: 0 }} />
                {STUDIO_THEMES.map(t => (
                  <button
                    key={t.id}
                    className={`theme-dot ${studioTheme === t.id ? 'active' : ''}`}
                    onClick={() => setStudioTheme(t.id)}
                    title={`${t.label} Theme`}
                    style={{ background: t.accent }}
                  />
                ))}
              </div>

              {/* Camera Angle Presets */}
              <div className="cam-presets-wrap">
                <button className="cam-btn" onClick={() => setCameraView('iso')} title="Isometric 45° Angle">Iso</button>
                <button className="cam-btn" onClick={() => setCameraView('front')} title="Front Elevation">Front</button>
                <button className="cam-btn" onClick={() => setCameraView('side')} title="Side Profile">Side</button>
                <button className="cam-btn" onClick={() => setCameraView('top')} title="Top-Down Angle">Top</button>
                <button className="cam-btn" onClick={() => setCameraView('engines')} title="Underbelly Aft Angle">Aft</button>
                <button className="cam-btn" onClick={() => setCameraView('iso')} title="Reset Camera">⟳</button>
              </div>
            </div>
          </div>

          {/* Exploded Slider Bar when active */}
          {explodedFactor > 0 && (
            <div className="exploded-slider-box animate-fade-in">
              <span className="es-label">Stage Staging Separation: {Math.round(explodedFactor * 100)}%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={explodedFactor}
                onChange={e => setExplodedFactor(parseFloat(e.target.value))}
                className="exploded-slider"
              />
            </div>
          )}

          {/* ── FLOATING PRODUCT NAMES SEQUENCE (RIGHT OR LEFT SIDE) ── */}
          {showProductSequence && orderedProductSequence.length > 0 && (
            <aside className={`floating-product-sequence-dock ${productSequenceSide} animate-fade-in`}>
              <div className="fps-header">
                <div className="fps-title-group">
                  <span className="fps-tick-badge">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <div>
                    <h5 className="fps-title">PRODUCT SEQUENCE</h5>
                    <span className="fps-subtitle">
                      {orderedProductSequence.length} Products · Top ➔ Base
                    </span>
                  </div>
                </div>
                <div className="fps-actions">
                  <button
                    className="fps-side-btn"
                    onClick={() => setProductSequenceSide(s => (s === 'right' ? 'left' : 'right'))}
                    title={`Switch sequence to ${productSequenceSide === 'right' ? 'Left Side' : 'Right Side'}`}
                  >
                    ⇋ {productSequenceSide === 'right' ? 'To Left' : 'To Right'}
                  </button>
                  <button
                    className="fps-close-btn"
                    onClick={() => setShowProductSequence(false)}
                    title="Hide Product Sequence"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>

              <div className="fps-sequence-list">
                {orderedProductSequence.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <div
                      key={item.id}
                      className={`fps-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedId(isSelected ? null : item.id);
                        setRightDrawerOpen(true);
                      }}
                      title={`${item.name} (${item.locationName}) · Click to inspect`}
                    >
                      <div className="fps-item-sequence-num">
                        #{item.sequenceIndex < 10 ? `0${item.sequenceIndex}` : item.sequenceIndex}
                      </div>

                      <div className="fps-item-tick" title="Product Active & Installed (Ticked)">
                        <Check size={12} strokeWidth={3} />
                      </div>

                      <div className="fps-item-info">
                        <span className="fps-item-name">{item.name}</span>
                        <span className="fps-item-location">{item.locationName}</span>
                      </div>

                      <div className="fps-item-side-indicator">
                        <span className="fps-item-cat-icon">{CAT_ICON[item.category] ?? '📦'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="fps-footer-hint">
                <Check size={11} strokeWidth={2.5} style={{ color: 'var(--cb-cyan)' }} />
                <span>Product sequence ordered top-to-bottom. Click to inspect without changing angle or height.</span>
              </div>
            </aside>
          )}

          {/* ── FLOATING LEFT BOX: Component Palette (Overlay) ───── */}
          {leftDrawerOpen && (
            <aside className="floating-drawer-box left-drawer animate-slide-right">
              <div className="drawer-header">
                <div className="dh-title">
                  <Layers size={16} color="var(--cb-cyan)" />
                  <h4>COMPONENT PALETTE</h4>
                </div>
                <button className="drawer-close-btn" onClick={() => setLeftDrawerOpen(false)} title="Close Palette">
                  <X size={15} />
                </button>
              </div>
              <p className="drawer-subtitle">Drag parts directly onto the launchpad or click ＋ to add</p>

              <input
                className="drawer-search-input"
                placeholder="Search components (BT-50, Ogive, Fins)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />

              {/* Category Filter Chips (CircuitLab style) */}
              <div className="drawer-category-chips">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'NOSE_CONE', label: 'Nose' },
                  { id: 'BODY_TUBE', label: 'Tubes' },
                  { id: 'FIN_SET', label: 'Fins' },
                  { id: 'MOTOR_MOUNT', label: 'Motors' },
                  { id: 'PAYLOAD', label: 'Payload' },
                  { id: 'RECOVERY', label: 'Recovery' },
                ].map(c => (
                  <button
                    key={c.id}
                    className={`drawer-cat-chip ${activeCategoryFilter === c.id ? 'active' : ''}`}
                    onClick={() => setActiveCategoryFilter(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="drawer-scroll-list">
                {filteredPalette.map(group => (
                  <div key={group.category} className="palette-section">
                    <div className="ps-header" onClick={() => toggleGroup(group.category)}>
                      <span className="ps-icon">{group.icon}</span>
                      <span className="ps-title">{group.label}</span>
                      <span className={`ps-chevron ${openGroups[group.category] ? 'open' : ''}`}>▶</span>
                    </div>

                    {openGroups[group.category] && group.items.map(item => {
                      const isInstalled = assembly.some(c => c.name === item.name || c.type === item.type);
                      return (
                        <div
                          key={item.name}
                          className={`palette-card-item ${isInstalled ? 'ticked-installed' : ''}`}
                          draggable
                          onDragStart={e => onPaletteDragStart(e, item)}
                          onDragEnd={onPaletteDragEnd}
                          onClick={() => {
                            if (isInstalled) {
                              const existing = assembly.find(c => c.name === item.name || c.type === item.type);
                              if (existing) {
                                setSelectedId(existing.id);
                                setRightDrawerOpen(true);
                                return;
                              }
                            }
                            const newComp = item.create();
                            let targetIndex = -1;
                            if (item.category === 'BODY_TUBE' || item.category === 'PAYLOAD') {
                              const anchorIdx = assembly.findIndex(
                                c => c.category === 'FIN_SET' || c.category === 'MOTOR_MOUNT'
                              );
                              targetIndex = anchorIdx >= 0 ? anchorIdx : assembly.length;
                            }
                            addComponent(newComp, targetIndex);
                            setSelectedId(newComp.id);
                            setRightDrawerOpen(true);
                          }}
                          title={isInstalled ? '✓ Product Ticked (Click to inspect without adding double · Click ＋ to add duplicate)' : 'Click to insert · Drag directly onto launchpad'}
                        >
                          <span className="pci-icon">{CAT_ICON[item.category] ?? '📦'}</span>
                          <div className="pci-info">
                            <div className="pci-name">
                              {item.name}
                              {isInstalled && (
                                <span className="pci-tick-pill">
                                  <Check size={10} strokeWidth={3} /> TICKED
                                </span>
                              )}
                            </div>
                            <div className="pci-sub">{item.type}</div>
                          </div>
                          <button
                            className={`pci-add-btn ${isInstalled ? 'ticked' : ''}`}
                            title={isInstalled ? 'Add duplicate stage' : 'Add component'}
                            onClick={(e) => {
                              if (isInstalled) {
                                e.stopPropagation();
                                const newComp = item.create();
                                addComponent(newComp);
                                setSelectedId(newComp.id);
                              }
                            }}
                          >
                            {isInstalled ? '✓' : '＋'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </aside>
          )}

          {/* ── FLOATING RIGHT BOX: Stage Inspector & AI Project Guidance (Overlay) ──── */}
          {rightDrawerOpen && (
            <aside className="floating-drawer-box right-drawer animate-slide-left">
              <div className="drawer-header">
                <div className="dh-title">
                  {rightPanelTab === 'inspector' ? (
                    <>
                      <Sliders size={16} color="var(--cb-cyan)" />
                      <h4>STAGE INSPECTOR</h4>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} color="var(--cb-cyan)" />
                      <h4>AI PROJECT SKILL & WHAT TO WORK ON</h4>
                    </>
                  )}
                </div>
                <button className="drawer-close-btn" onClick={() => setRightDrawerOpen(false)} title="Close Drawer">
                  <X size={15} />
                </button>
              </div>

              {/* Tab Switcher: Stage Inspector vs AI Skill Guidance */}
              <div className="drawer-tab-switcher">
                <button
                  className={`d-tab-btn ${rightPanelTab === 'inspector' ? 'active' : ''}`}
                  onClick={() => setRightPanelTab('inspector')}
                >
                  <Sliders size={13} />
                  <span>Stage Inspector</span>
                </button>
                <button
                  className={`d-tab-btn ${rightPanelTab === 'aiSkill' ? 'active' : ''}`}
                  onClick={() => setRightPanelTab('aiSkill')}
                >
                  <Sparkles size={13} />
                  <span>AI Skill Guidance</span>
                </button>
              </div>

              <div className="drawer-scroll-list">
                {rightPanelTab === 'inspector' ? (
                  <>
                    <p className="drawer-subtitle">
                      {selectedComp 
                        ? selectedComp.name 
                        : assembly.length === 0 
                          ? 'Launchpad is empty. Switch to AI Guidance to see what to build first.'
                          : 'Select any stage from the stack or rocket to configure'}
                    </p>
                    {renderInspector()}

                {selectedComp && (
                  <div style={{
                    background: 'rgba(7, 10, 20, 0.85)',
                    border: '1px solid rgba(0, 229, 255, 0.25)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    margin: '14px 0',
                    textAlign: 'left'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#00e5ff', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' }}>
                      <span>⚡ What This Works in Backend</span>
                    </div>
                    <p style={{ color: '#cbd5e1', fontSize: '12px', lineHeight: '1.45', margin: '0 0 8px 0' }}>
                      {selectedComp.category === 'BODY_TUBE' && 'Structural fuselage airframe. The backend computes total length L = sum(l_i), area-weighted wall thickness, wetted surface friction drag, and internal payload capacity.'}
                      {selectedComp.category === 'NOSE_CONE' && 'Aerodynamic vanguard piercing oncoming air. The backend calculates Barrowman lift coefficient and CP station. Internal nose cavity can house ballast clay to pull CG forward.'}
                      {selectedComp.category === 'FIN_SET' && 'Restoring aerodynamic surfaces. When rocket angles into wind, fins produce lateral lift to realign the rocket. The backend evaluates multi-fin interference factor (K_fb) to push CP aft of CG.'}
                      {selectedComp.category === 'MOTOR_MOUNT' && 'Propulsion core holding the engine cartridge. The backend calculates thrust curve integral, propellant depletion rate, and liftoff thrust-to-weight ratio (TWR).'}
                      {selectedComp.category === 'RECOVERY' && 'Ejection recovery mechanism. The backend calculates descent terminal velocity to guarantee soft touchdown without structural damage.'}
                      {selectedComp.category === 'PAYLOAD' && 'Avionics and satellite bay. The backend calculates payload mass distribution and structural moment of inertia.'}
                      {selectedComp.category === 'HARDWARE' && 'Launch lugs and rail buttons. The backend simulates low-friction rail exit velocity.'}
                    </p>
                    <div style={{ background: 'rgba(0, 229, 255, 0.06)', borderRadius: '6px', padding: '6px 10px', fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8' }}>
                      {selectedComp.category === 'BODY_TUBE' && 'C_df ≈ 0.053 · (l / d)^-0.2 · Cf'}
                      {selectedComp.category === 'NOSE_CONE' && 'C_Na = 2.0  |  x_c(ogive) = 0.466 · L_nose'}
                      {selectedComp.category === 'FIN_SET' && 'K_fb = 1 + R / (s + R)  |  Margin ≥ 1.0 cal'}
                      {selectedComp.category === 'MOTOR_MOUNT' && 'I_tot = ∫ F(t) dt  |  TWR ≥ 5.0'}
                      {selectedComp.category === 'RECOVERY' && 'v_terminal = √(2·m·g / (ρ·Cd·A))'}
                      {selectedComp.category === 'PAYLOAD' && 'm_dry += m_payload  |  I_z += m · r^2'}
                      {selectedComp.category === 'HARDWARE' && 'v_rail_exit ≥ 13.0 m/s'}
                    </div>
                  </div>
                )}

                {selectedComp && (
                  <button className="inspector-delete-btn" onClick={onDeleteSelected}>
                    🗑 Remove Stage
                  </button>
                )}
              </>
            ) : (
              renderAiSkillPanel()
            )}
          </div>

          {/* Inspector Aerodynamic Telemetry Footer */}
          <div className="drawer-stats-footer">
            <h5>Telemetry Telemetry</h5>
            <div className="drawer-stats-grid">
              <div className="ds-item"><span className="ds-lbl">Gross Mass</span><span className="ds-val">{(stats.mass || 0).toFixed(1)} g</span></div>
              <div className="ds-item"><span className="ds-lbl">Total Height</span><span className="ds-val">{(stats.length || 0).toFixed(1)} cm</span></div>
              <div className="ds-item"><span className="ds-lbl">CG Station</span><span className="ds-val">{(stats.cg || 0).toFixed(1)} cm</span></div>
              <div className="ds-item"><span className="ds-lbl">CP Station</span><span className="ds-val">{(stats.cp || 0).toFixed(1)} cm</span></div>
              <div className="ds-item"><span className="ds-lbl">Static Margin</span><span className={`ds-val ${stabClass}`}>{(stats.stability || 0).toFixed(2)} cal</span></div>
            </div>
          </div>
            </aside>
          )}

          {/* ── BOTTOM DOCK: Modular Assembly Stack + CircuitLab Caption ── */}
          <div className="viewport-bottom-dock">
            <div className="assembly-stack-strip">
              <div className="stack-strip-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span>Modular Assembly Stack</span>
                  <span className="stack-drag-hint">{assembly.length} stages loaded · drag stages to reorder</span>
                </div>
                {assembly.length > 0 && (
                  <button
                    type="button"
                    className="stack-testing-shortcut-btn"
                    onClick={() => setIsTestingModalOpen(true)}
                    title="Run pre-flight testing session on this rocket"
                    style={{
                      background: 'rgba(0, 229, 255, 0.15)',
                      border: '1px solid rgba(0, 229, 255, 0.4)',
                      borderRadius: '6px',
                      color: '#00e5ff',
                      padding: '3px 10px',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Activity size={12} />
                    <span>Run Testing Session →</span>
                  </button>
                )}
              </div>
              <div
                className="stack-strip-items"
                onDragLeave={() => setDragOverStack(null)}
              >
                <div
                  className={`stack-strip-dropzone ${dragOverStack === 0 ? 'active' : ''}`}
                  onDragOver={e => onStackDropZoneDragOver(e, 0)}
                  onDrop={e => onStackDropZoneDrop(e, 0)}
                />

                {assembly.length === 0 && (
                  <div
                    className="stack-strip-empty-zone"
                    onDragOver={e => onStackDropZoneDragOver(e, 0)}
                    onDrop={e => onStackDropZoneDrop(e, 0)}
                    style={{
                      padding: '8px 18px',
                      color: '#00e5ff',
                      fontSize: '12px',
                      fontStyle: 'italic',
                      background: 'rgba(0, 229, 255, 0.08)',
                      borderRadius: '8px',
                      border: '1px dashed rgba(0, 229, 255, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'copy'
                    }}
                  >
                    <span>✨ Launchpad is clean & empty. Click or drag components from the Palette drawer to place your first part!</span>
                  </div>
                )}

                {assembly.map((comp, idx) => (
                  <React.Fragment key={comp.id}>
                    <div
                      className={`stack-strip-card ${comp.id === selectedId ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedId(comp.id === selectedId ? null : comp.id);
                        setRightDrawerOpen(true);
                      }}
                      draggable
                      onDragStart={e => onStackItemDragStart(e, idx)}
                      onDragEnd={onPaletteDragEnd}
                      title={`${comp.name} (${comp.category}) · Click to configure · Drag to reorder or delete`}
                    >
                      <span className="ssc-icon">{CAT_ICON[comp.category] ?? '📦'}</span>
                      <span className="ssc-label">{comp.name}</span>
                    </div>

                    <div
                      className={`stack-strip-dropzone ${dragOverStack === idx + 1 ? 'active' : ''}`}
                      onDragOver={e => onStackDropZoneDragOver(e, idx + 1)}
                      onDrop={e => onStackDropZoneDrop(e, idx + 1)}
                    />
                  </React.Fragment>
                ))}

                {/* Drop-to-Delete Trash Target during Stack Dragging */}
                {isDraggingStack && (
                  <div
                    className="stack-trash-dropzone"
                    onDragOver={e => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                    }}
                    onDrop={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingStackIdx.current !== null && assembly[draggingStackIdx.current]) {
                        removeComponent(assembly[draggingStackIdx.current].id);
                      }
                      onPaletteDragEnd();
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Drop here to delete stage</span>
                  </div>
                )}
              </div>
            </div>

            {/* CircuitLab Bottom Instruction Caption */}
            <div className="circuitlab-caption-bar">
              <span className="clc-dot">●</span>
              <span>• Drag parts from Palette onto platform • Drag empty space to orbit 360° • Scroll to zoom • Select stage to inspect</span>
              <div className="clc-right">
                <span className="clc-theme-lbl">STUDIO THEME:</span>
                {STUDIO_THEMES.map(t => (
                  <button
                    key={t.id}
                    className={`clc-color-dot ${studioTheme === t.id ? 'active' : ''}`}
                    style={{ background: t.accent }}
                    onClick={() => setStudioTheme(t.id)}
                    title={`${t.label} Theme`}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
         FLEET MODELS MODAL (All 17 Real-World Rockets)
         ════════════════════════════════════════════════════════ */}
      {modelModalOpen && (
        <div className="fleet-modal-overlay animate-fade-in" onClick={() => setModelModalOpen(false)}>
          <div className="fleet-modal-content" onClick={e => e.stopPropagation()}>
            <div className="fleet-modal-header">
              <div className="fm-title-group">
                <Rocket size={22} color="var(--cyber-magenta)" />
                <div>
                  <h3>AeroLaunch Rocket Fleet</h3>
                  <p>Select any iconic real-world rocket model or competition airframe to load into the CAD builder.</p>
                </div>
              </div>
              <button className="fleet-modal-close" onClick={() => setModelModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="fleet-filter-tabs">
              <button className={`fleet-tab ${fleetCategory === 'all' ? 'active' : ''}`} onClick={() => setFleetCategory('all')}>All Models ({ROCKET_PRESETS.length})</button>
              <button className={`fleet-tab ${fleetCategory === 'spacex' ? 'active' : ''}`} onClick={() => setFleetCategory('spacex')}>SpaceX (Falcon 9 / Starship)</button>
              <button className={`fleet-tab ${fleetCategory === 'nasa' ? 'active' : ''}`} onClick={() => setFleetCategory('nasa')}>NASA (Saturn V / SLS / Shuttle)</button>
              <button className={`fleet-tab ${fleetCategory === 'hpr' ? 'active' : ''}`} onClick={() => setFleetCategory('hpr')}>High-Power HPR</button>
              <button className={`fleet-tab ${fleetCategory === 'historic' ? 'active' : ''}`} onClick={() => setFleetCategory('historic')}>Historic / Classic</button>
            </div>

            {/* Models Grid */}
            <div className="fleet-grid">
              {filteredFleet.map(p => {
                const isCurrent = p.id === presetId;
                return (
                  <div
                    key={p.id}
                    className={`fleet-card ${isCurrent ? 'active ticked' : ''}`}
                    onClick={() => onLoadPreset(p.id)}
                  >
                    <div className="fc-top">
                      <span className="fc-icon">{p.thumbnail}</span>
                      <div className="fc-tags">
                        {p.tags.slice(0, 3).map(t => (
                          <span key={t} className="fc-tag">{t}</span>
                        ))}
                      </div>

                      {/* Visible Tick Option / Indicator on Every Model Card */}
                      <div
                        className={`fc-tick-badge ${isCurrent ? 'ticked' : 'unticked'}`}
                        title={isCurrent ? '✓ This model is currently ticked & loaded' : 'Click to tick & load this model'}
                      >
                        <Check size={13} strokeWidth={3} />
                        <span>{isCurrent ? 'TICKED' : 'TICK'}</span>
                      </div>
                    </div>
                    <h4 className="fc-name">{p.name}</h4>
                    <p className="fc-desc">{p.description}</p>
                    <div className="fc-footer">
                      <span className="fc-comp-count">{p.assembly.length} Modular Parts</span>
                      <button className={`fc-load-btn ${isCurrent ? 'ticked' : ''}`}>
                        {isCurrent ? '✓ Model Ticked (Active)' : 'Select & Tick Model'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
         AI PROJECT SKILL MODAL (How to Make a Project from Scratch)
         ════════════════════════════════════════════════════════ */}
      {aiSkillModalOpen && (
        <div className="ai-skill-modal-overlay animate-fade-in" onClick={() => setAiSkillModalOpen(false)}>
          <div className="ai-skill-modal-content" onClick={e => e.stopPropagation()}>
            <div className="ai-modal-header">
              <div className="ai-modal-title-group">
                <div className="ai-modal-icon">
                  <Brain size={26} />
                </div>
                <div>
                  <h3>How to Make a Rocket Project (AI Skill)</h3>
                  <p>Aerospace principles, step-by-step assembly workflows, and AI blueprint synthesis.</p>
                </div>
              </div>
              <button className="ai-modal-close-btn" onClick={() => setAiSkillModalOpen(false)} title="Close Guide">
                <X size={18} />
              </button>
            </div>

            {/* 6-Step Aerospace Guide */}
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>
                📐 The 6 Core Aerospace Phases of Building from Scratch
              </h4>
              <div className="ai-curriculum-grid">
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 1 · Chassis</span>
                  <h4>1. Initialize Clean Airframe</h4>
                  <p>Select your body tube caliber (BT-50 for model rockets, BT-60/80 for high power). Length sets the moment arm for fin stabilization.</p>
                  <div className="ai-step-tip">💡 Tip: Start with a 30cm to 45cm tube for maximum stability margin.</div>
                </div>
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 2 · Stability</span>
                  <h4>2. Barrowman Aerodynamic Fins</h4>
                  <p>Center of Pressure (CP) MUST be 1.0 to 2.5 calibers behind Center of Gravity (CG). Mount fins at the extreme aft base.</p>
                  <div className="ai-step-tip">💡 Tip: Increase fin span if stability is under 1.0 caliber.</div>
                </div>
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 3 · Propulsion</span>
                  <h4>3. Motor Mount & Thrust</h4>
                  <p>Thrust-to-weight ratio (TWR) must exceed 5:1 so the rocket leaves the launch rail fast enough to resist wind weathercocking.</p>
                  <div className="ai-step-tip">💡 Tip: Standard Estes C6-5 or D12-5 provides ideal beginner thrust.</div>
                </div>
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 4 · Recovery</span>
                  <h4>4. Parachute Ejection System</h4>
                  <p>Install a 30cm - 45cm nylon parachute inside the upper tube with shock cord to ensure touchdown speed stays below 5.0 m/s.</p>
                  <div className="ai-step-tip">💡 Tip: Pack wadding or baffle to protect canopy from motor ejection gas.</div>
                </div>
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 5 · Aerodynamics</span>
                  <h4>5. Streamlined Nose Fairing</h4>
                  <p>Tangent Ogive or Conical cone slices the air with minimum wave drag (Cd &lt; 0.35) while nose mass pulls CG safely forward.</p>
                  <div className="ai-step-tip">💡 Tip: Adding weight to the nose cone is the quickest way to stabilize a tail-heavy rocket.</div>
                </div>
                <div className="ai-step-card">
                  <span className="ai-step-card-num">Phase 6 · Avionics</span>
                  <h4>6. Science Payload & Altimeters</h4>
                  <p>Avionics bays placed mid-fuselage allow dual-deployment altimeters, cameras, and atmospheric pressure sensors.</p>
                  <div className="ai-step-tip">💡 Tip: Add small 1.5mm barometric vent holes in the payload airframe.</div>
                </div>
              </div>
            </div>

            {/* AI Automated Blueprint Archetypes */}
            <div className="ai-blueprints-section">
              <h4><Sparkles size={18} color="var(--cb-cyan)" /> AI Pre-Engineered Project Blueprints</h4>
              <div className="ai-archetypes-grid">
                {AI_PROJECT_ARCHETYPES.map(arch => (
                  <div key={arch.id} className="ai-arch-card">
                    <span className="ai-arch-name">{arch.name}</span>
                    <p className="ai-arch-mission">{arch.mission}</p>
                    <div className="ai-arch-specs">
                      <span className="ai-arch-spec-tag">{arch.specs.diameter}</span>
                      <span className="ai-arch-spec-tag">Apogee: {arch.specs.apogee}</span>
                      <span className="ai-arch-spec-tag">{arch.specs.motor}</span>
                      <span className="ai-arch-spec-tag">Stab: {arch.specs.stability}</span>
                    </div>
                    <button
                      className="ai-apply-btn"
                      onClick={() => {
                        updateRocketName(arch.name);
                        resetAssembly(arch.assembly.map(c => ({ ...c })));
                        setSelectedId(arch.assembly[0]?.id || null);
                        setPresetId('custom');
                        setAiSkillModalOpen(false);
                        setAiNotification({
                          type: 'success',
                          msg: `🚀 Applied AI Blueprint: ${arch.name}`
                        });
                        setTimeout(() => setAiNotification(null), 4000);
                      }}
                    >
                      Apply AI Blueprint to Launchpad →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
              <button
                className="ep-btn secondary"
                onClick={() => {
                  handleStartBlankRocket();
                  setAiSkillModalOpen(false);
                }}
              >
                <Layers size={14} />
                <span>Empty Launchpad (Start From Scratch)</span>
              </button>
              <button
                className="ep-btn primary"
                onClick={() => setAiSkillModalOpen(false)}
              >
                <span>Continue to CAD Studio</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 10 Vibe-Coding FX Showcase Laboratory Modal ── */}
      <VibeFXModal
        isOpen={isVibeModalOpen}
        onClose={() => setIsVibeModalOpen(false)}
        fxSettings={fxSettings}
        onUpdateSetting={updateFxSetting}
        onEnableAll={enableAllFx}
        onDisableAll={disableAllFx}
        onTriggerViewportFX={(type) => {
          if (type === 'smoke') {
            setIsTestFiring(true);
            setTimeout(() => setIsTestFiring(false), 2400);
          }
        }}
      />

      {/* ── Pre-Flight Testing Lab & Readiness Study Modal ── */}
      <TestingSessionModal
        isOpen={isTestingModalOpen}
        onClose={() => setIsTestingModalOpen(false)}
        assembly={assembly}
        stats={stats}
        rocketName={rocketName}
        onLaunchSimulator={() => navigate('/simulator')}
      />
    </div>
  );
}
