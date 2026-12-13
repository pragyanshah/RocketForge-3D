/**
 * builderComponents.js
 * ─────────────────────────────────────────────────────────────
 * Component palette catalogue for the Rocket Builder.
 *
 * Data sourced from:
 *  - Estes Rockets catalogue (BT-series body tubes, NC-series nose cones)
 *  - AeroTech / RCS motor database (F, G, H class)
 *  - Cesaroni Technology Pro38 motor database (F, G, H, I class)
 *  - NAR Certified Motor Listing / ThrustCurve.org
 *  - OpenRocket component library
 *  - MadCow Rocketry, FruityChutes recovery specs
 *
 * Each item carries a `.create()` method that returns a fresh object
 * with a unique id so the template is never mutated.
 */

import { MOTOR_CATALOGUE } from './rocketPhysics';

// ── ID generator ──────────────────────────────────────────────
let _seq = 0;
const genId = (prefix = 'comp') =>
  `${prefix}-${Date.now().toString(36)}-${(++_seq).toString(36)}`;

// ── Factory ───────────────────────────────────────────────────
export function createComponent(template, overrides = {}) {
  const { create: _create, ...rest } = template; // strip create from spread
  return { ...rest, ...overrides, id: genId(template.category?.toLowerCase() ?? 'comp') };
}

const _withCreate = (template) => ({
  ...template,
  create: (overrides = {}) => createComponent(template, overrides),
});

// ══════════════════════════════════════════════════════════════
//  MOTOR_CATALOGUE — expanded with real-world AeroTech & Cesaroni data
// ══════════════════════════════════════════════════════════════
export const EXTENDED_MOTOR_CATALOGUE = {
  // ── Estes Black Powder (A–C class) ─────────────────────────
  'A8-3':  { code: 'A8-3',  name: 'Estes A8-3',  type: 'Black Powder', thrust: 2.5,  burnTime: 0.5,  mass: 15, propellantMass: 3,  casingMass: 12 },
  'B6-4':  { code: 'B6-4',  name: 'Estes B6-4',  type: 'Black Powder', thrust: 5.3,  burnTime: 0.85, mass: 16, propellantMass: 5,  casingMass: 11 },
  'C6-5':  { code: 'C6-5',  name: 'Estes C6-5',  type: 'Black Powder', thrust: 6.0,  burnTime: 1.6,  mass: 24, propellantMass: 12, casingMass: 12 },
  'C11-3': { code: 'C11-3', name: 'Estes C11-3', type: 'Black Powder', thrust: 11.8, burnTime: 0.8,  mass: 24, propellantMass: 12, casingMass: 12 },
  'D12-5': { code: 'D12-5', name: 'Estes D12-5', type: 'Black Powder', thrust: 12.2, burnTime: 1.7,  mass: 40, propellantMass: 20, casingMass: 20 },
  'E12-6': { code: 'E12-6', name: 'Estes E12-6', type: 'Black Powder', thrust: 19.4, burnTime: 2.0,  mass: 57, propellantMass: 29, casingMass: 28 },

  // ── AeroTech E–F class ──────────────────────────────────────
  'E30-4T':  { code: 'E30-4T',  name: 'AeroTech E30-4T',  type: 'White Lightning', thrust: 30.0, burnTime: 0.9,  mass: 54,  propellantMass: 25, casingMass: 29 },
  'F39-6T':  { code: 'F39-6T',  name: 'AeroTech F39-6T',  type: 'White Lightning', thrust: 39.0, burnTime: 1.2,  mass: 96,  propellantMass: 46, casingMass: 50 },
  'F50-4T':  { code: 'F50-4T',  name: 'AeroTech F50-4T',  type: 'Blue Thunder',    thrust: 50.0, burnTime: 1.6,  mass: 96,  propellantMass: 38, casingMass: 58 },
  'F52-5T':  { code: 'F52-5T',  name: 'AeroTech F52-5T',  type: 'Propellant X',    thrust: 52.0, burnTime: 1.5,  mass: 96,  propellantMass: 42, casingMass: 54 },

  // ── AeroTech G class ────────────────────────────────────────
  'G64-4W':  { code: 'G64-4W',  name: 'AeroTech G64-4W',  type: 'White Lightning', thrust: 64.0, burnTime: 1.7,  mass: 127, propellantMass: 62, casingMass: 65 },
  'G73C':    { code: 'G73C',    name: 'AeroTech G73C',     type: 'Classic',         thrust: 69.3, burnTime: 1.85, mass: 127, propellantMass: 62, casingMass: 65 },
  'G75-4J':  { code: 'G75-4J',  name: 'AeroTech G75-4J',  type: 'Mojave Green',    thrust: 75.0, burnTime: 1.6,  mass: 127, propellantMass: 58, casingMass: 69 },
  'G80-4T':  { code: 'G80-4T',  name: 'AeroTech G80-4T',  type: 'Black Max',       thrust: 80.0, burnTime: 1.4,  mass: 127, propellantMass: 60, casingMass: 67 },

  // ── AeroTech H class ────────────────────────────────────────
  'H128-14A': { code: 'H128-14A', name: 'AeroTech H128-14A', type: 'White Lightning', thrust: 128.0, burnTime: 1.6,  mass: 188, propellantMass: 95,  casingMass: 93 },
  'H180-14W': { code: 'H180-14W', name: 'AeroTech H180-14W', type: 'White Lightning', thrust: 180.0, burnTime: 1.27, mass: 188, propellantMass: 123, casingMass: 65 },
  'H220-14T': { code: 'H220-14T', name: 'AeroTech H220-14T', type: 'Blue Thunder',    thrust: 220.0, burnTime: 1.1,  mass: 188, propellantMass: 110, casingMass: 78 },
  'H238-14T': { code: 'H238-14T', name: 'AeroTech H238-14T', type: 'Propellant X',    thrust: 238.0, burnTime: 1.0,  mass: 188, propellantMass: 115, casingMass: 73 },

  // ── Cesaroni Pro-29 (F–G class) ─────────────────────────────
  'CTI-F36':  { code: 'CTI-F36',  name: 'Cesaroni F36-7',  type: 'Classic (CTI)',   thrust: 36.0, burnTime: 1.8,  mass: 88,  propellantMass: 38, casingMass: 50 },
  'CTI-G57':  { code: 'CTI-G57',  name: 'Cesaroni G57-10', type: 'Skidmark (CTI)',  thrust: 57.0, burnTime: 2.1,  mass: 113, propellantMass: 55, casingMass: 58 },
  'CTI-G79':  { code: 'CTI-G79',  name: 'Cesaroni G79-7',  type: 'White Thunder',   thrust: 79.0, burnTime: 1.65, mass: 113, propellantMass: 58, casingMass: 55 },

  // ── Cesaroni Pro-38 (H–I class) ─────────────────────────────
  'CTI-H120': { code: 'CTI-H120', name: 'Cesaroni H120-14', type: 'Classic (CTI)',   thrust: 120.0, burnTime: 2.4,  mass: 230, propellantMass: 115, casingMass: 115 },
  'CTI-H170': { code: 'CTI-H170', name: 'Cesaroni H170-14', type: 'White Thunder',   thrust: 170.0, burnTime: 1.7,  mass: 230, propellantMass: 130, casingMass: 100 },
  'CTI-I170': { code: 'CTI-I170', name: 'Cesaroni I170-14', type: 'Skidmark (CTI)',  thrust: 169.2, burnTime: 2.3,  mass: 382, propellantMass: 188, casingMass: 194 },
  'CTI-I285': { code: 'CTI-I285', name: 'Cesaroni I285-10', type: 'White Thunder',   thrust: 285.0, burnTime: 1.3,  mass: 382, propellantMass: 200, casingMass: 182 },
};

