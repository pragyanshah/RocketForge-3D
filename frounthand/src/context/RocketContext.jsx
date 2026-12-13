/**
 * RocketContext.jsx
 * ─────────────────────────────────────────────────────────────
 * Single global state provider for AeroLaunch.
 *
 * State model
 * ───────────
 *  assembly  → ordered array of discrete component objects
 *  rocket    → canonical spec synthesized live from assembly
 *              (shape expected by Designer.jsx & Simulator.jsx)
 *  stats     → getPhysicalProperties() result, memoized
 *
 * Synthesis rules (locked per implementation plan)
 * ─────────────────────────────────────────────────
 *  bodyTube.radius        = aft-most BODY_TUBE / PAYLOAD radius
 *  bodyTube.length        = sum of all fuselage segment lengths
 *  bodyTube.wallThickness = area-weighted average across segments
 *  bodyTube.material      = material of aft-most fuselage segment
 *
 *  synthesizeRocket() is the SINGLE authoritative computation of
 *  these values.  getPhysicalProperties() receives rocket.bodyTube
 *  and passes it to _assemblyProperties — no independent
 *  recomputation, zero drift possible.
 *
 * Motor cartridge data model
 * ──────────────────────────
 *  MOTOR_MOUNT items carry cartridge fields directly.
 *  Changing cartridge → updateComponent(id, { ...MOTOR_CATALOGUE['D12-5'] }, true)
 *  rocket.motor is synthesized FROM the MOTOR_MOUNT item.
 *
 * Undo / Redo
 * ───────────
 *  Snapshots committed ONLY on terminal events.
 *  Continuous onChange → no history push.
 *  commitHistory() must be called by Builder on drag-end / pointer-up.
 *  Discrete actions (delete, dropdown, reorder) commit immediately.
 *
 * addComponent — BODY_TUBE / PAYLOAD design contract
 * ───────────────────────────────────────────────────
 *  Builder.jsx MUST always compute and pass an explicit targetIndex
 *  when dropping BODY_TUBE or PAYLOAD components from the 3D snap
 *  zone. The fallback insertion logic below is a safety net only.
 *  Without an explicit index, stack ordering and aft-radius
 *  synthesis may produce unexpected results for complex rockets.
 */

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getPhysicalProperties, MOTOR_CATALOGUE } from '../utils/rocketPhysics';

const RocketContext = createContext(null);

// ── Default starting assembly ("Astra-1") ─────────────────────
export const DEFAULT_ASSEMBLY = [
  {
    id: 'comp-nose-1',
    category: 'NOSE_CONE',
    type: 'Ogive',
    name: 'Tangent Ogive Cone',
    radius: 2.5,
    length: 12.0,
    shape: 'Ogive',
    material: 'polished_aluminum',
  },
  {
    id: 'comp-rec-1',
    category: 'RECOVERY',
    type: 'Parachute',
    name: 'High-Viz Parachute',
    diameter: 30.0,
    mass: 12.0,
    color: '#ff00d4',
    zOffset: 8.0,
  },
  {
    id: 'comp-tube-1',
    category: 'BODY_TUBE',
    type: 'Standard Tube',
    name: 'Main Airframe Tube',
    radius: 2.5,
    length: 40.0,
    wallThickness: 0.15,
    material: 'cardboard_kraft',
  },
  {
    id: 'comp-fins-1',
    category: 'FIN_SET',
    type: 'Trapezoidal (4-fin)',
    name: 'Trapezoidal 4-Fin Set',
    count: 4,
    rootChord: 8.0,
    tipChord: 4.0,
    span: 5.0,
    thickness: 0.2,
    sweepLength: 3.0,
    zOffset: 32.0,
    material: 'balsa_wood',
  },
  {
    // MOTOR_MOUNT: carries cartridge data directly (see design contract above)
    id: 'comp-motor-1',
    category: 'MOTOR_MOUNT',
    type: 'Motor Tube',
    name: 'Estes C6-5 Motor Mount',
    ...MOTOR_CATALOGUE['C6-5'],
  },
];

