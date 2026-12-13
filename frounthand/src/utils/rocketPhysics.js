/**
 * rocketPhysics.js
 * ─────────────────────────────────────────────────────────────
 * SINGLE SOURCE OF TRUTH for AeroLaunch physics & materials.
 * Imported by: Builder.jsx · Designer.jsx · Simulator.jsx
 * ─────────────────────────────────────────────────────────────
 * Units (all internal):
 *   lengths / radii / chords / span → cm
 *   mass                            → grams (g)
 *   stability                       → calibers
 *   thrust                          → Newtons (N)
 *   burn time                       → seconds (s)
 *
 * MOTOR_MOUNT design contract:
 *   A MOTOR_MOUNT assembly item carries the cartridge fields
 *   directly: code, thrust, burnTime, mass, propellantMass,
 *   casingMass.  Changing the cartridge →
 *     updateComponent(id, { ...MOTOR_CATALOGUE['D12-5'] }, true)
 *   rocket.motor is synthesized FROM motorComps[0].
 *   _assemblyProperties guards on motorComps[0]?.thrust
 *   (a cartridge field) rather than bare object truthiness.
 *
 * Fuselage synthesis anti-drift contract:
 *   synthesizeRocket() in RocketContext.jsx is the single place
 *   that computes aftRadius / totalTubeLen / avgWallThickness.
 *   getPhysicalProperties() receives rocket.bodyTube and passes
 *   it to _assemblyProperties — no independent recomputation.
 *   The mass loop still walks segments for density × geometry,
 *   but structural dimensions come from the pre-synthesized value.
 */

// ── Material library ──────────────────────────────────────────
export const WEB_MATERIALS = {
  carbon_fiber:      { name: 'Carbon Fiber Weave', color: 0x1f1f22, metalness: 0.6, roughness: 0.5, density: 1.6  },
  polished_aluminum: { name: 'Polished Aluminum',  color: 0xd1d7dc, metalness: 0.9, roughness: 0.1, density: 2.7  },
  stainless_steel:   { name: 'Stainless Steel (Starship)', color: 0xe6edf5, metalness: 0.95, roughness: 0.12, density: 7.9 },
  heat_shield_black: { name: 'Ceramic Heat Shield', color: 0x18181d, metalness: 0.15, roughness: 0.85, density: 1.8 },
  nasa_foam_orange:  { name: 'NASA Tank Foam Orange', color: 0xd35400, metalness: 0.05, roughness: 0.75, density: 0.5 },
  metallic_gold:     { name: 'Gold MLI Foil (Avionics)', color: 0xffd700, metalness: 0.88, roughness: 0.22, density: 1.4 },
  titanium_grid:     { name: 'Titanium Grid Alloy', color: 0x8a929a, metalness: 0.82, roughness: 0.35, density: 4.5 },
  glossy_red:        { name: 'Glossy Red Paint',   color: 0xdc1e1e, metalness: 0.3, roughness: 0.2, density: 1.1  },
  glossy_blue:       { name: 'Glossy Blue Paint',  color: 0x1e50dc, metalness: 0.3, roughness: 0.2, density: 1.1  },
  glossy_white:      { name: 'Glossy White Paint', color: 0xf5f5f5, metalness: 0.2, roughness: 0.3, density: 1.1  },
  cardboard_kraft:   { name: 'Kraft Cardboard',    color: 0xc39b73, metalness: 0.0, roughness: 0.9, density: 0.7  },
  balsa_wood:        { name: 'Balsa Wood',          color: 0xe6d7c3, metalness: 0.0, roughness: 0.8, density: 0.15 },
};

export const MATERIAL_DENSITIES = Object.fromEntries(
  Object.entries(WEB_MATERIALS).map(([k, v]) => [k, v.density])
);