// ══════════════════════════════════════════════════════════════
//  COMPONENT_PALETTE — all 7 categories, 50+ real-world components
// ══════════════════════════════════════════════════════════════

export const COMPONENT_PALETTE = [

  // ──────────────────────────────────────────────────────────
  //  NOSE CONES
  //  Source: Estes NC-series + MadCow fiberglass cones
  //  Dimensions in centimetres; material keys from WEB_MATERIALS
  // ──────────────────────────────────────────────────────────
  {
    category: 'NOSE_CONE',
    label: 'Nose Cones',
    icon: '🚀',
    description: 'Aerodynamic tip — determines drag and CG position',
    items: [
      // ── Estes NC-20 series (BT-20 compatible, OD=18.7 mm → r=0.935 cm)
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC20-OG', rocketCode: 'EST-ALPHA-03', type: 'Ogive', name: 'Estes NC-20 Ogive', radius: 0.935, length: 6.0, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC20-CN', rocketCode: 'EST-ALPHA-03', type: 'Cone', name: 'Estes NC-20 Cone', radius: 0.935, length: 5.5, shape: 'Cone', material: 'glossy_white' }),
      // ── Estes NC-50 series (BT-50, OD=2.48 cm → r=1.24 cm)
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC50-OG', rocketCode: 'EST-COSMIC-50', type: 'Ogive', name: 'Estes NC-50 Ogive', radius: 1.24, length: 8.5, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC50-CN', rocketCode: 'EST-COSMIC-50', type: 'Cone', name: 'Estes NC-50 Cone', radius: 1.24, length: 7.0, shape: 'Cone', material: 'glossy_white' }),
      // ── Estes NC-55 series (BT-55, OD=3.36 cm → r=1.68 cm)
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC55-OG', rocketCode: 'AERO-ASTRA-01', type: 'Ogive', name: 'Estes NC-55 Ogive', radius: 1.68, length: 10.0, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC55-LNG', rocketCode: 'SAT-NANO-E12', type: 'Ogive', name: 'Estes NC-55 Long Ogive', radius: 1.68, length: 14.5, shape: 'Ogive', material: 'glossy_white' }),
      // ── Estes NC-60 series (BT-60, OD=4.16 cm → r=2.08 cm)
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC60-OG', rocketCode: 'EST-BERTHA-60', type: 'Ogive', name: 'Estes NC-60 Ogive', radius: 2.08, length: 12.0, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC60-CN', rocketCode: 'EST-BERTHA-60', type: 'Cone', name: 'Estes NC-60 Cone', radius: 2.08, length: 11.0, shape: 'Cone', material: 'glossy_white' }),
      // ── Estes NC-80 series (BT-80, OD=6.6 cm → r=3.3 cm)
      _withCreate({ category: 'NOSE_CONE', code: 'EST-NC80-OG', rocketCode: 'EST-SUPER-80', type: 'Ogive', name: 'Estes NC-80 Ogive', radius: 3.3, length: 18.0, shape: 'Ogive', material: 'glossy_white' }),
      // ── MadCow fiberglass cones (high-performance)
      _withCreate({ category: 'NOSE_CONE', code: 'MC-FG3-OG', rocketCode: 'MC-ARIEL-G73', type: 'Ogive', name: 'MadCow 3\" Fiberglass Ogive', radius: 3.81, length: 20.0, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'MC-FG4-OG', rocketCode: 'HPR-TITAN-I285', type: 'Ogive', name: 'MadCow 4\" Fiberglass Ogive', radius: 5.08, length: 26.0, shape: 'Ogive', material: 'polished_aluminum' }),
      // ── Custom / high-performance
      _withCreate({ category: 'NOSE_CONE', code: 'AERO-TG25-OG', rocketCode: 'AERO-ASTRA-01', type: 'Ogive', name: 'Tangent Ogive (2.5 cm)', radius: 2.5, length: 12.0, shape: 'Ogive', material: 'polished_aluminum' }),
      _withCreate({ category: 'NOSE_CONE', code: 'AERO-LR25-OG', rocketCode: 'HPR-PROM-H180', type: 'Ogive', name: 'Long-Range Ogive', radius: 2.5, length: 18.0, shape: 'Ogive', material: 'carbon_fiber' }),
      _withCreate({ category: 'NOSE_CONE', code: 'AERO-CN25', rocketCode: 'AERO-DART-25', type: 'Cone', name: 'Simple Cone (2.5 cm)', radius: 2.5, length: 10.0, shape: 'Cone', material: 'polished_aluminum' }),
      _withCreate({ category: 'NOSE_CONE', code: 'HPR-CF38-OG', rocketCode: 'CF-KESTREL-H170', type: 'Ogive', name: 'Carbon Fiber Ogive HPR', radius: 3.8, length: 22.0, shape: 'Ogive', material: 'carbon_fiber' }),
      // ── Iconic Real-World Models
      _withCreate({ category: 'NOSE_CONE', code: 'SPX-F9-PLF', rocketCode: 'SPX-F9-B5', type: 'Ogive', name: 'Falcon 9 Payload Fairing', radius: 2.6, length: 14.0, shape: 'Ogive', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'SPX-SS-NOSE', rocketCode: 'SPX-STAR-S28', type: 'Ogive', name: 'Starship Stainless Steel Nose', radius: 4.5, length: 18.0, shape: 'Ogive', material: 'stainless_steel' }),
      _withCreate({ category: 'NOSE_CONE', code: 'NASA-AP11-LES', rocketCode: 'NASA-SAT-V', type: 'Cone', name: 'Apollo LES & Command Module', radius: 1.8, length: 16.0, shape: 'Cone', material: 'glossy_white' }),
      _withCreate({ category: 'NOSE_CONE', code: 'NASA-STS-ET', rocketCode: 'NASA-STS-OV104', type: 'Ogive', name: 'STS External Tank Tip', radius: 4.0, length: 14.0, shape: 'Ogive', material: 'nasa_foam_orange' }),
      _withCreate({ category: 'NOSE_CONE', code: 'NASA-ORN-LAS', rocketCode: 'NASA-SLS-BLK1', type: 'Cone', name: 'Orion Launch Abort System', radius: 2.5, length: 15.0, shape: 'Cone', material: 'glossy_white' }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  BODY TUBES
  //  Source: Estes BT-series (paper spiral-wound)
  //  BT number maps to standard inside diameter
  //  Converted: 1 inch = 2.54 cm; radius = OD/2
  // ──────────────────────────────────────────────────────────
  {
    category: 'BODY_TUBE',
    label: 'Body Tubes',
    icon: '🛢️',
    description: 'Main airframe structural tube',
    items: [
      // BT-5:  OD 0.544" → r=0.69 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT5-457', rocketCode: 'EST-MICRO-05', type: 'BT-5', name: 'Estes BT-5 (13mm)', radius: 0.69, length: 45.7, wallThickness: 0.06, material: 'cardboard_kraft' }),
      // BT-20: OD 0.736" → r=0.935 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT20-457', rocketCode: 'EST-ALPHA-03', type: 'BT-20', name: 'Estes BT-20 (18mm)', radius: 0.935, length: 45.7, wallThickness: 0.08, material: 'cardboard_kraft' }),
      // BT-50: OD 0.976" → r=1.24 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT50-457', rocketCode: 'EST-COSMIC-50', type: 'BT-50', name: 'Estes BT-50 (24mm)', radius: 1.24, length: 45.7, wallThickness: 0.08, material: 'cardboard_kraft' }),
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT50-229', rocketCode: 'EST-COSMIC-50', type: 'BT-50', name: 'Estes BT-50 Short (24mm)', radius: 1.24, length: 22.9, wallThickness: 0.08, material: 'cardboard_kraft' }),
      // BT-55: OD 1.325" → r=1.68 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT55-457', rocketCode: 'AERO-ASTRA-01', type: 'BT-55', name: 'Estes BT-55 (33mm)', radius: 1.68, length: 45.7, wallThickness: 0.10, material: 'cardboard_kraft' }),
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT55-914', rocketCode: 'SAT-NANO-E12', type: 'BT-55', name: 'Estes BT-55 Long (33mm)', radius: 1.68, length: 91.4, wallThickness: 0.10, material: 'cardboard_kraft' }),
      // BT-60: OD 1.637" → r=2.08 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT60-457', rocketCode: 'EST-BERTHA-60', type: 'BT-60', name: 'Estes BT-60 (40mm)', radius: 2.08, length: 45.7, wallThickness: 0.12, material: 'cardboard_kraft' }),
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT60-229', rocketCode: 'EST-BERTHA-60', type: 'BT-60', name: 'Estes BT-60 Short (40mm)', radius: 2.08, length: 22.9, wallThickness: 0.12, material: 'cardboard_kraft' }),
      // BT-80: OD 2.60" → r=3.3 cm
      _withCreate({ category: 'BODY_TUBE', code: 'EST-BT80-361', rocketCode: 'EST-SUPER-80', type: 'BT-80', name: 'Estes BT-80 (66mm)', radius: 3.30, length: 36.1, wallThickness: 0.15, material: 'cardboard_kraft' }),
      // High-performance glass/carbon tubes
      _withCreate({ category: 'BODY_TUBE', code: 'MC-G10-361', rocketCode: 'MC-ARIEL-G73', type: 'Glass Tube', name: 'MadCow 3\" G10 Fiberglass', radius: 3.81, length: 61.0, wallThickness: 0.20, material: 'glossy_white' }),
      _withCreate({ category: 'BODY_TUBE', code: 'MC-G10-491', rocketCode: 'HPR-TITAN-I285', type: 'Glass Tube', name: 'MadCow 4\" G10 Fiberglass', radius: 5.08, length: 91.0, wallThickness: 0.20, material: 'glossy_white' }),
      _withCreate({ category: 'BODY_TUBE', code: 'LOC-CF-361', rocketCode: 'RACE-DART-F50', type: 'Carbon Tube', name: 'LOC 3\" Carbon Fiber Tube', radius: 3.81, length: 61.0, wallThickness: 0.15, material: 'carbon_fiber' }),
      _withCreate({ category: 'BODY_TUBE', code: 'LOC-CF-491', rocketCode: 'CF-KESTREL-H170', type: 'Carbon Tube', name: 'LOC 4\" Carbon Fiber Tube', radius: 5.08, length: 91.0, wallThickness: 0.15, material: 'carbon_fiber' }),
      // Aluminum structural tube
      _withCreate({ category: 'BODY_TUBE', code: 'ALU-25-400', rocketCode: 'HPR-PROM-H180', type: 'Aluminum Tube', name: 'Polished Aluminum Tube', radius: 2.5, length: 40.0, wallThickness: 0.15, material: 'polished_aluminum' }),
      // Standard 25mm tube for smaller builds
      _withCreate({ category: 'BODY_TUBE', code: 'KRAFT-25-400', rocketCode: 'AERO-ASTRA-01', type: 'Standard Tube', name: 'Main Airframe Tube', radius: 2.5, length: 40.0, wallThickness: 0.15, material: 'cardboard_kraft' }),
      _withCreate({ category: 'BODY_TUBE', code: 'CPL-25-100', rocketCode: 'AERO-ASTRA-01', type: 'Short Tube', name: 'Transition Coupler', radius: 2.5, length: 10.0, wallThickness: 0.12, material: 'cardboard_kraft' }),
      // ── Iconic Real-World Airframes
      _withCreate({ category: 'BODY_TUBE', code: 'SPX-SS-TANK', rocketCode: 'SPX-STAR-S28', type: 'Steel Tank', name: 'Starship Stainless Airframe', radius: 4.5, length: 50.0, wallThickness: 0.22, material: 'stainless_steel' }),
      _withCreate({ category: 'BODY_TUBE', code: 'SPX-SH-CORE', rocketCode: 'SPX-STAR-S28', type: 'Steel Tank', name: 'Super Heavy Booster Core', radius: 4.5, length: 65.0, wallThickness: 0.22, material: 'stainless_steel' }),
      _withCreate({ category: 'BODY_TUBE', code: 'SPX-F9-B1', rocketCode: 'SPX-F9-B5', type: 'Carbon Tube', name: 'Falcon 9 Booster Stage', radius: 2.6, length: 65.0, wallThickness: 0.15, material: 'glossy_white' }),
      _withCreate({ category: 'BODY_TUBE', code: 'SPX-F9-INTS', rocketCode: 'SPX-F9-B5', type: 'Carbon Tube', name: 'Falcon 9 Carbon Interstage', radius: 2.6, length: 12.0, wallThickness: 0.18, material: 'carbon_fiber' }),
      _withCreate({ category: 'BODY_TUBE', code: 'NASA-SLS-CORE', rocketCode: 'NASA-SLS-BLK1', type: 'Orange Tank', name: 'SLS Core Stage Orange Tank', radius: 3.8, length: 65.0, wallThickness: 0.20, material: 'nasa_foam_orange' }),
      _withCreate({ category: 'BODY_TUBE', code: 'NASA-SIC-55M', rocketCode: 'NASA-SAT-V', type: 'Glass Tube', name: 'Saturn V S-IC Mega Booster', radius: 4.8, length: 55.0, wallThickness: 0.25, material: 'glossy_white' }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  PAYLOAD BAYS
  //  Electronics bay / payload section — adds extraMass for electronics
  // ──────────────────────────────────────────────────────────
  {
    category: 'PAYLOAD',
    label: 'Payload Bays',
    icon: '📦',
    description: 'Electronics or science payload bay',
    items: [
      _withCreate({ category: 'PAYLOAD', code: 'EBAY-AV25-15', rocketCode: 'HPR-PROM-H180', type: 'Standard Bay', name: 'Avionics Bay', radius: 2.5, length: 15.0, wallThickness: 0.15, material: 'polished_aluminum', extraMass: 40 }),
      _withCreate({ category: 'PAYLOAD', code: 'PLD-SCI-20', rocketCode: 'AERO-ASTRA-01', type: 'Standard Bay', name: 'Science Payload Bay', radius: 2.5, length: 20.0, wallThickness: 0.15, material: 'cardboard_kraft', extraMass: 60 }),
      _withCreate({ category: 'PAYLOAD', code: 'EBAY-ALT-08', rocketCode: 'MC-ARIEL-G73', type: 'Altimeter Bay', name: 'Altimeter Coupler', radius: 1.68, length: 8.0, wallThickness: 0.10, material: 'cardboard_kraft', extraMass: 15 }),
      _withCreate({ category: 'PAYLOAD', code: 'CAM-BAY-12', rocketCode: 'HPR-TITAN-I285', type: 'Camera Bay', name: 'GoPro Camera Bay', radius: 3.81, length: 12.0, wallThickness: 0.20, material: 'glossy_white', extraMass: 98 }),
      _withCreate({ category: 'PAYLOAD', code: 'GPS-BAY-10', rocketCode: 'SAT-NANO-E12', type: 'GPS Bay', name: 'GPS Tracker Bay', radius: 2.5, length: 10.0, wallThickness: 0.15, material: 'polished_aluminum', extraMass: 35 }),
      _withCreate({ category: 'PAYLOAD', code: 'CANSAT-33-18', rocketCode: 'SAT-NANO-E12', type: 'Experiment Bay', name: 'CanSat Experiment Bay', radius: 3.3, length: 18.0, wallThickness: 0.15, material: 'cardboard_kraft', extraMass: 120 }),
      // ── Space Missions Payloads
      _withCreate({ category: 'PAYLOAD', code: 'SPX-STR-12', rocketCode: 'SPX-F9-B5', type: 'Satellite Stack', name: 'Starlink Satellite Stack', radius: 2.6, length: 12.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 60 }),
      _withCreate({ category: 'PAYLOAD', code: 'NASA-LEM-SLA', rocketCode: 'NASA-SAT-V', type: 'Lunar Module', name: 'Apollo Lunar Lander Adapter', radius: 3.5, length: 18.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 95 }),
      _withCreate({ category: 'PAYLOAD', code: 'SPX-SS-CAB', rocketCode: 'SPX-STAR-S28', type: 'Crew Cabin', name: 'Starship Cargo & Crew Bay', radius: 4.5, length: 22.0, wallThickness: 0.20, material: 'stainless_steel', extraMass: 90 }),
      _withCreate({ category: 'PAYLOAD', code: 'NASA-STS-LAB', rocketCode: 'NASA-STS-OV104', type: 'Spacelab Bay', name: 'Orbiter Spacelab Cargo Bay', radius: 4.0, length: 25.0, wallThickness: 0.20, material: 'glossy_white', extraMass: 85 }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  FIN SETS
  //  Source: Estes standard fin sets + custom HPR designs
  //  All dimensions in centimetres
  // ──────────────────────────────────────────────────────────
  {
    category: 'FIN_SET',
    label: 'Fin Sets',
    icon: '🦅',
    description: 'Aerodynamic stabilisers — move CP aft for stability',
    items: [
      // Estes 3-fin balsa sets (thin, light)
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-20-3B', rocketCode: 'EST-ALPHA-03', type: '3-Fin Balsa', name: 'Estes BT-20 3-Fin Set', count: 3, rootChord: 4.5, tipChord: 2.0, span: 3.5, thickness: 0.16, sweepLength: 1.5, zOffset: 28.0, material: 'balsa_wood' }),
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-50-3B', rocketCode: 'EST-COSMIC-50', type: '3-Fin Balsa', name: 'Estes BT-50 3-Fin Set', count: 3, rootChord: 6.0, tipChord: 3.0, span: 4.0, thickness: 0.16, sweepLength: 2.0, zOffset: 30.0, material: 'balsa_wood' }),
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-55-3B', rocketCode: 'AERO-ASTRA-01', type: '3-Fin Balsa', name: 'Estes BT-55 3-Fin Set', count: 3, rootChord: 7.5, tipChord: 3.5, span: 5.0, thickness: 0.32, sweepLength: 2.5, zOffset: 32.0, material: 'balsa_wood' }),
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-60-3B', rocketCode: 'EST-BERTHA-60', type: '3-Fin Balsa', name: 'Estes BT-60 3-Fin Set', count: 3, rootChord: 8.0, tipChord: 4.0, span: 5.5, thickness: 0.32, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' }),
      // Estes 4-fin sets
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-STD-4B', rocketCode: 'AERO-ASTRA-01', type: '4-Fin Balsa', name: 'Estes 4-Fin Standard', count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0, thickness: 0.32, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' }),
      _withCreate({ category: 'FIN_SET', code: 'EST-FIN-80-4B', rocketCode: 'EST-SUPER-80', type: '4-Fin Balsa', name: 'Estes BT-80 4-Fin Set', count: 4, rootChord: 10.0, tipChord: 5.0, span: 7.0, thickness: 0.48, sweepLength: 4.0, zOffset: 22.0, material: 'balsa_wood' }),
      // Plywood fins (stronger)
      _withCreate({ category: 'FIN_SET', code: 'PLY-FIN-3B', rocketCode: 'MID-POWER-3P', type: '3-Fin Ply', name: '3mm Plywood 3-Fin Set', count: 3, rootChord: 9.0, tipChord: 4.5, span: 6.0, thickness: 0.30, sweepLength: 3.5, zOffset: 34.0, material: 'balsa_wood' }),
      _withCreate({ category: 'FIN_SET', code: 'PLY-FIN-4B', rocketCode: 'MID-POWER-4P', type: '4-Fin Ply', name: '3mm Plywood 4-Fin Set', count: 4, rootChord: 9.0, tipChord: 4.5, span: 6.0, thickness: 0.30, sweepLength: 3.5, zOffset: 34.0, material: 'balsa_wood' }),
      // G10 Fiberglass fins (HPR)
      _withCreate({ category: 'FIN_SET', code: 'MC-FIN-G10-3', rocketCode: 'MC-ARIEL-G73', type: '3-Fin G10', name: 'G10 Fiberglass 3-Fin HPR', count: 3, rootChord: 12.0, tipChord: 6.0, span: 8.0, thickness: 0.32, sweepLength: 5.0, zOffset: 40.0, material: 'glossy_white' }),
      _withCreate({ category: 'FIN_SET', code: 'MC-FIN-G10-4', rocketCode: 'HPR-TITAN-I285', type: '4-Fin G10', name: 'G10 Fiberglass 4-Fin HPR', count: 4, rootChord: 12.0, tipChord: 6.0, span: 8.0, thickness: 0.32, sweepLength: 5.0, zOffset: 40.0, material: 'glossy_white' }),
      // Carbon fiber fins (ultra-HPR)
      _withCreate({ category: 'FIN_SET', code: 'LOC-FIN-CF-3', rocketCode: 'CF-KESTREL-H170', type: '3-Fin CF', name: 'Carbon Fiber 3-Fin Ultra', count: 3, rootChord: 14.0, tipChord: 7.0, span: 9.0, thickness: 0.20, sweepLength: 6.0, zOffset: 50.0, material: 'carbon_fiber' }),
      // Delta fins (swept)
      _withCreate({ category: 'FIN_SET', code: 'DLT-FIN-4S', rocketCode: 'RACE-DART-F50', type: '4-Fin Delta', name: 'Delta 4-Fin Swept Set', count: 4, rootChord: 10.0, tipChord: 1.0, span: 7.0, thickness: 0.32, sweepLength: 9.0, zOffset: 34.0, material: 'balsa_wood' }),
      // 6-fin sets (max stability)
      _withCreate({ category: 'FIN_SET', code: 'AERO-FIN-6H', rocketCode: 'AERO-STAB-6X', type: '6-Fin Balsa', name: '6-Fin High-Stability Set', count: 6, rootChord: 6.0, tipChord: 3.0, span: 4.0, thickness: 0.32, sweepLength: 2.0, zOffset: 32.0, material: 'balsa_wood' }),
      // Trapezoidal default
      _withCreate({ category: 'FIN_SET', code: 'TRAP-FIN-4B', rocketCode: 'AERO-ASTRA-01', type: 'Trapezoidal (4-fin)', name: 'Trapezoidal 4-Fin Set', count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0, thickness: 0.20, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' }),
      // ── Iconic Real-World Fin Systems
      _withCreate({ category: 'FIN_SET', code: 'SPX-FIN-GRID4', rocketCode: 'SPX-F9-B5', type: 'Grid Fins', name: 'SpaceX Titanium Grid Fins', count: 4, rootChord: 4.0, tipChord: 4.0, span: 3.8, thickness: 0.25, sweepLength: 0.0, zOffset: 12.0, material: 'titanium_grid' }),
      _withCreate({ category: 'FIN_SET', code: 'SPX-SS-FWD2', rocketCode: 'SPX-STAR-S28', type: 'Forward Flaps', name: 'Starship Forward Flaps', count: 2, rootChord: 6.0, tipChord: 3.0, span: 5.5, thickness: 0.35, sweepLength: 2.5, zOffset: 10.0, material: 'stainless_steel' }),
      _withCreate({ category: 'FIN_SET', code: 'SPX-SS-AFT2', rocketCode: 'SPX-STAR-S28', type: 'Aft Flaps', name: 'Starship Aft Body Flaps', count: 2, rootChord: 9.0, tipChord: 4.5, span: 7.0, thickness: 0.40, sweepLength: 4.5, zOffset: 55.0, material: 'heat_shield_black' }),
      _withCreate({ category: 'FIN_SET', code: 'NASA-STS-WING', rocketCode: 'NASA-STS-OV104', type: 'Delta Wings', name: 'Orbiter Delta Wings & Rudder', count: 3, rootChord: 16.0, tipChord: 3.5, span: 9.5, thickness: 0.40, sweepLength: 11.0, zOffset: 50.0, material: 'heat_shield_black' }),
      _withCreate({ category: 'FIN_SET', code: 'SPX-F9-LEGS', rocketCode: 'SPX-F9-B5', type: 'Landing Legs', name: 'Falcon 9 Deployable Legs', count: 4, rootChord: 8.0, tipChord: 2.0, span: 5.5, thickness: 0.35, sweepLength: 5.0, zOffset: 60.0, material: 'carbon_fiber' }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  MOTOR MOUNTS
  //  Source: AeroTech, Cesaroni, Estes certified motors
  //  Propellant mass and casing mass are stored separately
  //  so the simulator can deplete only the grain during burn.
  // ──────────────────────────────────────────────────────────
  {
    category: 'MOTOR_MOUNT',
    label: 'Motor Mounts',
    icon: '🔥',
    description: 'Engine mount + cartridge — drives flight physics',
    items: [
      // ── Estes Black Powder ──────────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'EST-MICRO-A8', type: 'Motor Tube', name: 'Estes A8-3 Mount', ...EXTENDED_MOTOR_CATALOGUE['A8-3'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'EST-ALPHA-03', type: 'Motor Tube', name: 'Estes B6-4 Mount', ...EXTENDED_MOTOR_CATALOGUE['B6-4'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AERO-ASTRA-01', type: 'Motor Tube', name: 'Estes C6-5 Mount', ...EXTENDED_MOTOR_CATALOGUE['C6-5'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'EST-COSMIC-C11', type: 'Motor Tube', name: 'Estes C11-3 Mount', ...EXTENDED_MOTOR_CATALOGUE['C11-3'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'EST-BERTHA-60', type: 'Motor Tube', name: 'Estes D12-5 Mount', ...EXTENDED_MOTOR_CATALOGUE['D12-5'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'EST-MEAN-12', type: 'Motor Tube', name: 'Estes E12-6 Mount', ...EXTENDED_MOTOR_CATALOGUE['E12-6'] }),
      // ── AeroTech E–F class ──────────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-E30-THUNDER', type: 'Motor Tube', name: 'AeroTech E30-4T Mount', ...EXTENDED_MOTOR_CATALOGUE['E30-4T'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-F39-WHITE', type: 'Motor Tube', name: 'AeroTech F39-6T Mount', ...EXTENDED_MOTOR_CATALOGUE['F39-6T'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'RACE-DART-F50', type: 'Motor Tube', name: 'AeroTech F50-4T Mount', ...EXTENDED_MOTOR_CATALOGUE['F50-4T'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-F52-EX', type: 'Motor Tube', name: 'AeroTech F52-5T Mount', ...EXTENDED_MOTOR_CATALOGUE['F52-5T'] }),
      // ── AeroTech G class ────────────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-G64-WHITE', type: 'Motor Tube', name: 'AeroTech G64-4W Mount', ...EXTENDED_MOTOR_CATALOGUE['G64-4W'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'MC-ARIEL-G73', type: 'Motor Tube', name: 'AeroTech G73C Mount', ...EXTENDED_MOTOR_CATALOGUE['G73C'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-G75-MOJAVE', type: 'Motor Tube', name: 'AeroTech G75-4J Mount', ...EXTENDED_MOTOR_CATALOGUE['G75-4J'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-G80-BLACK', type: 'Motor Tube', name: 'AeroTech G80-4T Mount', ...EXTENDED_MOTOR_CATALOGUE['G80-4T'] }),
      // ── AeroTech H class (HPR) ──────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-H128-LIGHT', type: 'HPR Mount', name: 'AeroTech H128-14A', ...EXTENDED_MOTOR_CATALOGUE['H128-14A'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'HPR-PROM-H180', type: 'HPR Mount', name: 'AeroTech H180-14W', ...EXTENDED_MOTOR_CATALOGUE['H180-14W'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-H220-THUNDER', type: 'HPR Mount', name: 'AeroTech H220-14T', ...EXTENDED_MOTOR_CATALOGUE['H220-14T'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'AT-H238-PROPX', type: 'HPR Mount', name: 'AeroTech H238-14T', ...EXTENDED_MOTOR_CATALOGUE['H238-14T'] }),
      // ── Cesaroni Pro-29 ─────────────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CTI-PRO29-F36', type: 'CTI Mount', name: 'Cesaroni F36 Pro-29', ...EXTENDED_MOTOR_CATALOGUE['CTI-F36'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CTI-PRO29-G57', type: 'CTI Mount', name: 'Cesaroni G57 Pro-29', ...EXTENDED_MOTOR_CATALOGUE['CTI-G57'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CTI-PRO29-G79', type: 'CTI Mount', name: 'Cesaroni G79 Pro-29', ...EXTENDED_MOTOR_CATALOGUE['CTI-G79'] }),
      // ── Cesaroni Pro-38 (HPR) ───────────────────────────────
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CTI-PRO38-H120', type: 'CTI HPR Mount', name: 'Cesaroni H120 Pro-38', ...EXTENDED_MOTOR_CATALOGUE['CTI-H120'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CF-KESTREL-H170', type: 'CTI HPR Mount', name: 'Cesaroni H170 Pro-38', ...EXTENDED_MOTOR_CATALOGUE['CTI-H170'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'CTI-PRO38-I170', type: 'CTI HPR Mount', name: 'Cesaroni I170 Pro-38', ...EXTENDED_MOTOR_CATALOGUE['CTI-I170'] }),
      _withCreate({ category: 'MOTOR_MOUNT', rocketCode: 'HPR-TITAN-I285', type: 'CTI HPR Mount', name: 'Cesaroni I285 Pro-38', ...EXTENDED_MOTOR_CATALOGUE['CTI-I285'] }),
      // ── Heavy Multi-Engine Clusters
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['CTI-I285'], category: 'MOTOR_MOUNT', code: 'SPX-OCTA-9M', rocketCode: 'SPX-F9-B5', type: 'Octaweb Mount', name: 'Octaweb 9-Merlin 1D Cluster', clusterCount: 9 }),
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['CTI-I285'], category: 'MOTOR_MOUNT', code: 'SPX-RAPTOR-33', rocketCode: 'SPX-STAR-S28', type: 'Raptor Cluster', name: '33x Raptor 2 Mega Cluster', clusterCount: 33 }),
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['CTI-I285'], category: 'MOTOR_MOUNT', code: 'NASA-F1-5X', rocketCode: 'NASA-SAT-V', type: 'F1 Cluster', name: '5x F-1 Lunar Saturn Cluster', clusterCount: 5 }),
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['H238-14T'], category: 'MOTOR_MOUNT', code: 'NASA-STS-3SSME', rocketCode: 'NASA-STS-OV104', type: 'SSME + SRB', name: '3x RS-25 SSME + Twin SRB', clusterCount: 3 }),
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['H180-14W'], category: 'MOTOR_MOUNT', code: 'NASA-SLS-4RS25', rocketCode: 'NASA-SLS-BLK1', type: 'RS-25 Quad', name: '4x RS-25 Core Stage Engines', clusterCount: 4 }),
      _withCreate({ ...EXTENDED_MOTOR_CATALOGUE['G80-4T'], category: 'MOTOR_MOUNT', code: 'RL-RUTH-9X', rocketCode: 'RL-ELEC-17', type: 'Rutherford 9x', name: '9x Rutherford 3D-Printed', clusterCount: 9 }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  RECOVERY SYSTEMS
  //  Source: FruityChutes, Rocketman, Estes parachute specs
  //  Diameter in cm. Target descent: ~5–6 m/s (Cd≈1.5 hemisphere)
  // ──────────────────────────────────────────────────────────
  {
    category: 'RECOVERY',
    label: 'Recovery Systems',
    icon: '🪂',
    description: 'Parachute or streamer — brings the rocket home safely',
    items: [
      // ── Streamers (fast descent, low drift) ────────────────
      _withCreate({ category: 'RECOVERY', code: 'STR-MYL-30', rocketCode: 'EST-ALPHA-03', type: 'Streamer', name: 'Mylar Streamer 30×5 cm', length: 30.0, mass: 3.0, zOffset: 5.0 }),
      _withCreate({ category: 'RECOVERY', code: 'STR-MYL-60', rocketCode: 'RACE-DART-F50', type: 'Streamer', name: 'Mylar Streamer 60×5 cm', length: 60.0, mass: 5.0, zOffset: 5.0 }),
      _withCreate({ category: 'RECOVERY', code: 'STR-MYL-90', rocketCode: 'HPR-SPEED-90', type: 'Streamer', name: 'Mylar Streamer 90×8 cm', length: 90.0, mass: 8.0, zOffset: 5.0 }),
      // ── Estes Parachutes ───────────────────────────────────
      _withCreate({ category: 'RECOVERY', code: 'EST-CH-12P', rocketCode: 'EST-MEAN-12', type: 'Parachute', name: 'Estes 12\" Plastic Chute', diameter: 30.5, mass: 6.0, zOffset: 8.0 }),
      _withCreate({ category: 'RECOVERY', code: 'EST-CH-18P', rocketCode: 'MC-ARIEL-G73', type: 'Parachute', name: 'Estes 18\" Plastic Chute', diameter: 45.7, mass: 9.0, zOffset: 8.0 }),
      _withCreate({ category: 'RECOVERY', code: 'EST-CH-24P', rocketCode: 'EST-BERTHA-60', type: 'Parachute', name: 'Estes 24\" Plastic Chute', diameter: 61.0, mass: 12.0, zOffset: 8.0 }),
      // ── FruityChutes Iris Ultra (ripstop nylon, Cd≈2.2) ────
      _withCreate({ category: 'RECOVERY', code: 'FC-IRIS-12', rocketCode: 'HPR-MID-12', type: 'Parachute', name: 'FruityChutes 12\" Iris Ultra', diameter: 30.5, mass: 18.0, zOffset: 10.0 }),
      _withCreate({ category: 'RECOVERY', code: 'FC-IRIS-18', rocketCode: 'MC-ARIEL-G73', type: 'Parachute', name: 'FruityChutes 18\" Iris Ultra', diameter: 45.7, mass: 30.0, zOffset: 10.0 }),
      _withCreate({ category: 'RECOVERY', code: 'FC-IRIS-24', rocketCode: 'HPR-PROM-H180', type: 'Parachute', name: 'FruityChutes 24\" Iris Ultra', diameter: 61.0, mass: 44.0, zOffset: 10.0 }),
      _withCreate({ category: 'RECOVERY', code: 'FC-IRIS-36', rocketCode: 'CF-KESTREL-H170', type: 'Parachute', name: 'FruityChutes 36\" Iris Ultra', diameter: 91.4, mass: 78.0, zOffset: 10.0 }),
      // ── Rocketman Chutes (HPR, Cd≈2.2) ────────────────────
      _withCreate({ category: 'RECOVERY', code: 'RM-HPR-48', rocketCode: 'HPR-TITAN-I285', type: 'Parachute', name: 'Rocketman 48\" HPR Chute', diameter: 121.9, mass: 115.0, zOffset: 12.0 }),
      _withCreate({ category: 'RECOVERY', code: 'RM-HPR-72', rocketCode: 'SPX-STAR-S28', type: 'Parachute', name: 'Rocketman 72\" HPR Chute', diameter: 182.9, mass: 200.0, zOffset: 12.0 }),
      // ── Drogue chutes ──────────────────────────────────────
      _withCreate({ category: 'RECOVERY', code: 'FC-DRG-09', rocketCode: 'HPR-PROM-H180', type: 'Drogue', name: 'Drogue 9\" FruityChutes', diameter: 22.9, mass: 12.0, zOffset: 6.0 }),
      _withCreate({ category: 'RECOVERY', code: 'FC-DRG-12', rocketCode: 'CF-KESTREL-H170', type: 'Drogue', name: 'Drogue 12\" FruityChutes', diameter: 30.5, mass: 18.0, zOffset: 6.0 }),
      // ── High-Viz chutes ────────────────────────────────────
      _withCreate({ category: 'RECOVERY', code: 'HV-CH-30N', rocketCode: 'AERO-ASTRA-01', type: 'Parachute', name: 'High-Viz Parachute 30 cm', diameter: 30.0, mass: 12.0, color: '#ff00d4', zOffset: 8.0 }),
      _withCreate({ category: 'RECOVERY', code: 'HV-CH-60N', rocketCode: 'SAT-NANO-E12', type: 'Parachute', name: 'High-Viz Parachute 60 cm', diameter: 60.0, mass: 20.0, color: '#ff00d4', zOffset: 8.0 }),
    ],
  },

  // ──────────────────────────────────────────────────────────
  //  HARDWARE
  //  Nose weights, rail buttons, launch lugs, centering rings
  // ──────────────────────────────────────────────────────────
  {
    category: 'HARDWARE',
    label: 'Hardware',
    icon: '⚙️',
    description: 'Structural hardware — nose weights, rail buttons, rings',
    items: [
      // Nose weights (shift CG forward to improve stability)
      _withCreate({ category: 'HARDWARE', code: 'HDW-WT-05C', rocketCode: 'AERO-ASTRA-01', type: 'Nose Weight', name: 'Clay Nose Weight 5g', mass: 5.0, zOffset: 0.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-WT-10C', rocketCode: 'EST-BERTHA-60', type: 'Nose Weight', name: 'Clay Nose Weight 10g', mass: 10.0, zOffset: 0.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-WT-20L', rocketCode: 'HPR-PROM-H180', type: 'Nose Weight', name: 'Lead Nose Weight 20g', mass: 20.0, zOffset: 0.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-WT-40L', rocketCode: 'HPR-TITAN-I285', type: 'Nose Weight', name: 'Lead Nose Weight 40g', mass: 40.0, zOffset: 0.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-WT-100L', rocketCode: 'HPR-TITAN-I285', type: 'Nose Weight', name: 'Lead Nose Weight 100g', mass: 100.0, zOffset: 0.0 }),
      // Rail buttons (minimal mass)
      _withCreate({ category: 'HARDWARE', code: 'HDW-RB-PL', rocketCode: 'AERO-ASTRA-01', type: 'Rail Button', name: 'Plastic Rail Button', mass: 1.0, zOffset: 5.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-RB-AL', rocketCode: 'MC-ARIEL-G73', type: 'Rail Button', name: 'Aluminum Rail Button', mass: 3.0, zOffset: 5.0 }),
      // Launch lugs
      _withCreate({ category: 'HARDWARE', code: 'HDW-LL-06', rocketCode: 'EST-ALPHA-03', type: 'Launch Lug', name: 'Plastic Launch Lug 6mm', mass: 2.0, zOffset: 10.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-LL-08', rocketCode: 'EST-BERTHA-60', type: 'Launch Lug', name: 'Plastic Launch Lug 8mm', mass: 3.0, zOffset: 10.0 }),
      // Centering rings
      _withCreate({ category: 'HARDWARE', code: 'HDW-CR-2050', rocketCode: 'EST-COSMIC-50', type: 'Centering Ring', name: 'Centering Ring BT-20→50', mass: 4.0, zOffset: 35.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-CR-5060', rocketCode: 'EST-BERTHA-60', type: 'Centering Ring', name: 'Centering Ring BT-50→60', mass: 6.0, zOffset: 35.0 }),
      // Motor retainer clips
      _withCreate({ category: 'HARDWARE', code: 'HDW-MR-EST', rocketCode: 'EST-ALPHA-03', type: 'Motor Retainer', name: 'Estes Engine Hook', mass: 2.0, zOffset: 42.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-MR-RMS', rocketCode: 'HPR-PROM-H180', type: 'Motor Retainer', name: 'AeroTech RMS Retainer', mass: 8.0, zOffset: 42.0 }),
      // Shock cords / elastic
      _withCreate({ category: 'HARDWARE', code: 'HDW-SC-EL60', rocketCode: 'AERO-ASTRA-01', type: 'Shock Cord', name: 'Elastic Shock Cord 60cm', mass: 3.0, zOffset: 20.0 }),
      _withCreate({ category: 'HARDWARE', code: 'HDW-SC-KV120', rocketCode: 'SAT-NANO-E12', type: 'Shock Cord', name: 'Kevlar Shock Cord 120cm', mass: 10.0, zOffset: 20.0 }),
      // ── Aerospace Hardware
      _withCreate({ category: 'HARDWARE', code: 'NASA-LES-TRUSS', rocketCode: 'NASA-SAT-V', type: 'Escape Tower', name: 'Apollo Launch Escape Truss', mass: 18.0, zOffset: 1.0 }),
      _withCreate({ category: 'HARDWARE', code: 'SPX-STRUT-CF', rocketCode: 'SPX-F9-B5', type: 'Landing Strut', name: 'Carbon Landing Struts', mass: 25.0, zOffset: 55.0 }),
      _withCreate({ category: 'HARDWARE', code: 'AERO-RING-STG', rocketCode: 'AERO-ASTRA-01', type: 'Staging Ring', name: 'Aerodynamic Staging Ring', mass: 12.0, zOffset: 30.0 }),
      _withCreate({ category: 'HARDWARE', code: 'AERO-CAM-HD', rocketCode: 'SPX-F9-B5', type: 'Flight Camera', name: 'HD On-Board Flight Camera', mass: 8.0, zOffset: 15.0 }),
    ],
  },
];

// ── Convenience lookups ───────────────────────────────────────
export const COMPONENT_BY_NAME = Object.fromEntries(
  COMPONENT_PALETTE.flatMap(g => g.items).map(item => [item.name, item])
);

export const PALETTE_BY_CATEGORY = Object.fromEntries(
  COMPONENT_PALETTE.map(g => [g.category, g])
);
