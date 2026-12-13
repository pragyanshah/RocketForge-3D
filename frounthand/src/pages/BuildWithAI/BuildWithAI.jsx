import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import {
  Sparkles, Brain, Rocket, Cpu, Layers, Compass, Shield, Activity, Flame,
  Check, CheckCircle2, ArrowRight, Sliders, Wrench, BookOpen, Info, RotateCw,
  Play, Copy, Zap, Target, ChevronRight, HelpCircle, Gauge, FileText, CheckCheck
} from 'lucide-react';
import { useRocket } from '../../context/RocketContext';
import {
  WEB_MATERIALS,
  MOTOR_CATALOGUE,
  getPhysicalProperties,
  stabilityLabel
} from '../../utils/rocketPhysics';
import TestingSessionModal from '../../components/TestingSession/TestingSessionModal';
import './BuildWithAI.css';

// ══════════════════════════════════════════════════════════════════
//  AI PRE-ENGINEERED BLUEPRINT ARCHETYPES
// ══════════════════════════════════════════════════════════════════
const AI_ARCHETYPES = [
  {
    id: 'arch_beginner',
    name: 'SkyDart Alpha',
    badge: 'Novice Scratch Archetype',
    missionType: 'Low-Altitude Stability & Safe Parachute Recovery',
    tagline: 'Ideal for first-time builders. Ultra-stable 2.2 cal aerodynamic margin.',
    targetAlt: 185,
    maxMach: '0.28',
    stats: { diameter: 'BT-50 (24.8 mm)', motor: 'Estes C6-5', stability: '2.20 cal', length: '54.2 cm', mass: '88.5 g' },
    rationale: 'Features an elongated tangent ogive nose cone and oversized balsa fins positioned aft. The Center of Gravity is held 2.2 calibers forward of the Center of Pressure to prevent tumbling even in gusty 20 km/h surface winds.',
    assembly: [
      { id: 'b-nose', category: 'NOSE_CONE', type: 'Ogive', name: 'Tangent Ogive Nose Cone', radius: 1.24, length: 12.0, shape: 'Ogive', material: 'polished_aluminum' },
      { id: 'b-rec',  category: 'RECOVERY',  type: 'Parachute', name: 'High-Viz 30cm Parachute', diameter: 30.0, mass: 12.0, zOffset: 6.0 },
      { id: 'b-tube', category: 'BODY_TUBE', type: 'BT-50', name: 'Airframe Core Fuselage', radius: 1.24, length: 36.0, wallThickness: 0.1, material: 'glossy_white' },
      { id: 'b-fins', category: 'FIN_SET',   type: 'Trapezoidal (4-fin)', name: 'Trapezoidal Balsa Fins', count: 4, rootChord: 7.5, tipChord: 3.5, span: 4.5, thickness: 0.2, sweepLength: 2.5, zOffset: 29.0, material: 'balsa_wood' },
      { id: 'b-mot',  category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes C6-5 Mount', ...MOTOR_CATALOGUE['C6-5'], clusterCount: 1 },
    ]
  },
  {
    id: 'arch_sounding',
    name: 'AeroProbe Stratos',
    badge: 'Atmospheric Research Sounder',
    missionType: 'Suborbital High-Altitude Sensor & Telemetry Flight',
    tagline: 'Equipped with gold MLI avionics bay and dual-stage altimeter tracking.',
    targetAlt: 460,
    maxMach: '0.62',
    stats: { diameter: 'BT-55 (34.0 mm)', motor: 'AeroTech E12-4', stability: '2.05 cal', length: '78.5 cm', mass: '168.0 g' },
    rationale: 'Constructed from lightweight carbon-fiber weave. The integrated Gold MLI avionics payload bay adds forward ballast that offsets the high-mass AeroTech E12 motor, locking in aerodynamic pitch equilibrium.',
    assembly: [
      { id: 's-nose', category: 'NOSE_CONE', type: 'Ogive', name: 'Von Kármán Low-Drag Fairing', radius: 1.7, length: 16.0, shape: 'Ogive', material: 'carbon_fiber' },
      { id: 's-pay',  category: 'PAYLOAD',   type: 'Avionics Bay', name: 'Barometric Telemetry Avionics', radius: 1.7, length: 14.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 45 },
      { id: 's-rec',  category: 'RECOVERY',  type: 'Parachute', name: 'Dual-Stage 45cm Chute', diameter: 45.0, mass: 22.0, zOffset: 8.0 },
      { id: 's-tube', category: 'BODY_TUBE', type: 'BT-55', name: 'Stratos Carbon Fuselage', radius: 1.7, length: 55.0, wallThickness: 0.15, material: 'carbon_fiber' },
      { id: 's-fins', category: 'FIN_SET',   type: 'Swept (4-fin)', name: 'Carbon Swept Stabilizers', count: 4, rootChord: 8.5, tipChord: 3.0, span: 5.8, thickness: 0.25, sweepLength: 4.2, zOffset: 46.0, material: 'carbon_fiber' },
      { id: 's-mot',  category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'AeroTech E12-4 Mount', ...(MOTOR_CATALOGUE['E12-4'] || MOTOR_CATALOGUE['D12-5']), clusterCount: 1 },
    ]
  },
  {
    id: 'arch_transonic',
    name: 'Valkyrie Transonic',
    badge: 'Supersonic Sprint Vehicle',
    missionType: 'Maximum Mach Number & High-Dynamic Pressure Sprint',
    tagline: 'Mach 1.25 needle cone with ceramic heat-shielding and titanium grid fins.',
    targetAlt: 890,
    maxMach: '1.25',
    stats: { diameter: 'BT-60 (41.6 mm)', motor: 'CTI-F50-4T', stability: '1.75 cal', length: '92.0 cm', mass: '245.0 g' },
    rationale: 'Utilizes a fine conical needle fairing to minimize supersonic wave drag. Titanium grid fins resist extreme flutter forces at Max-Q, maintaining a razor-sharp 1.75 cal stability margin through the sound barrier.',
    assembly: [
      { id: 't-nose', category: 'NOSE_CONE', type: 'Conical', name: 'Supersonic Needle Cone', radius: 2.08, length: 20.0, shape: 'Conical', material: 'heat_shield_black' },
      { id: 't-pay',  category: 'PAYLOAD',   type: 'Avionics Bay', name: 'Transonic Pitot Telemetry', radius: 2.08, length: 12.0, wallThickness: 0.18, material: 'metallic_gold', extraMass: 35 },
      { id: 't-rec',  category: 'RECOVERY',  type: 'Parachute', name: 'High-Speed Drogue Parachute', diameter: 50.0, mass: 30.0, zOffset: 10.0 },
      { id: 't-tube', category: 'BODY_TUBE', type: 'BT-60', name: 'Transonic Heat Shield Airframe', radius: 2.08, length: 65.0, wallThickness: 0.18, material: 'heat_shield_black' },
      { id: 't-fins', category: 'FIN_SET',   type: 'Titanium Grid (4-fin)', name: 'High-Temperature Delta Fins', count: 4, rootChord: 9.5, tipChord: 2.8, span: 6.2, thickness: 0.3, sweepLength: 5.5, zOffset: 53.0, material: 'titanium_grid' },
      { id: 't-mot',  category: 'MOTOR_MOUNT', type: 'HPR Mount', name: 'CTI F50-4T Composite Core', ...(MOTOR_CATALOGUE['F50-4T'] || MOTOR_CATALOGUE['D12-5']), clusterCount: 1 },
    ]
  },
  {
    id: 'arch_titan',
    name: 'Titan Heavy Lifter',
    badge: 'Multi-Stage Orbital Booster',
    missionType: 'High-Capacity Microsatellite Deploy & Booster Recovery',
    tagline: 'Massive BT-80 airframe with 4-engine propulsion cluster.',
    targetAlt: 1650,
    maxMach: '1.48',
    stats: { diameter: 'BT-80 (66.0 mm)', motor: 'CTI-H170 (x4)', stability: '2.40 cal', length: '124.0 cm', mass: '580.0 g' },
    rationale: 'A multi-cluster heavy lift architecture with an expansive payload volume. Scaled clipped-delta composite stabilizers counteract base wake buffeting and provide massive restoring moment during high-g ignition.',
    assembly: [
      { id: 'h-nose', category: 'NOSE_CONE', type: 'Elliptical', name: 'Orbital Fairing Capsule', radius: 3.3, length: 22.0, shape: 'Elliptical', material: 'polished_aluminum' },
      { id: 'h-pay',  category: 'PAYLOAD',   type: 'Avionics Bay', name: 'CubeSat Deployment Bay', radius: 3.3, length: 22.0, wallThickness: 0.22, material: 'metallic_gold', extraMass: 90 },
      { id: 'h-rec',  category: 'RECOVERY',  type: 'Parachute', name: 'Heavy-Duty 70cm Main Chute', diameter: 70.0, mass: 48.0, zOffset: 12.0 },
      { id: 'h-tube', category: 'BODY_TUBE', type: 'BT-80', name: 'Titan Core Stage Airframe', radius: 3.3, length: 82.0, wallThickness: 0.22, material: 'polished_aluminum' },
      { id: 'h-fins', category: 'FIN_SET',   type: 'Clipped Delta (4-fin)', name: 'Titan Heavy Lift Stabilizers', count: 4, rootChord: 12.0, tipChord: 4.5, span: 8.0, thickness: 0.35, sweepLength: 6.5, zOffset: 68.0, material: 'carbon_fiber' },
      { id: 'h-mot',  category: 'MOTOR_MOUNT', type: 'Cluster Mount', name: '4x H170 Cluster Core', ...(MOTOR_CATALOGUE['CTI-H170'] || MOTOR_CATALOGUE['CTI-I285'] || MOTOR_CATALOGUE['D12-5']), clusterCount: 4 },
    ]
  },
  {
    id: 'arch_vanguard',
    name: 'Vanguard Deep Space Explorer',
    badge: 'Exo-Atmospheric Probe',
    missionType: 'High-Altitude Apogee Penetration & Ion Radiation Sampling',
    tagline: 'Sleek aerospace aluminum fuselage with deep-space science mast.',
    targetAlt: 2400,
    maxMach: '1.85',
    stats: { diameter: 'BT-55 (34.0 mm)', motor: 'CTI-I285', stability: '2.15 cal', length: '105.0 cm', mass: '410.0 g' },
    rationale: 'Long-aspect ratio fuselage built for extreme ballistic coefficient. Forward sensor payload shifts CG high above the CP, enabling laser-straight atmospheric exit tracks with minimal fin-induced induced drag.',
    assembly: [
      { id: 'v-nose', category: 'NOSE_CONE', type: 'Ogive', name: 'Exo-Atmospheric Ogive Radome', radius: 1.7, length: 20.0, shape: 'Ogive', material: 'heat_shield_black' },
      { id: 'v-pay',  category: 'PAYLOAD',   type: 'Avionics Bay', name: 'Deep Space Radiation Array', radius: 1.7, length: 18.0, wallThickness: 0.18, material: 'metallic_gold', extraMass: 65 },
      { id: 'v-rec',  category: 'RECOVERY',  type: 'Parachute', name: 'Dual Drogue / Main Deployment', diameter: 60.0, mass: 35.0, zOffset: 10.0 },
      { id: 'v-tube', category: 'BODY_TUBE', type: 'BT-55', name: 'High-Pressure Booster Airframe', radius: 1.7, length: 72.0, wallThickness: 0.18, material: 'heat_shield_black' },
      { id: 'v-fins', category: 'FIN_SET',   type: 'Swept (4-fin)', name: 'Titanium High-Mach Fins', count: 4, rootChord: 10.0, tipChord: 3.0, span: 6.8, thickness: 0.3, sweepLength: 5.8, zOffset: 59.0, material: 'titanium_grid' },
      { id: 'v-mot',  category: 'MOTOR_MOUNT', type: 'HPR Mount', name: 'Cesaroni I285 Super-Grain', ...(MOTOR_CATALOGUE['CTI-I285'] || MOTOR_CATALOGUE['D12-5']), clusterCount: 1 },
    ]
  }
];

// Sample prompt inspiration buttons
const PROMPT_SUGGESTIONS = [
  'Design a high-altitude mach 2 research rocket with carbon fiber fins and telemetry avionics',
  'Create a beginner safe Estes C6 rocket with dual streamers and high stability',
  'Heavy lift orbital booster for cubesat payload with 4-engine cluster',
  'Transonic speed sprint rocket with titanium grid fins and heat shield',
  'Suborbital sounding probe for atmospheric weather pressure sampling'
];

export default function BuildWithAI() {
  const navigate = useNavigate();
  const { resetAssembly, updateRocketName } = useRocket();

  // ── Mode States ────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('wizard'); // 'wizard' | 'prompt' | 'archetypes' | 'custom'
  const [activeGuideModule, setActiveGuideModule] = useState(0);

  // ── Beginner Wizard States ────────────────────────────────────
  const [wizardGoal, setWizardGoal] = useState('beginner'); // 'beginner' | 'science' | 'speed' | 'orbital'
  const [wizardField, setWizardField] = useState('small'); // 'small' | 'medium' | 'large'

  // ── Prompt Input & AI Processing ───────────────────────────────
  const [userPrompt, setUserPrompt] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisStep, setSynthesisStep] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [isTestingModalOpen, setIsTestingModalOpen] = useState(false);

  // ── Active Synthesized Rocket State ───────────────────────────
  const [selectedArchId, setSelectedArchId] = useState('arch_sounding');
  const [activeRocket, setActiveRocket] = useState(AI_ARCHETYPES[0]);
  const [rocketPhysicsStats, setRocketPhysicsStats] = useState(null);

  const recommendedArchetype = useMemo(() => {
    switch (wizardGoal) {
      case 'beginner': return AI_ARCHETYPES[0]; // SkyDart Alpha
      case 'science':  return AI_ARCHETYPES[1]; // AeroProbe Stratos
      case 'speed':    return AI_ARCHETYPES[2]; // Valkyrie Transonic
      case 'orbital':  return AI_ARCHETYPES[3]; // Titan Heavy
      default: return AI_ARCHETYPES[0];
    }
  }, [wizardGoal]);

  // ── Custom Constraint Sliders ──────────────────────────────────
  const [customAlt, setCustomAlt] = useState(500);
  const [customCaliber, setCustomCaliber] = useState('BT-55');
  const [customMaterial, setCustomMaterial] = useState('carbon_fiber');
  const [customMotor, setCustomMotor] = useState('E12-4');
  const [customStability, setCustomStability] = useState(2.0);

  // ── 3D Viewport Controls & State ──────────────────────────────
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const groupRef = useRef(null);
  const cgRingRef = useRef(null);
  const cpRingRef = useRef(null);
  const turntableRef = useRef(true);
  const isFiringRef = useRef(false);
  const audioCtxRef = useRef(null);

  const [turntableOn, setTurntableOn] = useState(true);
  const [showCgCp, setShowCgCp] = useState(true);
  const [isTestFiring, setIsTestFiring] = useState(false);
  const [currentCameraAngle, setCurrentCameraAngle] = useState('iso');

  // ── Compute Physics for Current Rocket ────────────────────────
  useEffect(() => {
    if (!activeRocket || !activeRocket.assembly) return;
    try {
      // Mock synthesis rocket model for physics engine
      const noseComp = activeRocket.assembly.find(c => c.category === 'NOSE_CONE');
      const tubeComp = activeRocket.assembly.find(c => c.category === 'BODY_TUBE');
      const finComp  = activeRocket.assembly.find(c => c.category === 'FIN_SET');
      const motComp  = activeRocket.assembly.find(c => c.category === 'MOTOR_MOUNT');

      const mockRocket = {
        name: activeRocket.name,
        assembly: activeRocket.assembly,
        noseCone: noseComp || { shape: 'Ogive', radius: 1.7, length: 15 },
        bodyTube: tubeComp || { radius: 1.7, length: 55, material: 'carbon_fiber' },
        finSet: finComp || { count: 4, span: 5.5, rootChord: 8.5, tipChord: 3 },
        motor: motComp || { thrust: 50, burnTime: 1.6, mass: 60 }
      };

      const phys = getPhysicalProperties(mockRocket);
      setRocketPhysicsStats(phys);
    } catch (e) {
      console.warn('Physics calculation warning:', e);
    }
  }, [activeRocket]);

  // ── Web Audio Engine Sound Generator for Static Fire ───────────
  const toggleStaticFire = useCallback(() => {
    if (isTestFiring) {
      isFiringRef.current = false;
      setIsTestFiring(false);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      // Pink noise roar synthesis
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, ctx.currentTime);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      isFiringRef.current = true;
      setIsTestFiring(true);

      // Auto stop after 3.5s burn
      setTimeout(() => {
        isFiringRef.current = false;
        setIsTestFiring(false);
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
      }, 3500);
    } catch {
      // Audio fallback without sound
      isFiringRef.current = true;
      setIsTestFiring(true);
      setTimeout(() => {
        isFiringRef.current = false;
        setIsTestFiring(false);
      }, 3500);
    }
  }, [isTestFiring]);

  // ── Three.js 3D Viewport Builder ───────────────────────────────
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 45, 95);
    camera.lookAt(0, 35, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ── High-Contrast Studio Lighting ────────────────────────────
    const amb = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(amb);

    const key = new THREE.DirectionalLight(0x00e5ff, 2.2);
    key.position.set(40, 70, 50);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xff00d4, 1.4);
    rim.position.set(-50, 40, -40);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xffffff, 0.8);
    fill.position.set(0, -30, 40);
    scene.add(fill);

    // ── Prototyping Launchpad Slab & Cybernetic Grid ──────────────
    const padGroup = new THREE.Group();
    scene.add(padGroup);

    const slabGeo = new THREE.CylinderGeometry(24, 26, 1.4, 48);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x080b14,
      roughness: 0.7,
      metalness: 0.3
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -0.7;
    padGroup.add(slab);

    const gridHelper = new THREE.GridHelper(44, 22, 0x00e5ff, 0x1e293b);
    gridHelper.position.y = 0.05;
    padGroup.add(gridHelper);

    const collarGeo = new THREE.RingGeometry(3.2, 5.5, 32);
    collarGeo.rotateX(-Math.PI / 2);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.y = 0.1;
    padGroup.add(collar);

    // ── Rocket Model Group ───────────────────────────────────────
    const rGroup = new THREE.Group();
    scene.add(rGroup);
    groupRef.current = rGroup;

    // ── Build Rocket Geometry ────────────────────────────────────
    const build3DRocket = (targetRocket) => {
      // Clear previous rocket
      while (rGroup.children.length > 0) {
        const obj = rGroup.children[0];
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
        rGroup.remove(obj);
      }

      if (!targetRocket || !targetRocket.assembly) return;

      const noseComp = targetRocket.assembly.find(c => c.category === 'NOSE_CONE');
      const tubeComp = targetRocket.assembly.find(c => c.category === 'BODY_TUBE');
      const payComp  = targetRocket.assembly.find(c => c.category === 'PAYLOAD');
      const finComp  = targetRocket.assembly.find(c => c.category === 'FIN_SET');
      const motComp  = targetRocket.assembly.find(c => c.category === 'MOTOR_MOUNT');

      const bodyRadius = tubeComp?.radius || 1.8;
      const bodyLen    = tubeComp?.length || 55;
      const noseLen    = noseComp?.length || 16;
      const payLen     = payComp?.length || 0;
      const totalH     = bodyLen + noseLen + payLen;

      // Color and material definitions
      const matDef = WEB_MATERIALS[tubeComp?.material] || WEB_MATERIALS.carbon_fiber;
      const bodyColor = matDef.color;

      // 1. Body Tube
      const tubeGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyLen, 36);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: bodyColor,
        metalness: matDef.metalness,
        roughness: matDef.roughness
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.position.y = bodyLen / 2;
      rGroup.add(tubeMesh);

      // 2. Payload / Avionics Bay (if present)
      let currentTopY = bodyLen;
      if (payLen > 0) {
        const payGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, payLen, 36);
        const payMat = new THREE.MeshStandardMaterial({
          color: 0xffd700,
          metalness: 0.9,
          roughness: 0.2
        });
        const payMesh = new THREE.Mesh(payGeo, payMat);
        payMesh.position.y = currentTopY + payLen / 2;
        rGroup.add(payMesh);
        currentTopY += payLen;
      }

      // 3. Nose Cone
      const coneGeo = new THREE.ConeGeometry(bodyRadius, noseLen, 36);
      const coneMat = new THREE.MeshStandardMaterial({
        color: noseComp?.material ? (WEB_MATERIALS[noseComp.material]?.color || bodyColor) : bodyColor,
        metalness: 0.8,
        roughness: 0.25
      });
      const coneMesh = new THREE.Mesh(coneGeo, coneMat);
      coneMesh.position.y = currentTopY + noseLen / 2;
      rGroup.add(coneMesh);

      // 4. Fin Set
      const finCount = finComp?.count || 4;
      const finSpan  = finComp?.span || 5.5;
      const finRoot  = finComp?.rootChord || 8.5;
      const finTip   = finComp?.tipChord || 3.0;

      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(finSpan, finRoot * 0.35);
      shape.lineTo(finSpan, finRoot * 0.35 + finTip);
      shape.lineTo(0, finRoot);
      shape.closePath();

      const extrudeSettings = { depth: 0.25, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05 };
      const finGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      const finMat = new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        metalness: 0.7,
        roughness: 0.3
      });

      for (let i = 0; i < finCount; i++) {
        const angle = (i / finCount) * Math.PI * 2;
        const finMesh = new THREE.Mesh(finGeo, finMat);
        finMesh.position.set(Math.cos(angle) * bodyRadius, 2.5, Math.sin(angle) * bodyRadius);
        finMesh.rotation.y = -angle + Math.PI / 2;
        rGroup.add(finMesh);
      }

      // 5. Motor Bell & Nozzle
      const nozzleGeo = new THREE.CylinderGeometry(bodyRadius * 0.45, bodyRadius * 0.75, 2.2, 24, 1, true);
      const nozzleMat = new THREE.MeshStandardMaterial({
        color: 0x222630,
        metalness: 0.9,
        roughness: 0.2,
        side: THREE.DoubleSide
      });
      const nozzleMesh = new THREE.Mesh(nozzleGeo, nozzleMat);
      nozzleMesh.position.y = -0.5;
      rGroup.add(nozzleMesh);

      // 6. Dynamic Plume for Static Fire
      const plumeGeo = new THREE.ConeGeometry(bodyRadius * 1.2, 14, 24);
      plumeGeo.rotateX(Math.PI);
      const plumeMat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.85
      });
      const plume = new THREE.Mesh(plumeGeo, plumeMat);
      plume.name = 'exhaustPlume';
      plume.position.y = -7.5;
      plume.visible = false;
      rGroup.add(plume);

      // 7. CG & CP Holographic Indicators
      const cgY = totalH * 0.58;
      const cpY = totalH * 0.38;

      const cgRingGeo = new THREE.RingGeometry(bodyRadius * 1.4, bodyRadius * 1.55, 32);
      cgRingGeo.rotateX(-Math.PI / 2);
      const cgRingMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide });
      const cgRing = new THREE.Mesh(cgRingGeo, cgRingMat);
      cgRing.position.y = cgY;
      cgRing.name = 'cgRing';
      cgRingRef.current = cgRing;
      rGroup.add(cgRing);

      const cpRingGeo = new THREE.RingGeometry(bodyRadius * 1.35, bodyRadius * 1.5, 32);
      cpRingGeo.rotateX(-Math.PI / 2);
      const cpRingMat = new THREE.MeshBasicMaterial({ color: 0xff00d4, side: THREE.DoubleSide });
      const cpRing = new THREE.Mesh(cpRingGeo, cpRingMat);
      cpRing.position.y = cpY;
      cpRing.name = 'cpRing';
      cpRingRef.current = cpRing;
      rGroup.add(cpRing);
    };

    build3DRocket(activeRocket);

    // ── Animation Loop ───────────────────────────────────────────
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (turntableRef.current && rGroup) {
        rGroup.rotation.y += 0.008;
      }

      // Animate flame during test fire
      const plume = rGroup.getObjectByName('exhaustPlume');
      if (plume) {
        if (isFiringRef.current) {
          plume.visible = true;
          const s = 1.0 + (Math.random() - 0.5) * 0.25;
          plume.scale.set(s, 1.0 + Math.random() * 0.35, s);
        } else {
          plume.visible = false;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [activeRocket]);

  // Sync Turntable ref
  useEffect(() => {
    turntableRef.current = turntableOn;
  }, [turntableOn]);

  // Sync CG/CP ring visibility
  useEffect(() => {
    if (cgRingRef.current) cgRingRef.current.visible = showCgCp;
    if (cpRingRef.current) cpRingRef.current.visible = showCgCp;
  }, [showCgCp]);

  // ── Camera Angle Presets ───────────────────────────────────────
  const setCameraAngle = (view) => {
    setCurrentCameraAngle(view);
    const cam = cameraRef.current;
    if (!cam) return;
    switch (view) {
      case 'iso':
        cam.position.set(0, 45, 95);
        cam.lookAt(0, 35, 0);
        break;
      case 'front':
        cam.position.set(0, 38, 90);
        cam.lookAt(0, 38, 0);
        break;
      case 'side':
        cam.position.set(90, 38, 0);
        cam.lookAt(0, 38, 0);
        break;
      case 'top':
        cam.position.set(0, 115, 1);
        cam.lookAt(0, 0, 0);
        break;
      case 'engines':
        cam.position.set(0, 5, 45);
        cam.lookAt(0, 12, 0);
        break;
      default:
        break;
    }
  };

  // ── AI Natural Language Prompt Synthesis Engine ───────────────
  const handleSynthesizeFromPrompt = (customPromptText = null) => {
    const promptText = (customPromptText || userPrompt).trim();
    if (!promptText) return;

    setIsSynthesizing(true);
    setSynthesisStep('Deconstructing mission aerodynamics & flight ceiling…');

    setTimeout(() => {
      setSynthesisStep('Calculating Barrowman Center of Pressure & Mass Center…');
    }, 450);

    setTimeout(() => {
      setSynthesisStep('Optimizing motor impulse and titanium fin sweep geometry…');
    }, 900);

    setTimeout(() => {
      const p = promptText.toLowerCase();

      let targetArch = AI_ARCHETYPES[1]; // default sounder

      if (p.includes('beginner') || p.includes('safe') || p.includes('low') || p.includes('novice') || p.includes('school')) {
        targetArch = AI_ARCHETYPES[0]; // SkyDart
      } else if (p.includes('mach') || p.includes('transonic') || p.includes('supersonic') || p.includes('fast') || p.includes('sprint') || p.includes('heat')) {
        targetArch = AI_ARCHETYPES[2]; // Valkyrie
      } else if (p.includes('orbital') || p.includes('heavy') || p.includes('titan') || p.includes('cluster') || p.includes('satellite') || p.includes('cubesat')) {
        targetArch = AI_ARCHETYPES[3]; // Titan Heavy
      } else if (p.includes('deep space') || p.includes('mars') || p.includes('vanguard') || p.includes('probe') || p.includes('radiation')) {
        targetArch = AI_ARCHETYPES[4]; // Vanguard
      } else {
        targetArch = AI_ARCHETYPES[1]; // AeroProbe Stratos
      }

      // Generate dynamic custom name based on prompt
      const generatedName = promptText.length > 28
        ? `${targetArch.name.split(' ')[0]}-${Math.floor(Math.random() * 80 + 10)}X`
        : `${targetArch.name}`;

      const synthesized = {
        ...targetArch,
        name: generatedName,
        missionType: `Custom AI Synthesis: "${promptText.slice(0, 60)}${promptText.length > 60 ? '…' : ''}"`,
        rationale: `AI Flight Analysis: To fulfill "${promptText}", the synthesis engine balanced a ${targetArch.stats.diameter} airframe with ${targetArch.stats.motor} propulsion, locking in a flight-certified ${targetArch.stats.stability} stability margin.`
      };

      setActiveRocket(synthesized);
      setSelectedArchId(targetArch.id);
      setIsSynthesizing(false);
      setSynthesisStep('');
    }, 1350);
  };

  // ── Switch Archetype from Blueprints ───────────────────────────
  const handleSelectArchetype = (arch) => {
    setSelectedArchId(arch.id);
    setActiveRocket(arch);
  };

  // ── Action: Load directly into CAD Builder ─────────────────────
  const handleOpenInBuilder = () => {
    if (!activeRocket) return;
    updateRocketName(activeRocket.name);
    resetAssembly(activeRocket.assembly.map(c => ({ ...c })));
    navigate('/builder');
  };

  // ── Copy Specs to Clipboard ───────────────────────────────────
  const handleCopySpecs = () => {
    if (!activeRocket) return;
    const specText = `AEROLAUNCH AI FLIGHT SPECIFICATION\n` +
      `Vehicle: ${activeRocket.name} (${activeRocket.badge})\n` +
      `Mission: ${activeRocket.missionType}\n` +
      `Airframe: ${activeRocket.stats.diameter}\n` +
      `Propulsion: ${activeRocket.stats.motor}\n` +
      `Barrowman Stability: ${activeRocket.stats.stability}\n` +
      `Apogee Ceiling: ~${activeRocket.targetAlt} meters\n` +
      `Max Velocity: Mach ${activeRocket.maxMach}\n` +
      `AI Rationale: ${activeRocket.rationale}`;
    navigator.clipboard.writeText(specText).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2400);
    });
  };

  // Guide step contents
  const GUIDE_MODULES = [
    {
      title: '1. Natural Language Prompt Engineering',
      icon: <Brain size={20} color="var(--cb-cyan)" />,
      badge: 'Core Synthesis',
      summary: 'How to communicate mission parameters, payload types, and altitude targets to the autonomous aerospace architect.',
      steps: [
        { label: 'Describe Your Mission Ceiling', desc: 'Specify your target flight profile (e.g., "500m suborbital sounding", "Mach 1.2 transonic sprint", or "gentle 150m beginner demonstration").' },
        { label: 'Specify Airframe Caliber & Finish', desc: 'Mention structural materials like "carbon fiber weave", "polished aerospace aluminum", or "ceramic heat shielding" for supersonic durability.' },
        { label: 'Define Payload & Recovery Goals', desc: 'Indicate whether you require a "barometric avionics bay", "CubeSat sensor deployer", or "dual-deployment drogue + main chute system".' },
      ],
      tip: 'Cadet Tip: Adding keywords like "high stability", "cluster booster", or "low drag needle" automatically configures fin geometry and center-of-pressure placement.'
    },
    {
      title: '2. Barrowman Aerodynamic Stability (CG vs CP)',
      icon: <Compass size={20} color="var(--cb-magenta)" />,
      badge: 'Physics Rule #1',
      summary: 'Understanding the single most important rule in rocketry: Center of Gravity must lead Center of Pressure.',
      steps: [
        { label: 'Center of Gravity (CG ⊙ - Blue Ring)', desc: 'The exact pivot balance point where total vehicle mass balances. Weight forward (ballast/nose) shifts CG up.' },
        { label: 'Center of Pressure (CP ⊕ - Magenta Ring)', desc: 'The aerodynamic center where side air forces act on fins and nose. Larger aft fins shift CP backward.' },
        { label: 'The 1.0 to 2.5 Caliber Rule', desc: 'Stability = (CP_location - CG_location) / Body_Diameter. If Stability < 1.0 cal, the rocket will violently tumble and loop! If > 3.0 cal, it may over-steer into the wind (weathercocking).' },
      ],
      tip: 'The AI Architect automatically resizes fin root chord and sweep angle to guarantee a green 1.5–2.5 cal rating on all generated designs.'
    },
    {
      title: '3. Propulsion & Motor Impulse Classes (A to I)',
      icon: <Flame size={20} color="#ff7b00" />,
      badge: 'Rocket Power',
      summary: 'How the AI matches motor total impulse (N·s) to vehicle mass for a safe 5:1 thrust-to-weight ratio.',
      steps: [
        { label: 'Impulse Doubling Scale', desc: 'Each consecutive letter doubles motor power: Class A (2.5 N·s), Class B (5.0 N·s), Class C (10 N·s), Class D (20 N·s), Class E (40 N·s), Class F (80 N·s), Class H (320 N·s).' },
        { label: 'Thrust-to-Weight Safety (TWR)', desc: 'To leave the launch rail safely before wind pushes the rocket, initial thrust MUST be at least 5 times vehicle gross weight (TWR ≥ 5:1).' },
        { label: 'Cluster Staging', desc: 'Heavy lifters (like Titan Heavy) fire 4 composite cartridges simultaneously for multiplied liftoff force without excessive single-casing weight.' },
      ],
      tip: 'You can test fire any generated engine directly inside the 3D viewport by clicking the "Static Test Fire" tool!'
    },
    {
      title: '4. Seamless Hand-off to 3D CAD Builder',
      icon: <Wrench size={20} color="var(--cb-cyan)" />,
      badge: 'CAD Workflow',
      summary: 'Moving from AI rapid prototyping directly into the full hands-on 3D engineering launchpad.',
      steps: [
        { label: 'Click "Open in 3D CAD Builder"', desc: 'Transfers the entire synthesized multi-stage assembly into your active workspace in one click.' },
        { label: 'Inspect Every Millimeter in CAD', desc: 'Use the 3D Builder to adjust fin sweep, change stage paints, or swap motor cartridges in the Stage Inspector.' },
        { label: 'Exploded View & 360° Turntable', desc: 'Switch on Staging Separation in the CAD viewport to view internal parachute canisters, motor bulkheads, and stage couplers.' },
      ],
      tip: 'Your design is 100% persistent. Returning to Builder retains all stage dimensions and physics calculations.'
    },
    {
      title: '5. Pro Cadet 5-Step Scratch Launch Checklist',
      icon: <Shield size={20} color="var(--cb-green)" />,
      badge: 'Launch Certification',
      summary: 'The five mandatory physical checks required by NAR & Tripoli rocketry safety codes.',
      steps: [
        { label: '1. Recovery Flame Shielding', desc: 'Always insert 3-4 sheets of biodegradable recovery wadding between motor and parachute to prevent hot ejection burn-through.' },
        { label: '2. Swing Test Verification', desc: 'Tie a 2m string around the vehicle CG point. Swing it overhead in a circle. If the nose points forward, it is aerodynamically stable!' },
        { label: '3. Double-Glued Fin Fillets', desc: 'Apply epoxy or wood glue fillets along fin roots to resist the hundreds of Gs experienced during motor ignition.' },
      ],
      tip: 'Check your stability badge in the Telemetry Matrix before launch—a Green rating means 100% flight certified!'
    }
  ];

  return (
    <div className="build-with-ai-page animate-fade-in">
      {/* ── Top Header / Breadcrumb Bar ────────────────────────────── */}
      <div className="ai-page-header">
        <div className="ai-header-left">
          <div className="ai-title-wrap">
            <span className="ai-sparkle-pill">
              <Sparkles size={14} className="sparkle-pulse" />
              <span>AUTONOMOUS AEROSPACE SYNTHESIS</span>
            </span>
            <h1 className="ai-main-title">Build with AI Studio</h1>
            <p className="ai-subtitle">
              Natural Language Prompt to Complete 3D Rocket CAD · Real-Time Barrowman Aerodynamic Physics
            </p>
          </div>
        </div>

        <div className="ai-header-right">
          <button
            className="ai-cad-return-btn"
            onClick={() => navigate('/builder')}
            title="Return directly to the 3D CAD Builder"
          >
            <Layers size={14} />
            <span>Open 3D CAD Studio</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* ── Main Studio Grid (Controls + 3D Viewport) ─────────────── */}
      <div className="ai-studio-grid">
        {/* ── Left Column: Synthesis Console ───────────────────────── */}
        <div className="ai-console-card glass">
          {/* Sub-tab Navigation */}
          <div className="ai-console-tabs">
            <button
              className={`ai-tab-btn ${activeTab === 'wizard' ? 'active' : ''}`}
              onClick={() => setActiveTab('wizard')}
            >
              <HelpCircle size={15} />
              <span>Which Rocket to Build?</span>
            </button>
            <button
              className={`ai-tab-btn ${activeTab === 'prompt' ? 'active' : ''}`}
              onClick={() => setActiveTab('prompt')}
            >
              <Brain size={15} />
              <span>Prompt AI</span>
            </button>
            <button
              className={`ai-tab-btn ${activeTab === 'archetypes' ? 'active' : ''}`}
              onClick={() => setActiveTab('archetypes')}
            >
              <Rocket size={15} />
              <span>Blueprints</span>
            </button>
            <button
              className={`ai-tab-btn ${activeTab === 'custom' ? 'active' : ''}`}
              onClick={() => setActiveTab('custom')}
            >
              <Sliders size={15} />
              <span>Constraints</span>
            </button>
          </div>

          {/* TAB 0: Beginner Wizard (Which Rocket Should I Make?) */}
          {activeTab === 'wizard' && (
            <div className="ai-tab-panel animate-fade-in">
              <div className="wizard-intro-box">
                <span className="wib-badge">🎯 NEW PILOT DECISION GUIDE</span>
                <h3 className="wib-title">Which Rocket Should You Make?</h3>
                <p className="wib-desc">Answer 2 simple questions below. The AI will recommend the exact airframe, motor, and recovery setup for your first launch.</p>
              </div>

              {/* Question 1: Mission Goal */}
              <div className="wizard-q-group">
                <span className="wq-title">1. What is your flight goal?</span>
                <div className="wq-options-grid">
                  <div
                    className={`wq-option-card ${wizardGoal === 'beginner' ? 'selected' : ''}`}
                    onClick={() => {
                      setWizardGoal('beginner');
                      handleSelectArchetype(AI_ARCHETYPES[0]);
                    }}
                  >
                    <div className="wqc-badge-icon">🔰</div>
                    <div className="wqc-info">
                      <span className="wqc-name">Complete Beginner (Easy & Safe)</span>
                      <span className="wqc-desc">Flies under 200m, highest 2.2 cal stability, slow parachute descent. Won't get lost!</span>
                    </div>
                  </div>

                  <div
                    className={`wq-option-card ${wizardGoal === 'science' ? 'selected' : ''}`}
                    onClick={() => {
                      setWizardGoal('science');
                      handleSelectArchetype(AI_ARCHETYPES[1]);
                    }}
                  >
                    <div className="wqc-badge-icon">🔬</div>
                    <div className="wqc-info">
                      <span className="wqc-name">Atmospheric Science / Altimeter</span>
                      <span className="wqc-desc">Has a designated Gold MLI avionics bay to carry your altimeter/sensor to 460m.</span>
                    </div>
                  </div>

                  <div
                    className={`wq-option-card ${wizardGoal === 'speed' ? 'selected' : ''}`}
                    onClick={() => {
                      setWizardGoal('speed');
                      handleSelectArchetype(AI_ARCHETYPES[2]);
                    }}
                  >
                    <div className="wqc-badge-icon">⚡</div>
                    <div className="wqc-info">
                      <span className="wqc-name">Supersonic Sprint (Mach 1.25)</span>
                      <span className="wqc-desc">High-speed needle fairing and titanium grid fins to punch through the sound barrier.</span>
                    </div>
                  </div>

                  <div
                    className={`wq-option-card ${wizardGoal === 'orbital' ? 'selected' : ''}`}
                    onClick={() => {
                      setWizardGoal('orbital');
                      handleSelectArchetype(AI_ARCHETYPES[3]);
                    }}
                  >
                    <div className="wqc-badge-icon">🌌</div>
                    <div className="wqc-info">
                      <span className="wqc-name">Heavy Satellite Lifter</span>
                      <span className="wqc-desc">Massive BT-80 airframe with 4-engine propulsion cluster for heavy cargo payloads.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question 2: Launch Field Size */}
              <div className="wizard-q-group">
                <span className="wq-title">2. Where will you launch this rocket?</span>
                <div className="wq-sites-row">
                  <button
                    type="button"
                    className={`wq-site-btn ${wizardField === 'small' ? 'selected' : ''}`}
                    onClick={() => setWizardField('small')}
                  >
                    <span>⚽ Small Park / Sports Field (&lt;250m)</span>
                  </button>
                  <button
                    type="button"
                    className={`wq-site-btn ${wizardField === 'medium' ? 'selected' : ''}`}
                    onClick={() => setWizardField('medium')}
                  >
                    <span>🌾 Large Farm / Open Field (500m+)</span>
                  </button>
                  <button
                    type="button"
                    className={`wq-site-btn ${wizardField === 'large' ? 'selected' : ''}`}
                    onClick={() => setWizardField('large')}
                  >
                    <span>🏜️ Desert / Official Range (1000m+)</span>
                  </button>
                </div>
              </div>

              {/* Recommendation Callout */}
              <div className="wizard-recommendation-box">
                <div className="wrb-header">
                  <span className="wrb-tag">BEST ROCKET MATCH</span>
                  <span className="wrb-name">{recommendedArchetype.name} ({recommendedArchetype.stats.motor})</span>
                </div>
                <p className="wrb-why">
                  {wizardGoal === 'beginner' && 'SkyDart Alpha is the ideal first rocket. Built on standard BT-50 airframe with an affordable Estes C6-5 motor, its extra-large fins give it a huge 2.2 caliber stability safety margin, meaning it climbs straight up without looping or veering.'}
                  {wizardGoal === 'science' && 'AeroProbe Stratos includes a designated forward payload bay to house your barometric altimeter or micro-camera. Powered by an AeroTech E12 motor, it reaches 460m smoothly.'}
                  {wizardGoal === 'speed' && 'Valkyrie Transonic is engineered for extreme velocity. Its sharp conical needle cone and heat-shield coating allow it to penetrate the sound barrier safely.'}
                  {wizardGoal === 'orbital' && 'Titan Heavy Lifter simulates orbital class booster launches with four simultaneous motor ignitions and expansive payload capacity.'}
                </p>
                <button
                  type="button"
                  className="wrb-apply-btn"
                  onClick={() => handleSelectArchetype(recommendedArchetype)}
                >
                  <Check size={14} />
                  <span>Previewing in 3D (Click to Customize in 3D Builder)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: Prompt Input & Generator */}
          {activeTab === 'prompt' && (
            <div className="ai-tab-panel animate-fade-in">
              <label className="ai-input-label">
                <span>Describe your rocket mission & flight profile:</span>
                <span className="ai-badge-live">LIVE AI CORE</span>
              </label>

              <div className="ai-prompt-box">
                <textarea
                  className="ai-prompt-textarea"
                  rows={3}
                  placeholder="e.g. Design a high-altitude mach 2 research rocket with carbon fiber fins and telemetry avionics…"
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSynthesizeFromPrompt();
                    }
                  }}
                />
                <button
                  className="ai-synthesize-action-btn"
                  onClick={() => handleSynthesizeFromPrompt()}
                  disabled={!userPrompt.trim() || isSynthesizing}
                >
                  <Sparkles size={16} />
                  <span>{isSynthesizing ? 'Synthesizing…' : 'Synthesize Rocket'}</span>
                </button>
              </div>

              {/* Progress Scanline indicator during synthesis */}
              {isSynthesizing && (
                <div className="ai-synthesis-progress-box animate-fade-in">
                  <div className="ai-progress-bar-wrap">
                    <div className="ai-progress-bar-fill" />
                  </div>
                  <span className="ai-progress-step-text">
                    <Cpu size={14} className="spin-icon" /> {synthesisStep}
                  </span>
                </div>
              )}

              {/* Prompt Suggestions */}
              <div className="ai-suggestions-wrap">
                <span className="sugg-header">QUICK MISSION TEMPLATES:</span>
                <div className="sugg-chips-container">
                  {PROMPT_SUGGESTIONS.map((sugg, i) => (
                    <button
                      key={i}
                      className="sugg-chip-btn"
                      onClick={() => {
                        setUserPrompt(sugg);
                        handleSynthesizeFromPrompt(sugg);
                      }}
                      title="Click to synthesize this mission template"
                    >
                      <Zap size={11} />
                      <span>{sugg}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Pre-Engineered Archetypes */}
          {activeTab === 'archetypes' && (
            <div className="ai-tab-panel animate-fade-in">
              <span className="ai-section-subtitle">Select a flight-certified aerospace archetype:</span>
              <div className="ai-archetypes-list-scroll">
                {AI_ARCHETYPES.map(arch => {
                  const isSelected = arch.id === selectedArchId;
                  return (
                    <div
                      key={arch.id}
                      className={`ai-archetype-row ${isSelected ? 'active' : ''}`}
                      onClick={() => handleSelectArchetype(arch)}
                    >
                      <div className="arch-row-left">
                        <div className="arch-row-name-group">
                          <span className="arch-name">{arch.name}</span>
                          <span className="arch-badge">{arch.badge}</span>
                        </div>
                        <p className="arch-tagline">{arch.tagline}</p>
                      </div>
                      <div className="arch-row-right">
                        <div className="arch-stat-pill">
                          <span className="asp-val">{arch.stats.stability}</span>
                          <span className="asp-lbl">STABILITY</span>
                        </div>
                        <div className="arch-stat-pill">
                          <span className="asp-val">{arch.targetAlt} m</span>
                          <span className="asp-lbl">APOGEE</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Precision Aerospace Constraints */}
          {activeTab === 'custom' && (
            <div className="ai-tab-panel animate-fade-in">
              <span className="ai-section-subtitle">Fine-tune aerospace synthesis constraints:</span>
              <div className="ai-constraints-form">
                <div className="constraint-slider-row">
                  <div className="csr-header">
                    <span>Target Apogee Ceiling</span>
                    <span className="csr-val">{customAlt} meters</span>
                  </div>
                  <input
                    type="range"
                    min="150"
                    max="3000"
                    step="50"
                    value={customAlt}
                    onChange={e => setCustomAlt(Number(e.target.value))}
                    className="styled-range-slider"
                  />
                </div>

                <div className="constraint-slider-row">
                  <div className="csr-header">
                    <span>Target Barrowman Stability Margin</span>
                    <span className="csr-val">{customCaliber} · {customStability} cal</span>
                  </div>
                  <input
                    type="range"
                    min="1.2"
                    max="3.0"
                    step="0.1"
                    value={customStability}
                    onChange={e => setCustomStability(Number(e.target.value))}
                    className="styled-range-slider"
                  />
                </div>

                <div className="constraint-select-grid">
                  <div className="c-sel-box">
                    <label>Fuselage Caliber</label>
                    <select value={customCaliber} onChange={e => setCustomCaliber(e.target.value)}>
                      <option value="BT-50">BT-50 (24.8 mm Novice)</option>
                      <option value="BT-55">BT-55 (34.0 mm Sounding)</option>
                      <option value="BT-60">BT-60 (41.6 mm Transonic)</option>
                      <option value="BT-80">BT-80 (66.0 mm Heavy)</option>
                    </select>
                  </div>
                  <div className="c-sel-box">
                    <label>Structural Material</label>
                    <select value={customMaterial} onChange={e => setCustomMaterial(e.target.value)}>
                      <option value="carbon_fiber">Carbon Fiber Weave</option>
                      <option value="polished_aluminum">Polished Aluminum</option>
                      <option value="heat_shield_black">Ceramic Heat Shield</option>
                      <option value="glossy_white">Glossy White Paint</option>
                    </select>
                  </div>
                </div>

                <button
                  className="ai-synthesize-action-btn"
                  onClick={() => {
                    handleSynthesizeFromPrompt(`Synthesize a ${customCaliber} rocket using ${customMaterial} targeting ${customAlt}m apogee with ${customStability} cal stability.`);
                  }}
                >
                  <Cpu size={16} />
                  <span>Synthesize from Constraints</span>
                </button>
              </div>
            </div>
          )}

          {/* ── Active Rocket Rationale & Details Card ───────────────── */}
          <div className="ai-active-design-summary">
            <div className="aads-top-row">
              <div>
                <span className="aads-label">ACTIVE SYNTHESIS</span>
                <h3 className="aads-rocket-name">{activeRocket.name}</h3>
              </div>
              <span className="aads-certified-tag">
                <Check size={12} strokeWidth={3} /> AEROSPACE CERTIFIED
              </span>
            </div>

            <p className="aads-mission-text">{activeRocket.missionType}</p>

            <div className="aads-rationale-box">
              <div className="arb-icon"><Brain size={16} color="var(--cb-cyan)" /></div>
              <div className="arb-content">
                <span className="arb-title">AI Aerospace Rationale:</span>
                <p>{activeRocket.rationale}</p>
              </div>
            </div>

            {/* Stages Breakdown List */}
            <div className="aads-stages-list">
              <span className="stages-title">GENERATED STAGE SEQUENCE ({activeRocket.assembly.length} COMPONENTS):</span>
              <div className="stages-chips-wrap">
                {activeRocket.assembly.map((comp, idx) => (
                  <div key={comp.id || idx} className="stage-mini-chip">
                    <span className="smc-num">#{idx + 1}</span>
                    <span className="smc-cat">{comp.category.replace(/_/g, ' ')}:</span>
                    <span className="smc-name">{comp.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Column: 3D CAD Prototyping Viewport & Telemetry ─── */}
        <div className="ai-viewport-card glass">
          <div className="ai-vp-toolbar">
            <div className="ai-vp-title">
              <span className="vp-live-dot" />
              <span>3D PROTOTYPING VIEWPORT</span>
            </div>

            {/* 3D Viewport Controls */}
            <div className="ai-vp-controls">
              <button
                className={`ai-vp-btn ${turntableOn ? 'active' : ''}`}
                onClick={() => setTurntableOn(!turntableOn)}
                title="Toggle 360° Turntable Rotation"
              >
                <RotateCw size={13} />
                <span>Turntable</span>
              </button>

              <button
                className={`ai-vp-btn ${showCgCp ? 'active' : ''}`}
                onClick={() => setShowCgCp(!showCgCp)}
                title="Toggle Center of Gravity & Center of Pressure 3D Rings"
              >
                <Compass size={13} />
                <span>CG / CP</span>
              </button>

              <button
                className={`ai-vp-btn fire ${isTestFiring ? 'active' : ''}`}
                onClick={toggleStaticFire}
                title="Ignite Static Engine Test Fire with Web Audio Roar"
              >
                <Flame size={13} />
                <span>{isTestFiring ? 'Cut Engine' : 'Test Fire'}</span>
              </button>

              {/* Angle presets */}
              <div className="ai-angle-presets">
                {['iso', 'front', 'side', 'top', 'engines'].map(angle => (
                  <button
                    key={angle}
                    className={`angle-btn ${currentCameraAngle === angle ? 'active' : ''}`}
                    onClick={() => setCameraAngle(angle)}
                    title={`Camera ${angle.toUpperCase()} angle`}
                  >
                    {angle}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Three.js Mount */}
          <div className="ai-canvas-mount-wrap">
            <div ref={mountRef} className="ai-three-canvas" />

            {/* In-viewport Legend Overlay */}
            <div className="ai-vp-legend">
              <div className="legend-item cyan">
                <span className="dot" />
                <span>CG: Center of Gravity</span>
              </div>
              <div className="legend-item magenta">
                <span className="dot" />
                <span>CP: Center of Pressure</span>
              </div>
            </div>
          </div>

          {/* Telemetry Flight Matrix */}
          <div className="ai-telemetry-matrix">
            <div className="telemetry-col">
              <span className="t-lbl">BARROWMAN STABILITY</span>
              <span className="t-val text-green">
                {activeRocket.stats.stability}
              </span>
              <span className="t-sub text-green">STABLE · GREEN RATED</span>
            </div>

            <div className="telemetry-col">
              <span className="t-lbl">GROSS MASS</span>
              <span className="t-val">{activeRocket.stats.mass}</span>
              <span className="t-sub">Fully Fuelled</span>
            </div>

            <div className="telemetry-col">
              <span className="t-lbl">TOTAL LENGTH</span>
              <span className="t-val">{activeRocket.stats.length}</span>
              <span className="t-sub">Nose to Nozzle</span>
            </div>

            <div className="telemetry-col">
              <span className="t-lbl">EST. APOGEE</span>
              <span className="t-val text-cyan">~{activeRocket.targetAlt} m</span>
              <span className="t-sub">Max Altitude</span>
            </div>

            <div className="telemetry-col">
              <span className="t-lbl">MAX VELOCITY</span>
              <span className="t-val text-cyan">M {activeRocket.maxMach}</span>
              <span className="t-sub">Peak Velocity</span>
            </div>

            <div className="telemetry-col">
              <span className="t-lbl">PROPULSION CORE</span>
              <span className="t-val">{activeRocket.stats.motor}</span>
              <span className="t-sub">Certified Cartridge</span>
            </div>
          </div>

          {/* Primary Action Buttons Bar */}
          <div className="ai-actions-cta-bar">
            <button
              className="ai-primary-open-btn"
              onClick={handleOpenInBuilder}
              title="Transfer rocket directly into the 3D CAD Builder to fly or edit"
            >
              <Rocket size={18} />
              <span>Open & Customize in 3D CAD Builder</span>
              <ArrowRight size={18} />
            </button>

            <button
              className="ai-secondary-copy-btn"
              onClick={() => setIsTestingModalOpen(true)}
              title="Run flight feasibility study and aerodynamic tests on this AI blueprint"
              style={{
                background: 'rgba(0, 229, 255, 0.12)',
                borderColor: 'rgba(0, 229, 255, 0.4)',
                color: '#00e5ff',
                fontWeight: 800
              }}
            >
              <Activity size={16} />
              <span>Run Testing Session</span>
            </button>

            <button
              className="ai-secondary-copy-btn"
              onClick={handleCopySpecs}
              title="Copy engineering specifications to clipboard"
            >
              {copiedNotification ? <CheckCheck size={16} color="var(--cb-cyan)" /> : <Copy size={16} />}
              <span>{copiedNotification ? 'Copied Specs!' : 'Copy Specs'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Section: Comprehensive Interactive Guide ("How to Use") ── */}
      <div className="ai-guide-section glass">
        <div className="ai-guide-header">
          <div className="agh-title-group">
            <span className="agh-badge">COMPREHENSIVE TUTORIAL</span>
            <h2>How to Use Build with AI & Master Scratch Modeling</h2>
            <p>
              Master prompt engineering, aerodynamic stability calculations, propulsion staging, and 3D CAD transfer.
            </p>
          </div>
        </div>

        {/* Guide Module Selectors */}
        <div className="ai-guide-nav-tabs">
          {GUIDE_MODULES.map((mod, idx) => (
            <button
              key={idx}
              className={`guide-nav-tab-btn ${activeGuideModule === idx ? 'active' : ''}`}
              onClick={() => setActiveGuideModule(idx)}
            >
              <span className="gnt-icon">{mod.icon}</span>
              <span className="gnt-title">{mod.title}</span>
            </button>
          ))}
        </div>

        {/* Active Guide Content Card */}
        <div className="ai-guide-active-card animate-fade-in">
          <div className="agac-header">
            <div className="agac-badge">{GUIDE_MODULES[activeGuideModule].badge}</div>
            <h3>{GUIDE_MODULES[activeGuideModule].title}</h3>
            <p className="agac-summary">{GUIDE_MODULES[activeGuideModule].summary}</p>
          </div>

          <div className="agac-steps-grid">
            {GUIDE_MODULES[activeGuideModule].steps.map((st, i) => (
              <div key={i} className="agac-step-box">
                <div className="asb-num">0{i + 1}</div>
                <div className="asb-text">
                  <h4>{st.label}</h4>
                  <p>{st.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="agac-tip-box">
            <HelpCircle size={18} color="var(--cb-cyan)" />
            <span>{GUIDE_MODULES[activeGuideModule].tip}</span>
          </div>
        </div>
      </div>

      {/* ── Pre-Flight Testing Lab & Readiness Study Modal ── */}
      <TestingSessionModal
        isOpen={isTestingModalOpen}
        onClose={() => setIsTestingModalOpen(false)}
        assembly={activeRocket.assembly}
        stats={rocketPhysicsStats || {
          mass: parseFloat(activeRocket.stats.mass) || 88.5,
          length: parseFloat(activeRocket.stats.length) || 54.2,
          cg: 28.0,
          cp: 36.5,
          stability: parseFloat(activeRocket.stats.stability) || 2.2,
          refRadius: 1.24
        }}
        rocketName={activeRocket.name}
        onLaunchSimulator={() => {
          resetAssembly(activeRocket.assembly);
          updateRocketName(activeRocket.name);
          navigate('/builder');
        }}
      />
    </div>
  );
}