// ── Motor catalogue ────────────────────────────────────────────
// Source: NAR Certified Motor Listing, ThrustCurve.org, AeroTech
//         Motor Matrix, Cesaroni Pro-X data sheets.
// propellantMass + casingMass = mass (±1 g rounding).
// ──────────────────────────────────────────────────────────────
export const MOTOR_CATALOGUE = {
  // Estes Black Powder — A class
  'A8-3':     { code: 'A8-3',     name: 'Estes A8-3',           type: 'Black Powder',              thrust:   2.5, burnTime: 0.50, mass:  15, propellantMass:  3,  casingMass: 12 },
  // Estes Black Powder — B class
  'B6-4':     { code: 'B6-4',     name: 'Estes B6-4',           type: 'Black Powder',              thrust:   5.3, burnTime: 0.85, mass:  16, propellantMass:  5,  casingMass: 11 },
  // Estes Black Powder — C class
  'C6-5':     { code: 'C6-5',     name: 'Estes C6-5',           type: 'Black Powder',              thrust:   6.0, burnTime: 1.60, mass:  24, propellantMass: 12,  casingMass: 12 },
  'C11-3':    { code: 'C11-3',    name: 'Estes C11-3',          type: 'Black Powder',              thrust:  11.8, burnTime: 0.80, mass:  24, propellantMass: 12,  casingMass: 12 },
  // Estes Black Powder — D class
  'D12-5':    { code: 'D12-5',    name: 'Estes D12-5',          type: 'Black Powder',              thrust:  12.2, burnTime: 1.70, mass:  40, propellantMass: 20,  casingMass: 20 },
  // Estes Black Powder — E class
  'E12-6':    { code: 'E12-6',    name: 'Estes E12-6',          type: 'Black Powder',              thrust:  19.4, burnTime: 2.00, mass:  57, propellantMass: 29,  casingMass: 28 },
  // AeroTech APCP — E class
  'E30-4T':   { code: 'E30-4T',   name: 'AeroTech E30-4T',      type: 'White Lightning (APCP)',    thrust:  30.0, burnTime: 0.90, mass:  54, propellantMass: 25,  casingMass: 29 },
  // AeroTech APCP — F class
  'F39-6T':   { code: 'F39-6T',   name: 'AeroTech F39-6T',      type: 'White Lightning (APCP)',    thrust:  39.0, burnTime: 1.20, mass:  96, propellantMass: 46,  casingMass: 50 },
  'F50-4T':   { code: 'F50-4T',   name: 'AeroTech F50-4T',      type: 'Blue Thunder (APCP)',       thrust:  50.0, burnTime: 1.60, mass:  96, propellantMass: 38,  casingMass: 58 },
  'F52-5T':   { code: 'F52-5T',   name: 'AeroTech F52-5T',      type: 'Propellant X (APCP)',       thrust:  52.0, burnTime: 1.50, mass:  96, propellantMass: 42,  casingMass: 54 },
  // AeroTech APCP — G class
  'G64-4W':   { code: 'G64-4W',   name: 'AeroTech G64-4W',      type: 'White Lightning (APCP)',    thrust:  64.0, burnTime: 1.70, mass: 127, propellantMass: 62,  casingMass: 65 },
  'G73C':     { code: 'G73C',     name: 'AeroTech G73C',         type: 'Classic (APCP)',            thrust:  69.3, burnTime: 1.85, mass: 127, propellantMass: 62,  casingMass: 65 },
  'G75-4J':   { code: 'G75-4J',   name: 'AeroTech G75-4J',      type: 'Mojave Green (APCP)',       thrust:  75.0, burnTime: 1.60, mass: 127, propellantMass: 58,  casingMass: 69 },
  'G80-4T':   { code: 'G80-4T',   name: 'AeroTech G80-4T',      type: 'Black Max (APCP)',          thrust:  80.0, burnTime: 1.40, mass: 127, propellantMass: 60,  casingMass: 67 },
  // AeroTech APCP — H class (HPR Level 1)
  'H128-14A': { code: 'H128-14A', name: 'AeroTech H128-14A',    type: 'White Lightning (APCP)',    thrust: 128.0, burnTime: 1.60, mass: 188, propellantMass: 95,  casingMass: 93 },
  'H180-14W': { code: 'H180-14W', name: 'AeroTech H180-14W',    type: 'White Lightning (APCP)',    thrust: 180.0, burnTime: 1.27, mass: 188, propellantMass: 123, casingMass: 65 },
  'H220-14T': { code: 'H220-14T', name: 'AeroTech H220-14T',    type: 'Blue Thunder (APCP)',       thrust: 220.0, burnTime: 1.10, mass: 188, propellantMass: 110, casingMass: 78 },
  'H238-14T': { code: 'H238-14T', name: 'AeroTech H238-14T',    type: 'Propellant X (APCP)',       thrust: 238.0, burnTime: 1.00, mass: 188, propellantMass: 115, casingMass: 73 },
  // Cesaroni Pro-29 — F/G class
  'CTI-F36':  { code: 'CTI-F36',  name: 'Cesaroni F36-7',       type: 'Classic (CTI Pro-29)',      thrust:  36.0, burnTime: 1.80, mass:  88, propellantMass: 38,  casingMass: 50 },
  'CTI-G57':  { code: 'CTI-G57',  name: 'Cesaroni G57-10',      type: 'Skidmark (CTI Pro-29)',     thrust:  57.0, burnTime: 2.10, mass: 113, propellantMass: 55,  casingMass: 58 },
  'CTI-G79':  { code: 'CTI-G79',  name: 'Cesaroni G79-7',       type: 'White Thunder (CTI)',       thrust:  79.0, burnTime: 1.65, mass: 113, propellantMass: 58,  casingMass: 55 },
  // Cesaroni Pro-38 — H/I class (HPR)
  'CTI-H120': { code: 'CTI-H120', name: 'Cesaroni H120-14',     type: 'Classic (CTI Pro-38)',      thrust: 120.0, burnTime: 2.40, mass: 230, propellantMass: 115, casingMass: 115 },
  'CTI-H170': { code: 'CTI-H170', name: 'Cesaroni H170-14',     type: 'White Thunder (CTI)',       thrust: 170.0, burnTime: 1.70, mass: 230, propellantMass: 130, casingMass: 100 },
  'CTI-I170': { code: 'CTI-I170', name: 'Cesaroni I170-14',     type: 'Skidmark (CTI Pro-38)',     thrust: 169.2, burnTime: 2.30, mass: 382, propellantMass: 188, casingMass: 194 },
  'CTI-I285': { code: 'CTI-I285', name: 'Cesaroni I285-10',     type: 'White Thunder (CTI)',       thrust: 285.0, burnTime: 1.30, mass: 382, propellantMass: 200, casingMass: 182 },
};