// ── synthesizeRocket ──────────────────────────────────────────
// SINGLE authoritative source for aftRadius / totalTubeLen /
// avgWallThickness.  getPhysicalProperties receives these via
// rocket.bodyTube — it does NOT recompute them independently.
function synthesizeRocket(assembly, rocketName) {
  let noseCone = { radius: 2.5, length: 12.0, shape: 'Ogive', material: 'polished_aluminum' };
  let finSet   = { count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0, thickness: 0.2, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' };
  let motor    = { ...MOTOR_CATALOGUE['C6-5'] };
  const fuseParts = [];

  for (const c of assembly) {
    switch (c.category) {
      case 'NOSE_CONE':
        noseCone = { radius: c.radius ?? 2.5, length: c.length ?? 12.0, shape: c.shape ?? 'Ogive', material: c.material ?? 'polished_aluminum', color: c.color };
        break;
      case 'BODY_TUBE':
      case 'PAYLOAD':
        fuseParts.push(c);
        break;
      case 'FIN_SET':
        finSet = {
          count: c.count ?? 4, rootChord: c.rootChord ?? 8.0, tipChord: c.tipChord ?? 4.0,
          span: c.span ?? 5.0, thickness: c.thickness ?? 0.2, sweepLength: c.sweepLength ?? 3.0,
          zOffset: c.zOffset ?? 32.0, material: c.material ?? 'balsa_wood',
          color: c.color,
        };
        break;
      case 'MOTOR_MOUNT': {
        const cat = MOTOR_CATALOGUE[c.code] ?? MOTOR_CATALOGUE['C6-5'];
        motor = {
          code: c.code ?? cat.code, name: c.name ?? cat.name, type: c.type ?? cat.type,
          thrust: c.thrust ?? cat.thrust, burnTime: c.burnTime ?? cat.burnTime,
          mass: c.mass ?? cat.mass, propellantMass: c.propellantMass ?? cat.propellantMass,
          casingMass: c.casingMass ?? cat.casingMass,
          color: c.color,
        };
        break;
      }
      default: break;
    }
  }

  // ── Fuselage synthesis — single authoritative pass ──────────
  let totalLen = 0, aftRadius = noseCone.radius, aftMaterial = 'cardboard_kraft';
  let wallAreaSum = 0, wallThickWtSum = 0;

  for (const seg of fuseParts) {
    const len = seg.length ?? 30.0;
    const r   = seg.radius ?? noseCone.radius;
    const t   = seg.wallThickness ?? 0.15;
    totalLen   += len;
    aftRadius   = r;                          // strictly updated to aft-most segment
    aftMaterial = seg.material ?? aftMaterial;
    const area  = 2 * Math.PI * r * len;
    wallAreaSum    += area;
    wallThickWtSum += t * area;
  }

  if (fuseParts.length === 0) {
    totalLen = 40.0; aftRadius = noseCone.radius;
    wallAreaSum = 1; wallThickWtSum = 0.15;
  }

  const bodyTube = {
    radius:        aftRadius,
    length:        totalLen,
    wallThickness: wallThickWtSum / (wallAreaSum || 1),   // area-weighted average
    material:      aftMaterial,
    color:         fuseParts[fuseParts.length - 1]?.color,
  };

  return { name: rocketName, noseCone, bodyTube, finSet, motor, assembly };
}

// ── Provider ──────────────────────────────────────────────────
export const RocketProvider = ({ children }) => {
  const [rocketName, setRocketName] = useState('Astra-1');
  const [assembly,   setAssembly  ] = useState(DEFAULT_ASSEMBLY);
  const [history,    setHistory   ] = useState({ past: [], future: [] });

  const rocket = useMemo(() => synthesizeRocket(assembly, rocketName), [assembly, rocketName]);

  // rocket.bodyTube is passed through so _assemblyProperties uses the
  // pre-synthesised fuselage dimensions — no independent recomputation.
  const stats = useMemo(
    () => getPhysicalProperties(rocket, assembly),
    [rocket, assembly]
  );

  // ── History helpers ─────────────────────────────────────────
  const commitHistory = useCallback(() => {
    setHistory(prev => ({
      past:   [...prev.past.slice(-30), JSON.parse(JSON.stringify(assembly))],
      future: [],
    }));
  }, [assembly]);

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      const snapshot = prev.past[prev.past.length - 1];
      setAssembly(snapshot);
      return { past: prev.past.slice(0, -1), future: [JSON.parse(JSON.stringify(assembly)), ...prev.future] };
    });
  }, [assembly]);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      setAssembly(prev.future[0]);
      return { past: [...prev.past, JSON.parse(JSON.stringify(assembly))], future: prev.future.slice(1) };
    });
  }, [assembly]);

  const _commitAndSet = useCallback((updaterFn) => {
    setHistory(prev => ({
      past:   [...prev.past.slice(-30), JSON.parse(JSON.stringify(assembly))],
      future: [],
    }));
    setAssembly(updaterFn);
  }, [assembly]);

  // ── Assembly mutations ──────────────────────────────────────

  /**
   * addComponent
   *
   * ⚠ Design contract for BODY_TUBE / PAYLOAD:
   *   Builder.jsx MUST always compute and pass an explicit targetIndex
   *   from the 3D snap zone detector so that aft-most tube ordering is
   *   deterministic.  The category-aware fallback below is a safety net
   *   for unexpected call sites — it inserts before the first FIN_SET or
   *   MOTOR_MOUNT to avoid corrupting the aft-tube designation.
   */
  const addComponent = useCallback((component, targetIndex = -1) => {
    _commitAndSet(prev => {
      const copy = [...prev];

      // Explicit position always wins — Builder should provide this for tubes
      if (targetIndex >= 0 && targetIndex <= copy.length) {
        copy.splice(targetIndex, 0, component);
        return copy;
      }

      // Safety-net fallback: category-aware insertion
      switch (component.category) {
        case 'NOSE_CONE': {
          const idx = copy.findIndex(c => c.category === 'NOSE_CONE');
          if (idx >= 0) copy[idx] = component; else copy.unshift(component);
          break;
        }
        case 'MOTOR_MOUNT': {
          const idx = copy.findIndex(c => c.category === 'MOTOR_MOUNT');
          if (idx >= 0) copy[idx] = component; else copy.push(component);
          break;
        }
        case 'FIN_SET': {
          const mIdx = copy.findIndex(c => c.category === 'MOTOR_MOUNT');
          if (mIdx >= 0) copy.splice(mIdx, 0, component); else copy.push(component);
          break;
        }
        case 'BODY_TUBE':
        case 'PAYLOAD': {
          // Insert before the first FIN_SET or MOTOR_MOUNT so the newly
          // added tube does not become aft-most by accident.
          // Builder.jsx should pass targetIndex instead of reaching here.
          const anchorIdx = copy.findIndex(
            c => c.category === 'FIN_SET' || c.category === 'MOTOR_MOUNT'
          );
          if (anchorIdx >= 0) copy.splice(anchorIdx, 0, component);
          else copy.push(component);
          break;
        }
        default:
          copy.push(component);
      }

      return copy;
    });
  }, [_commitAndSet]);

  const removeComponent = useCallback((componentId) => {
    _commitAndSet(prev => prev.filter(c => c.id !== componentId));
  }, [_commitAndSet]);

  /**
   * updateComponent
   *   • Slider onChange  → updateComponent(id, params)           [no history]
   *   • Slider onPointerUp → commitHistory()                     [push once]
   *   • Dropdown / select → updateComponent(id, params, true)   [push immediately]
   */
  const updateComponent = useCallback((componentId, newParams, commitNow = false) => {
    if (commitNow) {
      setHistory(prev => ({
        past:   [...prev.past.slice(-30), JSON.parse(JSON.stringify(assembly))],
        future: [],
      }));
    }
    setAssembly(prev => prev.map(c => c.id === componentId ? { ...c, ...newParams } : c));
  }, [assembly]);

  const reorderComponent = useCallback((fromIdx, toIdx) => {
    if (fromIdx === toIdx) return;
    _commitAndSet(prev => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  }, [_commitAndSet]);

  const resetAssembly = useCallback((presetArray) => {
    _commitAndSet(() => presetArray ?? DEFAULT_ASSEMBLY);
  }, [_commitAndSet]);

  // ── Backwards-compatible helpers for Designer.jsx ───────────
  const updateNoseCone = useCallback((params) => {
    setAssembly(prev => { const i = prev.findIndex(c => c.category === 'NOSE_CONE'); if (i < 0) return prev; const copy = [...prev]; copy[i] = { ...copy[i], ...params }; return copy; });
  }, []);
  const updateBodyTube = useCallback((params) => {
    setAssembly(prev => { const i = prev.findIndex(c => c.category === 'BODY_TUBE'); if (i < 0) return prev; const copy = [...prev]; copy[i] = { ...copy[i], ...params }; return copy; });
  }, []);
  const updateFinSet = useCallback((params) => {
    setAssembly(prev => { const i = prev.findIndex(c => c.category === 'FIN_SET'); if (i < 0) return prev; const copy = [...prev]; copy[i] = { ...copy[i], ...params }; return copy; });
  }, []);
  const updateMotor = useCallback((params) => {
    setAssembly(prev => { const i = prev.findIndex(c => c.category === 'MOTOR_MOUNT'); if (i < 0) return prev; const copy = [...prev]; copy[i] = { ...copy[i], ...params }; return copy; });
  }, []);
  const updateRocketName = useCallback((name) => setRocketName(name), []);

  return (
    <RocketContext.Provider value={{
      rocket, assembly, stats, rocketName,
      undo, redo, canUndo: history.past.length > 0, canRedo: history.future.length > 0,
      commitHistory,
      addComponent, removeComponent, updateComponent, reorderComponent, resetAssembly,
      updateNoseCone, updateBodyTube, updateFinSet, updateMotor, updateRocketName,
    }}>
      {children}
    </RocketContext.Provider>
  );
};

export const useRocket = () => {
  const ctx = useContext(RocketContext);
  if (!ctx) throw new Error('useRocket must be used within a RocketProvider');
  return ctx;
};
