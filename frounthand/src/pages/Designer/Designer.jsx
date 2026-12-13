import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRocket } from '../../context/RocketContext';
import * as THREE from 'three';
import './Designer.css';

import {
  Search, Sliders, BookOpen, ArrowRight,
  Flame, Shield, Activity, Layers,
  Scale, Zap, Sparkles, ChevronRight, Info, Gauge,
  Rocket, History, Play
} from 'lucide-react';

import { WEB_MATERIALS, MOTOR_CATALOGUE, getPhysicalProperties } from '../../utils/rocketPhysics';
import { ROCKET_PRESETS, PRESET_BY_ID } from '../../utils/rocketPresets';
import { ROCKET_ENCYCLOPEDIA, ROCKET_CATEGORIES, getEncyclopediaEntry } from '../../utils/rocketEncyclopedia';

const Designer = () => {
  const navigate = useNavigate();
  const {
    rocket,
    assembly,
    stats: ctxStats,
    rocketName,
    updateNoseCone,
    updateBodyTube,
    updateFinSet,
    updateMotor,
    updateRocketName,
    resetAssembly
  } = useRocket();

  // Find initial preset based on current rocket name or default to 'falcon-9'
  const initialPreset = useMemo(() => {
    const found = ROCKET_PRESETS.find(p => p.name.toLowerCase() === (rocketName || '').toLowerCase());
    return found ? found.id : 'falcon-9';
  }, [rocketName]);

  const [selectedRocketId, setSelectedRocketId] = useState(initialPreset);
  const [viewMode, setViewMode] = useState('dossier'); // 'dossier' | 'cad' | 'compare'
  const [dossierTab, setDossierTab] = useState('specs'); // 'specs' | 'engineering' | 'history' | 'trivia'
  const [cadTab, setCadTab] = useState('nose'); // 'nose' | 'body' | 'fins' | 'motor'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareId, setCompareId] = useState('starship');

  // 3D Viewport Controls
  const [turntable, setTurntable] = useState(true);
  const [hologramMode, setHologramMode] = useState(false);
  const [ghostMode, setGhostMode] = useState(false);
  const [showCGCP, setShowCGCP] = useState(true);
  const [exploded, setExploded] = useState(0); // 0 = assembled, 1 = max exploded
  const [isTestFiring, setIsTestFiring] = useState(false);

  const mountRef = useRef(null);
  const turntableRef = useRef(turntable);
  turntableRef.current = turntable;

  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;

  const isTestFiringRef = useRef(isTestFiring);
  isTestFiringRef.current = isTestFiring;

  // Selected encyclopedia entry
  const encyclopedia = useMemo(() => {
    return getEncyclopediaEntry(selectedRocketId);
  }, [selectedRocketId]);

  // Comparison encyclopedia entry
  const compareEncyclopedia = useMemo(() => {
    return getEncyclopediaEntry(compareId);
  }, [compareId]);

  // Telemetry stats
  const stats = ctxStats ?? getPhysicalProperties(rocket, assembly);

  // Filtered rockets for left explorer
  const filteredRockets = useMemo(() => {
    return ROCKET_PRESETS.filter(p => {
      const entry = ROCKET_ENCYCLOPEDIA[p.id];
      const matchesCategory = categoryFilter === 'all' || (entry && entry.categoryGroup === categoryFilter);
      const matchesSearch = !searchQuery || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entry && entry.operator.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, searchQuery]);

  // Select a preset rocket
  const handleSelectModel = (presetId) => {
    setSelectedRocketId(presetId);
    const p = ROCKET_PRESETS.find(x => x.id === presetId);
    if (p) {
      updateRocketName(p.name);
      resetAssembly(p.assembly);
    }
  };

  // ══════════════════════════════════════════════════════════════
  //  THREE.JS HIGH-FIDELITY ROCKET CAD RENDERER
  // ══════════════════════════════════════════════════════════════
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 580;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06060c);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 85);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
    keyLight.position.set(50, 70, 60);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.65);
    rimLight.position.set(-60, -20, -50);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xff00d4, 0.35);
    fillLight.position.set(40, -40, -40);
    scene.add(fillLight);

    // Cyberpunk Grid Platform
    const gridHelper = new THREE.GridHelper(120, 60, 0x00e5ff, 0x111625);
    gridHelper.position.y = -42;
    scene.add(gridHelper);

    // Root Group
    const rocketRootGroup = new THREE.Group();
    scene.add(rocketRootGroup);

    const disposables = [];
    const _geo = (g) => { disposables.push(g); return g; };
    const _mat = (matKey, extra = {}) => {
      if (hologramMode) {
        const hMat = new THREE.MeshBasicMaterial({
          color: 0x00e5ff,
          wireframe: true,
          transparent: true,
          opacity: 0.75,
          ...extra,
        });
        disposables.push(hMat);
        return hMat;
      }
      const cfg = WEB_MATERIALS[matKey] || WEB_MATERIALS.polished_aluminum;
      const stdMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        metalness: cfg.metalness,
        roughness: cfg.roughness,
        transparent: ghostMode || Boolean(extra.transparent),
        opacity: ghostMode ? 0.35 : (extra.opacity ?? 1.0),
        side: THREE.DoubleSide,
        ...extra,
      });
      disposables.push(stdMat);
      return stdMat;
    };

    // Determine scale for visualization
    const nose = rocket.noseCone;
    const tube = rocket.bodyTube;
    const fins = rocket.finSet;
    const curAssembly = assembly && assembly.length > 0 ? assembly : [];

    const exp = explodedRef.current; // explosion factor

    // ── Build Assembly Geometry ─────────────────────────────────
    // A. Nose Cone
    let noseGeo;
    if (nose.shape === 'Ogive') {
      const pts = [];
      const rho = (nose.radius ** 2 + nose.length ** 2) / (2 * Math.max(0.1, nose.radius));
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const z = (i / steps) * nose.length;
        const r = Math.sqrt(Math.max(0, rho ** 2 - (nose.length - z) ** 2)) + nose.radius - rho;
        pts.push(new THREE.Vector2(Math.max(0.01, r), -z));
      }
      noseGeo = _geo(new THREE.LatheGeometry(pts, 36));
    } else {
      noseGeo = _geo(new THREE.ConeGeometry(nose.radius, nose.length, 36));
      noseGeo.translate(0, -nose.length / 2, 0);
    }

    const noseMesh = new THREE.Mesh(noseGeo, _mat(nose.material));
    noseMesh.position.y = exp * 12.0; // moves up when exploded
    rocketRootGroup.add(noseMesh);

    // Launch Escape Tower if present (Saturn V, SLS, etc.)
    const hasEscapeTower = curAssembly.some(c =>
      c.name?.toLowerCase().includes('escape') ||
      c.name?.toLowerCase().includes('abort') ||
      c.type === 'Escape Tower'
    );
    if (hasEscapeTower) {
      const towerGroup = new THREE.Group();
      towerGroup.position.y = exp * 12.0;
      const trussMat = _mat('polished_aluminum');
      const legGeo = _geo(new THREE.CylinderGeometry(0.08, 0.08, 6.0, 8));
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const leg = new THREE.Mesh(legGeo, trussMat);
        leg.position.set(Math.cos(ang) * 0.9, 3.0, Math.sin(ang) * 0.9);
        leg.rotation.z = Math.cos(ang) * 0.12;
        leg.rotation.x = Math.sin(ang) * 0.12;
        towerGroup.add(leg);
      }
      const motorCap = new THREE.Mesh(_geo(new THREE.ConeGeometry(0.4, 2.5, 16)), _mat('glossy_white'));
      motorCap.position.y = 6.8;
      towerGroup.add(motorCap);
      rocketRootGroup.add(towerGroup);
    }

    // B. Fuselage & Payload Segments
    const fuseSegs = curAssembly.filter(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
    let currentY = -nose.length;

    if (fuseSegs.length === 0) {
      const g = _geo(new THREE.CylinderGeometry(tube.radius, tube.radius, tube.length, 36, 1, true));
      g.translate(0, -tube.length / 2, 0);
      const m = new THREE.Mesh(g, _mat(tube.material));
      m.position.y = currentY;
      rocketRootGroup.add(m);
      currentY -= tube.length;
    } else {
      fuseSegs.forEach((seg, i) => {
        const r = seg.radius ?? tube.radius;
        const len = seg.length ?? 30;
        const segGroup = new THREE.Group();
        const segExpOffset = -exp * (i * 4.5);
        segGroup.position.y = currentY + segExpOffset;

        const g = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, true));
        g.translate(0, -len / 2, 0);
        const m = new THREE.Mesh(g, _mat(seg.material ?? tube.material));
        segGroup.add(m);

        // Payload Bay Internal Core (satellite, solar panels, antenna dish)
        if (seg.category === 'PAYLOAD' || ghostMode || exp > 0) {
          const satCore = new THREE.Group();
          satCore.position.y = -len / 2;

          const satBox = new THREE.Mesh(
            _geo(new THREE.BoxGeometry(r * 0.85, len * 0.55, r * 0.85)),
            _mat('metallic_gold')
          );
          satCore.add(satBox);

          const panelGeo = _geo(new THREE.BoxGeometry(r * 1.8, len * 0.35, 0.1));
          const panels = new THREE.Mesh(panelGeo, _mat('carbon_fiber'));
          satCore.add(panels);

          const dishGeo = _geo(new THREE.SphereGeometry(r * 0.35, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5));
          const dish = new THREE.Mesh(dishGeo, _mat('polished_aluminum'));
          dish.position.y = len * 0.3;
          satCore.add(dish);

          segGroup.add(satCore);
        }

        // Interstage Separation Coupler Ring
        if (i > 0 && i < fuseSegs.length - 1) {
          const latchRing = new THREE.Mesh(
            _geo(new THREE.TorusGeometry(r * 1.015, 0.12, 8, 36)),
            _mat('carbon_fiber')
          );
          latchRing.rotation.x = Math.PI / 2;
          latchRing.position.y = 0;
          segGroup.add(latchRing);
        }

        rocketRootGroup.add(segGroup);
        currentY -= len;
      });
    }

    // C. Fin Sets & Aerodynamic Surfaces (Grid Fins, Legs, Canards, Swept)
    const allFinSets = curAssembly.filter(c => c.category === 'FIN_SET');
    const finSetsToRender = allFinSets.length > 0 ? allFinSets : [fins];

    finSetsToRender.forEach((finComp, setIdx) => {
      const r_tube = tube.radius;
      const count = finComp.count ?? 4;
      const finZOffset = finComp.zOffset ?? (nose.length + tube.length * 0.8);
      const finYPos = -(nose.length + finZOffset) - exp * (setIdx * 4.0);
      const finMat = _mat(finComp.material ?? 'balsa_wood');

      const isGridFin = finComp.type === 'Grid Fins' || finComp.name?.toLowerCase().includes('grid');
      const isLegs = finComp.type === 'Landing Legs' || finComp.name?.toLowerCase().includes('leg');
      const isDeltaWing = finComp.type === 'Delta Wings' || finComp.name?.toLowerCase().includes('delta');
      const isFlaps = finComp.name?.toLowerCase().includes('flap');

      const finGroup = new THREE.Group();
      finGroup.position.y = finYPos;

      const radialExp = 1 + exp * 0.6;

      if (isGridFin) {
        // Authentic SpaceX Titanium Grid Fin lattice
        const gw = (finComp.span ?? 3.8);
        const gh = (finComp.rootChord ?? 4.0);
        const gt = 0.35;

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const gridMeshGroup = new THREE.Group();

          const frameBox = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt, gh, gw)), finMat);
          frameBox.position.set(0, 0, gw / 2);
          gridMeshGroup.add(frameBox);

          // Internal lattice crossbars
          for (let b = 1; b <= 3; b++) {
            const barH = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt * 0.7, 0.08, gw)), finMat);
            barH.position.set(0, (gh / 4) * b - gh / 2, gw / 2);
            gridMeshGroup.add(barH);

            const barV = new THREE.Mesh(_geo(new THREE.BoxGeometry(gt * 0.7, gh, 0.08)), finMat);
            barV.position.set(0, 0, (gw / 4) * b);
            gridMeshGroup.add(barV);
          }

          gridMeshGroup.position.x = Math.cos(angle) * (r_tube * radialExp);
          gridMeshGroup.position.z = Math.sin(angle) * (r_tube * radialExp);
          gridMeshGroup.rotation.y = angle;
          finGroup.add(gridMeshGroup);
        }
      } else if (isLegs) {
        // Deployable Falcon Landing Struts
        const legLen = (finComp.rootChord ?? 8.0) * 1.6;
        const legGeo = _geo(new THREE.CylinderGeometry(0.18, 0.28, legLen, 8));
        const footGeo = _geo(new THREE.BoxGeometry(0.6, 0.2, 1.0));

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const legGroup = new THREE.Group();
          const strut = new THREE.Mesh(legGeo, finMat);
          strut.position.set(0, -legLen / 2, 0);
          strut.rotation.z = -0.22;
          legGroup.add(strut);

          const foot = new THREE.Mesh(footGeo, _mat('carbon_fiber'));
          foot.position.set(0.6, -legLen, 0);
          legGroup.add(foot);

          legGroup.position.x = Math.cos(angle) * (r_tube * radialExp);
          legGroup.position.z = Math.sin(angle) * (r_tube * radialExp);
          legGroup.rotation.y = angle;
          finGroup.add(legGroup);
        }
      } else if (isFlaps || isDeltaWing) {
        // Wide aerodynamic flaps / delta wings
        const span = finComp.span ?? 8.0;
        const root = finComp.rootChord ?? 12.0;
        const tip = finComp.tipChord ?? 4.0;
        const sweep = finComp.sweepLength ?? 6.0;

        const wingShape = new THREE.Shape();
        wingShape.moveTo(r_tube, 0);
        wingShape.lineTo(r_tube + span, -sweep);
        wingShape.lineTo(r_tube + span, -(sweep + tip));
        wingShape.lineTo(r_tube, -root);
        wingShape.closePath();

        const wingGeo = _geo(new THREE.ExtrudeGeometry(wingShape, { steps: 1, depth: 0.5, bevelEnabled: false }));
        wingGeo.translate(0, 0, -0.25);

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const wm = new THREE.Mesh(wingGeo, finMat);
          wm.position.x = Math.cos(angle) * (r_tube * (radialExp - 1));
          wm.position.z = Math.sin(angle) * (r_tube * (radialExp - 1));
          wm.rotation.y = angle;
          finGroup.add(wm);
        }
      } else {
        // Standard extruded aerodynamic swept fins
        const span = finComp.span ?? 5.0;
        const root = finComp.rootChord ?? 8.0;
        const tip = finComp.tipChord ?? 4.0;
        const sweep = finComp.sweepLength ?? 3.0;
        const thick = Math.max(0.12, finComp.thickness ?? 0.25);

        const finShape = new THREE.Shape();
        finShape.moveTo(r_tube, 0);
        finShape.lineTo(r_tube + span, -sweep);
        finShape.lineTo(r_tube + span, -(sweep + tip));
        finShape.lineTo(r_tube, -root);
        finShape.closePath();

        const finGeo = _geo(new THREE.ExtrudeGeometry(finShape, { steps: 1, depth: thick, bevelEnabled: false }));
        finGeo.translate(0, 0, -thick / 2);

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const fm = new THREE.Mesh(finGeo, finMat);
          fm.position.x = Math.cos(angle) * (r_tube * (radialExp - 1));
          fm.position.z = Math.sin(angle) * (r_tube * (radialExp - 1));
          fm.rotation.y = angle;
          finGroup.add(fm);
        }
      }

      rocketRootGroup.add(finGroup);
    });

    // D. Motor Mount & Engine Nozzle Clusters
    const motorMount = curAssembly.find(c => c.category === 'MOTOR_MOUNT') ?? rocket.motor ?? {};
    const clusterCount = motorMount.clusterCount ?? 1;
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.y = currentY - exp * 8.0;

    // Aft Thrust Puck Baseplate
    const plateGeo = _geo(new THREE.CylinderGeometry(tube.radius * 0.98, tube.radius * 0.98, 0.4, 32));
    const plate = new THREE.Mesh(plateGeo, _mat('heat_shield_black'));
    nozzleGroup.add(plate);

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
        color: 0x222228,
        metalness: 0.95,
        roughness: 0.15,
      });
      disposables.push(bMat);
      return new THREE.Mesh(bGeo, bMat);
    };

    if (clusterCount === 33) {
      // Super Heavy 33-Raptor Mega Cluster (3 center + 10 mid + 20 outer ring)
      const bR = tube.radius * 0.14;
      const bH = 2.4;
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * (tube.radius * 0.22), 0, Math.sin(ang) * (tube.radius * 0.22));
        nozzleGroup.add(b);
      }
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * (tube.radius * 0.52), 0, Math.sin(ang) * (tube.radius * 0.52));
        nozzleGroup.add(b);
      }
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * (tube.radius * 0.82), 0, Math.sin(ang) * (tube.radius * 0.82));
        nozzleGroup.add(b);
      }
    } else if (clusterCount === 9) {
      // SpaceX Octaweb 9-Merlin Cluster (1 center + 8 perimeter)
      const bR = tube.radius * 0.28;
      const bH = 3.0;
      const ringR = tube.radius * 0.62;
      const centerBell = createBell(bR, bH);
      nozzleGroup.add(centerBell);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
        nozzleGroup.add(b);
      }
    } else if (clusterCount === 5) {
      // Saturn V 5x F-1 Heavy Rocket Engines
      const bR = tube.radius * 0.42;
      const bH = 4.2;
      const ringR = tube.radius * 0.52;
      const centerBell = createBell(bR, bH);
      nozzleGroup.add(centerBell);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
        nozzleGroup.add(b);
      }
    } else if (clusterCount === 4) {
      // SLS 4x RS-25 Quad Engines
      const bR = tube.radius * 0.42;
      const bH = 3.8;
      const ringR = tube.radius * 0.48;
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
        nozzleGroup.add(b);
      }
    } else if (clusterCount === 3) {
      // Space Shuttle 3x SSME Triangle
      const bR = tube.radius * 0.45;
      const bH = 3.8;
      const ringR = tube.radius * 0.45;
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const b = createBell(bR, bH);
        b.position.set(Math.cos(ang) * ringR, 0, Math.sin(ang) * ringR);
        nozzleGroup.add(b);
      }
    } else {
      // High-Detail Single Bell
      const bR = tube.radius * 0.72;
      const bH = 4.0;
      const singleBell = createBell(bR, bH);
      nozzleGroup.add(singleBell);
    }

    // Static Test Fire Exhaust Plume
    const plumeGroup = new THREE.Group();
    plumeGroup.name = 'exhaustPlume';
    const flameGeo = _geo(new THREE.ConeGeometry(tube.radius * 1.1, 14.0, 32));
    flameGeo.translate(0, -7.0, 0);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff4500,
      transparent: true,
      opacity: 0.85,
    });
    disposables.push(flameMat);
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    plumeGroup.add(flameMesh);

    // Inner bright core
    const coreGeo = _geo(new THREE.ConeGeometry(tube.radius * 0.6, 11.0, 32));
    coreGeo.translate(0, -5.5, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.95,
    });
    disposables.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    plumeGroup.add(coreMesh);

    // Shock diamond rings
    for (let d = 1; d <= 4; d++) {
      const diamondGeo = _geo(new THREE.TorusGeometry(tube.radius * 0.35 * (1 - d * 0.15), 0.1, 8, 24));
      const diamondMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
      disposables.push(diamondMat);
      const dm = new THREE.Mesh(diamondGeo, diamondMat);
      dm.rotation.x = Math.PI / 2;
      dm.position.y = -d * 2.5;
      plumeGroup.add(dm);
    }

    plumeGroup.visible = false;
    nozzleGroup.add(plumeGroup);
    rocketRootGroup.add(nozzleGroup);

    // E. Center of Gravity (CG) and Center of Pressure (CP) Indicators
    if (showCGCP) {
      // Blue CG Sphere
      const cgGeo = _geo(new THREE.SphereGeometry(1.0, 16, 16));
      const cgMat = new THREE.MeshStandardMaterial({
        color: 0x2979ff,
        emissive: 0x2979ff,
        emissiveIntensity: 0.6,
      });
      disposables.push(cgMat);
      const cgMesh = new THREE.Mesh(cgGeo, cgMat);
      cgMesh.position.set(0, -stats.cg, 0);
      rocketRootGroup.add(cgMesh);

      // Red CP Wireframe Ring
      const cpGeo = _geo(new THREE.TorusGeometry(tube.radius * 1.35, 0.12, 8, 32));
      const cpMat = new THREE.MeshStandardMaterial({
        color: 0xff1744,
        emissive: 0xff1744,
        emissiveIntensity: 0.8,
      });
      disposables.push(cpMat);
      const cpMesh = new THREE.Mesh(cpGeo, cpMat);
      cpMesh.rotation.x = Math.PI / 2;
      cpMesh.position.set(0, -stats.cp, 0);
      rocketRootGroup.add(cpMesh);
    }

    // Center rocket vertically in viewport
    const totalVisualLength = nose.length + tube.length;
    rocketRootGroup.position.y = totalVisualLength / 2;

    // ── Mouse & Wheel Orbit Controls ─────────────────────────────
    let isDragging = false;
    let prevX = 0, prevY = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      rocketRootGroup.rotation.y += dx * 0.012;
      rocketRootGroup.rotation.x += dy * 0.012;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onMouseUp = () => { isDragging = false; };

    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.min(180, Math.max(30, camera.position.z + e.deltaY * 0.08));
    };

    container.addEventListener('mousedown', onMouseDown);
    container.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (turntableRef.current) {
        rocketRootGroup.rotation.y += 0.5 * delta;
      }

      if (isTestFiringRef.current) {
        plumeGroup.visible = true;
        const s = 0.95 + Math.random() * 0.12;
        plumeGroup.scale.set(s, s * (0.9 + Math.random() * 0.2), s);
      } else {
        plumeGroup.visible = false;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      container.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);

      disposables.forEach(d => d.dispose());
      renderer.dispose();
    };
  }, [
    rocket,
    assembly,
    stats.cg,
    stats.cp,
    hologramMode,
    ghostMode,
    showCGCP,
    exploded,
  ]);

  return (
    <div className="designer-page animate-fade-in">
      {/* ── TOP MISSION CONTROL HEADER ──────────────────────────── */}
      <header className="designer-header glass">
        <div className="header-left">
          <div className="title-row">
            <span className="brand-pill">
              <Sparkles size={14} className="spin-icon" /> AEROLAUNCH RESEARCH CAD
            </span>
            <h1 className="designer-main-title">Rocket Designer &amp; Tech Dossier</h1>
          </div>
          <p className="designer-subtitle">
            Authoritative aerospace engineering encyclopedia, 3D CAD tuning, and real-world mission telemetry.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mode-toggle-group">
          <button
            className={`mode-btn ${viewMode === 'dossier' ? 'active' : ''}`}
            onClick={() => setViewMode('dossier')}
          >
            <BookOpen size={16} /> Technical Dossier
          </button>
          <button
            className={`mode-btn ${viewMode === 'cad' ? 'active' : ''}`}
            onClick={() => setViewMode('cad')}
          >
            <Sliders size={16} /> CAD Studio
          </button>
          <button
            className={`mode-btn ${viewMode === 'compare' ? 'active' : ''}`}
            onClick={() => setViewMode('compare')}
          >
            <Scale size={16} /> Compare Fleet
          </button>
        </div>

        {/* Global Action Launchers */}
        <div className="header-actions">
          <button
            className="action-btn simulator-btn"
            onClick={() => navigate('/simulator')}
            title="Launch current design in the 3D Physics Flight Simulator"
          >
            <Rocket size={16} /> Launch Simulator
          </button>
          <button
            className="action-btn builder-btn"
            onClick={() => navigate('/builder')}
            title="Open in full Multi-Stage Rocket Assembly Builder"
          >
            <Zap size={16} /> Advanced Builder <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* ── MAIN 3-COLUMN WORKSPACE ────────────────────────────── */}
      <div className="designer-grid">
        
        {/* ── 1. LEFT COLUMN: MODEL FLEET EXPLORER ─────────────── */}
        <aside className="fleet-explorer glass">
          <div className="explorer-header">
            <div className="explorer-title-wrap">
              <span className="explorer-badge">FLEET CATALOG</span>
              <h3>Iconic Launchers ({ROCKET_PRESETS.length})</h3>
            </div>
            {/* Search Box */}
            <div className="explorer-search">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                placeholder="Search models, engines, operators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')}>×</button>
              )}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="category-chips">
            {ROCKET_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`category-chip ${categoryFilter === cat.id ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat.id)}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* List of Models */}
          <div className="model-cards-list custom-scrollbar">
            {filteredRockets.map(p => {
              const entry = ROCKET_ENCYCLOPEDIA[p.id] || {};
              const isSelected = selectedRocketId === p.id;
              return (
                <div
                  key={p.id}
                  className={`model-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectModel(p.id)}
                >
                  <div className="card-thumb">{p.thumbnail}</div>
                  <div className="card-info">
                    <div className="card-header-line">
                      <span className="card-name">{p.name}</span>
                      <span className="card-operator-flag">{entry.countryFlag}</span>
                    </div>
                    <div className="card-sub">{entry.operator || 'Model Rocket'} · {entry.category || 'Launcher'}</div>
                    <div className="card-pills">
                      <span className="pill spec">{entry.specs?.height_m ? `${entry.specs.height_m}m` : 'Hobby'}</span>
                      <span className="pill thrust">{entry.propulsion?.liftoffThrust_kN ? `${entry.propulsion.liftoffThrust_kN.toLocaleString()} kN` : 'APCP'}</span>
                      <span className="pill status">{entry.status || 'Active'}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="card-arrow" />
                </div>
              );
            })}

            {filteredRockets.length === 0 && (
              <div className="empty-search">
                <Info size={24} />
                <p>No models match your search criteria.</p>
                <button onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}>
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* ── 2. CENTER COLUMN: 3D VIEWPORT & HUD ───────────────── */}
        <section className="viewport-stage glass">
          <div className="stage-top-bar">
            <div className="stage-model-hero">
              <span className="hero-emoji">{PRESET_BY_ID[selectedRocketId]?.thumbnail || '🚀'}</span>
              <div>
                <h2 className="hero-title">{rocketName}</h2>
                <span className="hero-category-label">
                  {encyclopedia.operator} · {encyclopedia.category} · {encyclopedia.countryFlag}
                </span>
              </div>
            </div>

            {/* Quick 3D Controls */}
            <div className="stage-controls">
              <button
                className={`stage-btn ${turntable ? 'active' : ''}`}
                onClick={() => setTurntable(!turntable)}
                title="360° Automatic Turntable Rotation"
              >
                🔄 Turntable
              </button>
              <button
                className={`stage-btn ${hologramMode ? 'active' : ''}`}
                onClick={() => {
                  setHologramMode(!hologramMode);
                  if (ghostMode) setGhostMode(false);
                }}
                title="Cyberpunk Wireframe Hologram View"
              >
                🌐 Hologram
              </button>
              <button
                className={`stage-btn ${ghostMode ? 'active' : ''}`}
                onClick={() => {
                  setGhostMode(!ghostMode);
                  if (hologramMode) setHologramMode(false);
                }}
                title="Translucent X-Ray Interior View"
              >
                👻 X-Ray
              </button>
              <button
                className={`stage-btn ${showCGCP ? 'active' : ''}`}
                onClick={() => setShowCGCP(!showCGCP)}
                title="Toggle Center of Gravity & Pressure Markers"
              >
                📍 CG/CP
              </button>
              <button
                className={`stage-btn flame-btn ${isTestFiring ? 'active firing' : ''}`}
                onClick={() => setIsTestFiring(!isTestFiring)}
                title="Static Engine Test Fire Demonstration"
              >
                <Flame size={14} /> {isTestFiring ? 'Stop Fire' : 'Test Fire'}
              </button>
            </div>
          </div>

          {/* Exploded View Slider Bar */}
          <div className="exploded-control-bar">
            <span className="exploded-label">
              <Layers size={14} /> Exploded Staging Inspection:
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={exploded}
              onChange={(e) => setExploded(parseFloat(e.target.value))}
            />
            <span className="exploded-value">{(exploded * 100).toFixed(0)}%</span>
            {exploded > 0 && (
              <button className="reset-exploded-btn" onClick={() => setExploded(0)}>Reset</button>
            )}
          </div>

          {/* Three.js Canvas Container */}
          <div ref={mountRef} className="three-viewport-canvas" />

          {/* Stability & Physics HUD Telemetry Overlay */}
          <div className="viewport-hud-telemetry">
            <div className="hud-metric">
              <span className="hud-label">AIRFRAME LENGTH</span>
              <span className="hud-val">{stats.length.toFixed(1)} cm</span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">TOTAL MASS</span>
              <span className="hud-val">{stats.mass.toFixed(1)} g</span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">STABILITY MARGIN</span>
              <span className={`hud-val stability ${stats.stability < 0.8 ? 'unstable' : stats.stability <= 2.5 ? 'nominal' : 'overstable'}`}>
                {stats.stability.toFixed(2)} cal
              </span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">EST. THRUST</span>
              <span className="hud-val">{rocket.motor.thrust} N</span>
            </div>
            <div className="hud-metric">
              <span className="hud-label">MOTOR CODE</span>
              <span className="hud-val code">{rocket.motor.code}</span>
            </div>
            <div className="hud-legend">
              <div className="legend-chip"><span className="dot cg" /> CG (Center of Mass)</div>
              <div className="legend-chip"><span className="dot cp" /> CP (Aerodynamic Center)</div>
            </div>
          </div>
        </section>

        {/* ── 3. RIGHT COLUMN: TECHNICAL DOSSIER / CAD EDITOR ── */}
        <section className="detail-panel glass">
          
          {/* VIEW MODE: TECHNICAL DOSSIER (ENCYCLOPEDIA) */}
          {viewMode === 'dossier' && (
            <div className="dossier-container animate-fade-in">
              
              {/* Dossier Sub-tabs */}
              <div className="panel-tab-bar">
                <button
                  className={`panel-tab ${dossierTab === 'specs' ? 'active' : ''}`}
                  onClick={() => setDossierTab('specs')}
                >
                  <Activity size={15} /> Specifications
                </button>
                <button
                  className={`panel-tab ${dossierTab === 'engineering' ? 'active' : ''}`}
                  onClick={() => setDossierTab('engineering')}
                >
                  <Zap size={15} /> Deep Dives (YT)
                </button>
                <button
                  className={`panel-tab ${dossierTab === 'history' ? 'active' : ''}`}
                  onClick={() => setDossierTab('history')}
                >
                  <History size={15} /> Flight History
                </button>
                <button
                  className={`panel-tab ${dossierTab === 'trivia' ? 'active' : ''}`}
                  onClick={() => setDossierTab('trivia')}
                >
                  <Sparkles size={15} /> Trivia &amp; Facts
                </button>
              </div>

              {/* TAB 1: SPECS & PROPULSION */}
              {dossierTab === 'specs' && (
                <div className="tab-pane-content custom-scrollbar">
                  
                  {/* Hero Overview Card */}
                  <div className="dossier-hero-card">
                    <div className="hero-flag-header">
                      <span className="flag-icon">{encyclopedia.countryFlag}</span>
                      <div>
                        <h4>{encyclopedia.name}</h4>
                        <p className="hero-sub">{encyclopedia.heroSubtitle}</p>
                      </div>
                    </div>
                    
                    <div className="quick-meta-grid">
                      <div className="meta-item">
                        <span className="lbl">Operator</span>
                        <span className="val">{encyclopedia.operator}</span>
                      </div>
                      <div className="meta-item">
                        <span className="lbl">Status</span>
                        <span className="val status-highlight">{encyclopedia.status}</span>
                      </div>
                      <div className="meta-item">
                        <span className="lbl">First Flight</span>
                        <span className="val">{encyclopedia.firstFlight}</span>
                      </div>
                      <div className="meta-item">
                        <span className="lbl">Launch Cost</span>
                        <span className="val">{encyclopedia.costPerLaunch}</span>
                      </div>
                    </div>
                  </div>

                  {/* Physical Dimensions Section */}
                  <div className="spec-section">
                    <h5 className="section-title"><Gauge size={16} /> Physical Architecture</h5>
                    <div className="spec-table">
                      <div className="spec-row">
                        <span className="spec-key">Total Height</span>
                        <span className="spec-val">{encyclopedia.specs?.height_m} m ({((encyclopedia.specs?.height_m || 0) * 3.28084).toFixed(1)} ft)</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Core Diameter</span>
                        <span className="spec-val">{encyclopedia.specs?.diameter_m} m</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Gross Liftoff Mass</span>
                        <span className="spec-val">
                          {encyclopedia.specs?.grossMass_kg > 1000
                            ? `${(encyclopedia.specs.grossMass_kg / 1000).toLocaleString()} metric tonnes`
                            : `${encyclopedia.specs?.grossMass_kg} kg`}
                        </span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Stage Architecture</span>
                        <span className="spec-val">{encyclopedia.specs?.stagesCount} Stages</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Airframe Material</span>
                        <span className="spec-val">{encyclopedia.specs?.airframeMaterial}</span>
                      </div>
                    </div>
                  </div>

                  {/* Propulsion Matrix */}
                  <div className="spec-section">
                    <h5 className="section-title"><Flame size={16} /> Propulsion &amp; Thrust Dynamics</h5>
                    <div className="spec-table">
                      <div className="spec-row">
                        <span className="spec-key">First Stage Engines</span>
                        <span className="spec-val highlight">{encyclopedia.propulsion?.stage1Engines}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Liftoff Thrust</span>
                        <span className="spec-val highlight">
                          {encyclopedia.propulsion?.liftoffThrust_kN?.toLocaleString()} kN ({encyclopedia.propulsion?.liftoffThrust_lbf})
                        </span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Upper Stage Propulsion</span>
                        <span className="spec-val">{encyclopedia.propulsion?.stage2Engines}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Propellant Formulation</span>
                        <span className="spec-val">{encyclopedia.propulsion?.propellant}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Engine Cycle</span>
                        <span className="spec-val">{encyclopedia.propulsion?.engineCycle}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Vacuum Specific Impulse (Isp)</span>
                        <span className="spec-val">{encyclopedia.propulsion?.isp_vacuum_s} seconds</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Chamber Pressure</span>
                        <span className="spec-val">{encyclopedia.propulsion?.chamberPressure_bar} bar</span>
                      </div>
                    </div>
                  </div>

                  {/* Payload Capacities */}
                  <div className="spec-section">
                    <h5 className="section-title"><Rocket size={16} /> Payload Capacity to Orbit</h5>
                    <div className="payload-grid">
                      <div className="payload-box">
                        <span className="p-orbit">Low Earth Orbit (LEO)</span>
                        <span className="p-mass">{encyclopedia.payload?.leo_kg}</span>
                      </div>
                      <div className="payload-box">
                        <span className="p-orbit">Geostationary (GTO)</span>
                        <span className="p-mass">{encyclopedia.payload?.gto_kg}</span>
                      </div>
                      <div className="payload-box">
                        <span className="p-orbit">Moon / Deep Space (TLI)</span>
                        <span className="p-mass">{encyclopedia.payload?.tli_kg}</span>
                      </div>
                    </div>
                  </div>

                  {/* Reusability & Recovery Details */}
                  <div className="spec-section">
                    <h5 className="section-title"><Shield size={16} /> Recovery &amp; Reusability Architecture</h5>
                    <div className="spec-table">
                      <div className="spec-row">
                        <span className="spec-key">Reusability Class</span>
                        <span className="spec-val">{encyclopedia.recovery?.reusability}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Landing Method</span>
                        <span className="spec-val">{encyclopedia.recovery?.landingMethod}</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-key">Fleet Milestone</span>
                        <span className="spec-val">{encyclopedia.recovery?.fleetLeaders || encyclopedia.recovery?.turnaroundRecord}</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: YOUTUBE & ENGINEERING DEEP DIVES */}
              {dossierTab === 'engineering' && (
                <div className="tab-pane-content custom-scrollbar">
                  <div className="intro-banner">
                    <Play size={18} className="banner-icon" />
                    <div>
                      <h6>Curated Engineering Analysis</h6>
                      <p>Technical breakdowns sourced from Everyday Astronaut, Scott Manley, and aerospace journals.</p>
                    </div>
                  </div>

                  {/* Deep Dive Articles */}
                  <div className="deep-dive-list">
                    {encyclopedia.engineeringDeepDives?.map((item, idx) => (
                      <div key={idx} className="deep-dive-card">
                        <div className="dive-header">
                          <span className="dive-number">0{idx + 1}</span>
                          <div>
                            <h5 className="dive-title">{item.title}</h5>
                            <span className="dive-source">Source: {item.source}</span>
                          </div>
                        </div>
                        <p className="dive-summary">{item.summary}</p>
                      </div>
                    ))}
                  </div>

                  {/* Watchlist Section */}
                  <div className="watchlist-section">
                    <h5 className="section-title"><Play size={16} /> Recommended Video Masterclasses</h5>
                    <div className="watchlist-cards">
                      {encyclopedia.watchlist?.map((vid, idx) => (
                        <div key={idx} className="watch-card">
                          <div className="watch-badge">
                            <span className="channel-name">{vid.channel}</span>
                            <span className="vid-duration">{vid.duration}</span>
                          </div>
                          <h6 className="vid-title">{vid.title}</h6>
                          <div className="vid-topics">
                            <strong>Key Takeaways:</strong> {vid.topics}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: FLIGHT HISTORY & MILESTONES */}
              {dossierTab === 'history' && (
                <div className="tab-pane-content custom-scrollbar">
                  <div className="milestone-timeline">
                    {encyclopedia.milestones?.map((m, idx) => (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-marker">
                          <span className="marker-dot" />
                          <span className="marker-year">{m.year}</span>
                        </div>
                        <div className="timeline-content glass">
                          <div className="timeline-date">{m.date}</div>
                          <p className="timeline-event">{m.event}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: TRIVIA & FUN FACTS */}
              {dossierTab === 'trivia' && (
                <div className="tab-pane-content custom-scrollbar">
                  <div className="trivia-grid">
                    {encyclopedia.funFacts?.map((fact, idx) => (
                      <div key={idx} className="trivia-card">
                        <div className="trivia-header">
                          <span className="trivia-icon">💡</span>
                          <h6>Engineering Trivia #{idx + 1}</h6>
                        </div>
                        <p className="trivia-text">{fact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* VIEW MODE: CAD PARAMETERS & TUNING */}
          {viewMode === 'cad' && (
            <div className="cad-editor-container animate-fade-in">
              <div className="panel-tab-bar">
                <button
                  className={`panel-tab ${cadTab === 'nose' ? 'active' : ''}`}
                  onClick={() => setCadTab('nose')}
                >
                  Nose Cone
                </button>
                <button
                  className={`panel-tab ${cadTab === 'body' ? 'active' : ''}`}
                  onClick={() => setCadTab('body')}
                >
                  Body Tube
                </button>
                <button
                  className={`panel-tab ${cadTab === 'fins' ? 'active' : ''}`}
                  onClick={() => setCadTab('fins')}
                >
                  Fin Set
                </button>
                <button
                  className={`panel-tab ${cadTab === 'motor' ? 'active' : ''}`}
                  onClick={() => setCadTab('motor')}
                >
                  Motor Engine
                </button>
              </div>

              <div className="tab-pane-content custom-scrollbar">
                {cadTab === 'nose' && (
                  <div className="editor-pane">
                    <h4>Nose Cone Profile</h4>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Radius</label>
                        <span className="slider-val">{rocket.noseCone.radius.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="1.0" max="10.0" step="0.1"
                        value={rocket.noseCone.radius}
                        onChange={(e) => updateNoseCone({ radius: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Length</label>
                        <span className="slider-val">{rocket.noseCone.length.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="5.0" max="40.0" step="0.5"
                        value={rocket.noseCone.length}
                        onChange={(e) => updateNoseCone({ length: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <label>Mathematical Shape Formula:</label>
                      <select
                        value={rocket.noseCone.shape}
                        onChange={(e) => updateNoseCone({ shape: e.target.value })}
                      >
                        <option value="Ogive">Tangent Ogive (Minimum Drag)</option>
                        <option value="Cone">Simple Conical Tip</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <label>Surface Finish &amp; Material:</label>
                      <select
                        value={rocket.noseCone.material}
                        onChange={(e) => updateNoseCone({ material: e.target.value })}
                      >
                        {Object.entries(WEB_MATERIALS).map(([key, mat]) => (
                          <option key={key} value={key}>{mat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {cadTab === 'body' && (
                  <div className="editor-pane">
                    <h4>Body Tube Fuselage</h4>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Outer Radius</label>
                        <span className="slider-val">{rocket.bodyTube.radius.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="1.0" max="10.0" step="0.1"
                        value={rocket.bodyTube.radius}
                        onChange={(e) => {
                          const r = parseFloat(e.target.value);
                          updateBodyTube({ radius: r });
                          updateNoseCone({ radius: r });
                        }}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Airframe Length</label>
                        <span className="slider-val">{rocket.bodyTube.length.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="10.0" max="160.0" step="1.0"
                        value={rocket.bodyTube.length}
                        onChange={(e) => updateBodyTube({ length: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Wall Thickness</label>
                        <span className="slider-val">{rocket.bodyTube.wallThickness.toFixed(2)} cm</span>
                      </div>
                      <input
                        type="range" min="0.05" max="0.5" step="0.01"
                        value={rocket.bodyTube.wallThickness}
                        onChange={(e) => updateBodyTube({ wallThickness: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <label>Structural Material:</label>
                      <select
                        value={rocket.bodyTube.material}
                        onChange={(e) => updateBodyTube({ material: e.target.value })}
                      >
                        {Object.entries(WEB_MATERIALS).map(([key, mat]) => (
                          <option key={key} value={key}>{mat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {cadTab === 'fins' && (
                  <div className="editor-pane">
                    <h4>Fin Set Geometry</h4>
                    <div className="control-group">
                      <label>Radial Fin Count:</label>
                      <select
                        value={rocket.finSet.count}
                        onChange={(e) => updateFinSet({ count: parseInt(e.target.value) })}
                      >
                        <option value="3">3 Fins (120° Radial)</option>
                        <option value="4">4 Fins (90° Cruciform)</option>
                        <option value="6">6 Fins (Hexagonal)</option>
                      </select>
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Root Chord (base)</label>
                        <span className="slider-val">{rocket.finSet.rootChord.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="2.0" max="25.0" step="0.5"
                        value={rocket.finSet.rootChord}
                        onChange={(e) => updateFinSet({ rootChord: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Tip Chord</label>
                        <span className="slider-val">{rocket.finSet.tipChord.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="1.0" max="20.0" step="0.5"
                        value={rocket.finSet.tipChord}
                        onChange={(e) => updateFinSet({ tipChord: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Span (semi-span)</label>
                        <span className="slider-val">{rocket.finSet.span.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="1.0" max="20.0" step="0.5"
                        value={rocket.finSet.span}
                        onChange={(e) => updateFinSet({ span: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <div className="slider-header">
                        <label>Sweep Length</label>
                        <span className="slider-val">{rocket.finSet.sweepLength.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range" min="0.0" max="20.0" step="0.5"
                        value={rocket.finSet.sweepLength}
                        onChange={(e) => updateFinSet({ sweepLength: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="control-group">
                      <label>Fin Material:</label>
                      <select
                        value={rocket.finSet.material}
                        onChange={(e) => updateFinSet({ material: e.target.value })}
                      >
                        {Object.entries(WEB_MATERIALS).map(([key, mat]) => (
                          <option key={key} value={key}>{mat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {cadTab === 'motor' && (
                  <div className="editor-pane">
                    <h4>Engine Propulsion Matrix</h4>
                    <div className="control-group">
                      <label>Select Motor Cartridge:</label>
                      <select
                        value={rocket.motor.code}
                        onChange={(e) => {
                          const entry = MOTOR_CATALOGUE[e.target.value];
                          if (entry) updateMotor({ ...entry });
                        }}
                      >
                        {Object.entries(MOTOR_CATALOGUE).map(([code, m]) => (
                          <option key={code} value={code}>{m.name} ({m.type}, {m.mass}g)</option>
                        ))}
                      </select>
                    </div>

                    <div className="motor-spec-box">
                      <div className="m-row"><span>Classification:</span> <strong>{rocket.motor.type}</strong></div>
                      <div className="m-row"><span>Average Thrust:</span> <strong>{rocket.motor.thrust} N</strong></div>
                      <div className="m-row"><span>Burn Duration:</span> <strong>{rocket.motor.burnTime} s</strong></div>
                      <div className="m-row"><span>Total Motor Mass:</span> <strong>{rocket.motor.mass} g</strong></div>
                      <div className="m-row"><span>Propellant Mass:</span> <strong>{rocket.motor.propellantMass} g</strong></div>
                      <div className="m-row"><span>Casing Mass:</span> <strong>{rocket.motor.casingMass} g</strong></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW MODE: FLEET COMPARISON */}
          {viewMode === 'compare' && (
            <div className="compare-container animate-fade-in custom-scrollbar">
              <div className="compare-selector-bar">
                <span className="compare-title">Compare Rocket With:</span>
                <select
                  value={compareId}
                  onChange={(e) => setCompareId(e.target.value)}
                  className="compare-select"
                >
                  {ROCKET_PRESETS.filter(p => p.id !== selectedRocketId).map(p => (
                    <option key={p.id} value={p.id}>{p.thumbnail} {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="compare-table glass">
                <div className="compare-grid-header">
                  <span className="col-prop">Metric</span>
                  <span className="col-rocket active-model">{encyclopedia.name}</span>
                  <span className="col-rocket opponent-model">{compareEncyclopedia.name}</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Operator</span>
                  <span className="col-rocket">{encyclopedia.operator}</span>
                  <span className="col-rocket">{compareEncyclopedia.operator}</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Country</span>
                  <span className="col-rocket">{encyclopedia.countryFlag} {encyclopedia.country}</span>
                  <span className="col-rocket">{compareEncyclopedia.countryFlag} {compareEncyclopedia.country}</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Height</span>
                  <span className="col-rocket highlight">{encyclopedia.specs?.height_m} m</span>
                  <span className="col-rocket highlight">{compareEncyclopedia.specs?.height_m} m</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Core Diameter</span>
                  <span className="col-rocket">{encyclopedia.specs?.diameter_m} m</span>
                  <span className="col-rocket">{compareEncyclopedia.specs?.diameter_m} m</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Gross Mass</span>
                  <span className="col-rocket">
                    {encyclopedia.specs?.grossMass_kg > 1000
                      ? `${(encyclopedia.specs.grossMass_kg / 1000).toLocaleString()} t`
                      : `${encyclopedia.specs?.grossMass_kg} kg`}
                  </span>
                  <span className="col-rocket">
                    {compareEncyclopedia.specs?.grossMass_kg > 1000
                      ? `${(compareEncyclopedia.specs.grossMass_kg / 1000).toLocaleString()} t`
                      : `${compareEncyclopedia.specs?.grossMass_kg} kg`}
                  </span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Liftoff Thrust</span>
                  <span className="col-rocket highlight">{encyclopedia.propulsion?.liftoffThrust_kN?.toLocaleString()} kN</span>
                  <span className="col-rocket highlight">{compareEncyclopedia.propulsion?.liftoffThrust_kN?.toLocaleString()} kN</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">LEO Payload</span>
                  <span className="col-rocket">{encyclopedia.payload?.leo_kg}</span>
                  <span className="col-rocket">{compareEncyclopedia.payload?.leo_kg}</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Reusability</span>
                  <span className="col-rocket">{encyclopedia.recovery?.reusability}</span>
                  <span className="col-rocket">{compareEncyclopedia.recovery?.reusability}</span>
                </div>

                <div className="compare-row">
                  <span className="col-prop">Cost Per Launch</span>
                  <span className="col-rocket">{encyclopedia.costPerLaunch}</span>
                  <span className="col-rocket">{compareEncyclopedia.costPerLaunch}</span>
                </div>
              </div>
            </div>
          )}

        </section>

      </div>
    </div>
  );
};

export default Designer;