// ── Stability label helper ─────────────────────────────────────
export function stabilityLabel(calibers) {
  if (calibers < 0.5)  return 'critical';
  if (calibers <= 2.5) return 'stable';
  return 'marginal';
}

// ─────────────────────────────────────────────────────────────
// getPhysicalProperties(rocket, assembly?)
//
// When `assembly` is provided:
//   → multi-segment path.
//   → rocket.bodyTube is passed through to _assemblyProperties
//     so aftRadius / totalTubeLen / wallThickness are NOT
//     recomputed — they come from synthesizeRocket() directly.
// Otherwise → canonical single-spec path (Designer / Simulator).
// ─────────────────────────────────────────────────────────────
export function getPhysicalProperties(rocket, assembly = null) {
  if (assembly && Array.isArray(assembly) && assembly.length > 0) {
    // Pass the pre-synthesized bodyTube — prevents independent recomputation
    return _assemblyProperties(assembly, rocket?.motor, rocket?.bodyTube);
  }
  return _canonicalProperties(rocket);
}

// ── Canonical single-spec path (Designer / Simulator backwards compat) ──
function _canonicalProperties(rocket) {
  const nose  = rocket?.noseCone ?? { radius: 2.5, length: 12.0, shape: 'Ogive', material: 'polished_aluminum' };
  const tube  = rocket?.bodyTube ?? { radius: 2.5, length: 40.0, wallThickness: 0.15, material: 'cardboard_kraft' };
  const fins  = rocket?.finSet   ?? { count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0, thickness: 0.2, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' };
  const motor = rocket?.motor    ?? MOTOR_CATALOGUE['C6-5'];

  const ρ_nose = MATERIAL_DENSITIES[nose.material]  ?? 2.7;
  const ρ_tube = MATERIAL_DENSITIES[tube.material]  ?? 0.7;
  const ρ_fins = MATERIAL_DENSITIES[fins.material]  ?? 0.15;

  const noseMass  = 0.15 * Math.PI * (nose.radius ** 2) * nose.length * ρ_nose;
  const tubeMass  = 2 * Math.PI * tube.radius * tube.wallThickness * tube.length * ρ_tube;
  const finsArea  = 0.5 * (fins.rootChord + fins.tipChord) * fins.span;
  const finsMass  = finsArea * fins.thickness * fins.count * ρ_fins;
  const motorMass = motor.mass ?? 24.0;
  const totalMass = noseMass + tubeMass + finsMass + motorMass;

  const noseCG  = 0.66 * nose.length;
  const tubeCG  = nose.length + 0.5 * tube.length;
  const finsCG  = nose.length + fins.zOffset + 0.4 * fins.rootChord;
  const motorCG = nose.length + tube.length - 3.0;

  const cg = (noseCG * noseMass + tubeCG * tubeMass + finsCG * finsMass + motorCG * motorMass)
    / (totalMass || 1);

  const cr = fins.rootChord, ct = fins.tipChord, sw = fins.sweepLength;
  const cp = nose.length + fins.zOffset
    + (sw / 3) * ((cr + 2 * ct) / (cr + ct || 1))
    + (cr ** 2 + cr * ct + ct ** 2) / (6 * (cr + ct || 1));

  const refRadius = tube.radius || 2.5;
  const stability = (cp - cg) / (2 * refRadius);

  return {
    length: nose.length + tube.length,
    mass: totalMass,
    cg, cp, stability,
    refRadius,
    noseMass, tubeMass, finsMass, motorMass,
  };
}

// ── Multi-segment assembly path ───────────────────────────────
// synthesizedBodyTube — pre-computed by synthesizeRocket() in RocketContext.
// Using it here means aftRadius / totalTubeLen / wallThickness have ONE
// authoritative source; this function cannot silently diverge from the
// fuselage summary the rest of the app already agreed on.
function _assemblyProperties(assembly, fallbackMotor, synthesizedBodyTube = null) {
  let currentY  = 0;
  let totalMass = 0;
  let momentSum = 0;

  const noseComps     = assembly.filter(c => c.category === 'NOSE_CONE');
  const fuseSegs      = assembly.filter(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
  const finSets       = assembly.filter(c => c.category === 'FIN_SET');
  const motorComps    = assembly.filter(c => c.category === 'MOTOR_MOUNT');
  const internalComps = assembly.filter(c =>
    !['NOSE_CONE','BODY_TUBE','PAYLOAD','FIN_SET','MOTOR_MOUNT'].includes(c.category)
  );

  // 1. Nose Cone ─────────────────────────────────────
  const nose    = noseComps[0] ?? { radius: 2.5, length: 12.0, material: 'polished_aluminum' };
  const noseLen = nose.length  || 12.0;
  const noseR   = nose.radius  || 2.5;
  const noseMass = 0.15 * Math.PI * (noseR ** 2) * noseLen * (MATERIAL_DENSITIES[nose.material] ?? 2.7);

  totalMass += noseMass;
  momentSum += noseMass * (0.66 * noseLen);
  currentY  += noseLen;

  // 2. Fuselage — MASS ONLY
  // Structural dimensions (aftRadius, totalTubeLen, wallThickness) come from
  // synthesizedBodyTube (already computed by synthesizeRocket). If not provided
  // (e.g. standalone calls without context), fall back to walking the segments.
  let aftRadius      = synthesizedBodyTube?.radius        ?? noseR;
  let totalTubeLen   = synthesizedBodyTube?.length        ?? 0;
  let avgWallThick   = synthesizedBodyTube?.wallThickness ?? 0.15;

  if (!synthesizedBodyTube) {
    // Standalone fallback: compute structural dims from segments
    let wallAreaSum = 0, wallThickWtSum = 0;
    for (const seg of fuseSegs) {
      const len = seg.length ?? 30.0, r = seg.radius ?? noseR, t = seg.wallThickness ?? 0.15;
      totalTubeLen += len;
      aftRadius     = r;
      const area    = 2 * Math.PI * r * len;
      wallAreaSum    += area;
      wallThickWtSum += t * area;
    }
    if (fuseSegs.length === 0) { totalTubeLen = 40.0; aftRadius = noseR; }
    avgWallThick = wallThickWtSum / (wallAreaSum || 1);
  }

  // Always walk fuseSegs for mass (independent of where dims came from)
  for (const seg of fuseSegs) {
    const len = seg.length        ?? 30.0;
    const r   = seg.radius        ?? noseR;
    const t   = seg.wallThickness ?? 0.15;
    const ρ   = MATERIAL_DENSITIES[seg.material] ?? 0.7;
    const m   = 2 * Math.PI * r * t * len * ρ + (seg.extraMass || 0);
    totalMass += m;
    momentSum += m * (currentY + len * 0.5);
    currentY  += len;
  }
  if (fuseSegs.length === 0) {
    const m = 2 * Math.PI * noseR * 0.15 * 40.0 * 0.7;
    totalMass += m;
    momentSum += m * (currentY + 20.0);
    currentY  += 40.0;
  }

  // 3. Fin Sets ──────────────────────────────────────
  const primaryFins = finSets[0] ?? {
    count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0,
    thickness: 0.2, sweepLength: 3.0,
    zOffset: Math.max(0, totalTubeLen - 8.0),
    material: 'balsa_wood',
  };

  for (const fins of finSets) {
    const ρ_f  = MATERIAL_DENSITIES[fins.material] ?? 0.15;
    const area = 0.5 * (fins.rootChord + fins.tipChord) * fins.span;
    const m    = area * fins.thickness * fins.count * ρ_f;
    const zo   = fins.zOffset ?? (totalTubeLen - fins.rootChord);
    totalMass += m;
    momentSum += m * (noseLen + zo + 0.4 * fins.rootChord);
  }

  // 4. Motor ─────────────────────────────────────────
  // Guard on cartridge field (thrust), not bare object truthiness.
  const motorItem = motorComps[0];
  const motor = (motorItem?.thrust != null)
    ? motorItem
    : (fallbackMotor?.thrust != null)
      ? fallbackMotor
      : MOTOR_CATALOGUE['C6-5'];

  const motorMass = motor.mass || 24.0;
  totalMass += motorMass;
  momentSum += motorMass * (currentY - 3.0);

  // 5. Internal components ────────────────────────────
  for (const item of internalComps) {
    const m  = item.mass ?? (item.category === 'RECOVERY' ? 12.0 : 4.0);
    const zo = item.zOffset ?? totalTubeLen * 0.3;
    totalMass += m;
    momentSum += m * (noseLen + zo);
  }

  const cg = totalMass > 0 ? momentSum / totalMass : currentY * 0.5;

  // Barrowman CP
  const cr = primaryFins.rootChord, ct = primaryFins.tipChord, sw = primaryFins.sweepLength;
  const finZ = primaryFins.zOffset ?? (totalTubeLen - primaryFins.rootChord);
  const cp = noseLen + finZ
    + (sw / 3) * ((cr + 2 * ct) / (cr + ct || 1))
    + (cr ** 2 + cr * ct + ct ** 2) / (6 * (cr + ct || 1));

  // Stability: strictly referenced to pre-synthesized aft radius
  const stability = (cp - cg) / (2 * aftRadius);

  return {
    length:        currentY,
    mass:          totalMass,
    cg, cp, stability,
    refRadius:     aftRadius,       // from synthesizedBodyTube (authoritative)
    wallThickness: avgWallThick,    // from synthesizedBodyTube (authoritative)
    tubeLength:    totalTubeLen,
    noseMass,
    motorMass,
  };
}
