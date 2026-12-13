/**
 * rocketPresets.js
 * ─────────────────────────────────────────────────────────────
 * Pre-built rocket assembly presets for the AeroLaunch Builder.
 *
 * Each preset is a complete, flyable assembly array ready to load
 * into RocketContext via resetAssembly(preset).
 *
 * Designs are inspired by real-world hobby rocketry classics:
 *   - Estes Alpha III (beginner), Big Bertha, Mean Machine
 *   - MadCow Rocketry HPR airframes
 *   - Scratch-built competition designs
 *
 * All dimensions in centimetres, masses in grams.
 */

import { MOTOR_CATALOGUE } from './rocketPhysics';

// ── Unique ID generator ───────────────────────────────────────
let _seq = 100;
const uid = (cat) => `preset-${cat}-${Date.now().toString(36)}-${(++_seq).toString(36)}`;

// ══════════════════════════════════════════════════════════════
//  PRESET DEFINITIONS
// ══════════════════════════════════════════════════════════════

export const ROCKET_PRESETS = [

  // ────────────────────────────────────────────────────────────
  //  1. ASTRA-1  (default starter — BT-55 equiv, C6-5)
  // ────────────────────────────────────────────────────────────
  {
    id: 'astra-1',
    rocketCode: 'AERO-ASTRA-01',
    name: 'Astra-1',
    description: 'Classic beginner design. BT-55 airframe, 4-fin balsa set, Estes C6-5 motor. Great first build.',
    tags: ['Beginner', 'Estes', 'C-class'],
    thumbnail: '🚀',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',             name: 'Tangent Ogive Cone',      radius: 2.5,  length: 12.0, shape: 'Ogive', material: 'polished_aluminum' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',         name: 'High-Viz Parachute',      diameter: 30.0, mass: 12.0, color: '#ff00d4', zOffset: 8.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-55',             name: 'Main Airframe Tube',      radius: 2.5,  length: 40.0, wallThickness: 0.15, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Balsa',       name: 'Trapezoidal 4-Fin Set',   count: 4, rootChord: 8.0, tipChord: 4.0, span: 5.0, thickness: 0.20, sweepLength: 3.0, zOffset: 32.0, material: 'balsa_wood' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube',       name: 'Estes C6-5 Motor Mount',  ...MOTOR_CATALOGUE['C6-5'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  2. ALPHA III  (Estes classic, 3-fin, B-class)
  //  Based on Estes Alpha III kit — BT-20 tube
  // ────────────────────────────────────────────────────────────
  {
    id: 'alpha-iii',
    rocketCode: 'EST-ALPHA-03',
    name: 'Alpha III',
    description: 'Inspired by the legendary Estes Alpha III. Slim BT-20 tube, 3-fin balsa, B6-4 black powder. Perfect for small fields.',
    tags: ['Beginner', 'Estes', 'B-class', '3-Fin'],
    thumbnail: '✈️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Estes NC-20 Ogive',         radius: 0.935, length: 6.0,  shape: 'Ogive', material: 'glossy_white' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Streamer',    name: 'Mylar Streamer 30×5 cm',    length: 30.0,  mass: 3.0,  zOffset: 4.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-20',       name: 'Estes BT-20 Tube',          radius: 0.935, length: 28.0, wallThickness: 0.08, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '3-Fin Balsa', name: 'Estes BT-20 3-Fin Set',     count: 3, rootChord: 4.5, tipChord: 2.0, span: 3.5, thickness: 0.16, sweepLength: 1.5, zOffset: 20.0, material: 'balsa_wood' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes B6-4 Motor Mount',    ...MOTOR_CATALOGUE['B6-4'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  3. BIG BERTHA  (Estes classic wide-body, D12-5)
  //  BT-60 airframe, large parachute, D12-5
  // ────────────────────────────────────────────────────────────
  {
    id: 'big-bertha',
    rocketCode: 'EST-BERTHA-60',
    name: 'Big Bertha',
    description: 'Estes Big Bertha-inspired wide-body rocket. BT-60 tube, large 24" parachute, D12-5 motor. Slow and majestic.',
    tags: ['Beginner', 'Estes', 'D-class', 'Wide-Body'],
    thumbnail: '🏛️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Estes NC-60 Ogive',         radius: 2.08,  length: 12.0, shape: 'Ogive', material: 'glossy_white' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'Estes 24" Plastic Chute',   diameter: 61.0, mass: 12.0, zOffset: 10.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-60',       name: 'Estes BT-60 Airframe',      radius: 2.08,  length: 45.7, wallThickness: 0.12, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '3-Fin Balsa', name: 'Estes BT-60 3-Fin Set',     count: 3, rootChord: 8.0, tipChord: 4.0, span: 5.5, thickness: 0.32, sweepLength: 3.0, zOffset: 35.0, material: 'balsa_wood' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes D12-5 Motor Mount',   ...MOTOR_CATALOGUE['D12-5'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  4. MEAN MACHINE  (Estes ultra-slim, E-class)
  //  Very long and thin — BT-20 with long airframe
  // ────────────────────────────────────────────────────────────
  {
    id: 'mean-machine',
    rocketCode: 'EST-MEAN-12',
    name: 'Mean Machine',
    description: 'Ultra-long slender rocket. Twin-tube BT-20 segments, E12-6 motor, 3-fin sweep. Screams to altitude.',
    tags: ['Intermediate', 'Estes', 'E-class', 'Slender'],
    thumbnail: '⚡',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Estes NC-20 Long Ogive',    radius: 0.935, length: 8.0,  shape: 'Ogive', material: 'glossy_red' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'Estes 12" Plastic Chute',   diameter: 30.5, mass: 6.0,  zOffset: 6.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-20',       name: 'Forward BT-20 Segment',     radius: 0.935, length: 45.7, wallThickness: 0.08, material: 'cardboard_kraft' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-20',       name: 'Aft BT-20 Segment',         radius: 0.935, length: 45.7, wallThickness: 0.08, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '3-Fin Balsa', name: '3-Fin Swept Set',           count: 3, rootChord: 6.0, tipChord: 2.0, span: 4.0, thickness: 0.16, sweepLength: 4.0, zOffset: 80.0, material: 'balsa_wood' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes E12-6 Motor Mount',   ...MOTOR_CATALOGUE['E12-6'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  5. DART RACER  (Speed optimised, F-class, carbon fins)
  //  Minimal drag — small nose, swept delta fins, AeroTech F50
  // ────────────────────────────────────────────────────────────
  {
    id: 'dart-racer',
    rocketCode: 'RACE-DART-F50',
    name: 'Dart Racer',
    description: 'Competition speed airframe. Carbon fiber tube, delta swept fins, AeroTech F50-4T Blue Thunder. Low drag, high velocity.',
    tags: ['Intermediate', 'AeroTech', 'F-class', 'Speed'],
    thumbnail: '🏎️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Carbon Fiber Ogive HPR',    radius: 2.5,  length: 18.0, shape: 'Ogive', material: 'carbon_fiber' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Streamer',    name: 'Mylar Streamer 60×5 cm',    length: 60.0, mass: 5.0,  zOffset: 6.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube', name: 'LOC 3" Carbon Fiber Tube',  radius: 3.81, length: 55.0, wallThickness: 0.15, material: 'carbon_fiber' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Delta', name: 'Delta 4-Fin Swept Set',     count: 4, rootChord: 10.0, tipChord: 1.0, span: 7.0, thickness: 0.32, sweepLength: 9.0, zOffset: 42.0, material: 'carbon_fiber' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'AeroTech F50-4T Mount',     ...MOTOR_CATALOGUE['F50-4T'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  6. ARIEL HPR  (High Power Level 1, G-class AeroTech)
  //  MadCow 3" fiberglass, G10 fins, G73C motor
  // ────────────────────────────────────────────────────────────
  {
    id: 'ariel-hpr',
    rocketCode: 'MC-ARIEL-G73',
    name: 'Ariel HPR',
    description: 'Level 1 high-power rocket. MadCow 3" G10 fiberglass airframe, G10 fin set, AeroTech G73C Classic. Expects ~300m apogee.',
    tags: ['HPR', 'AeroTech', 'G-class', 'Level-1'],
    thumbnail: '🔥',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'MadCow 3" Fiberglass Ogive', radius: 3.81, length: 20.0, shape: 'Ogive', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Altimeter Bay', name: 'Altimeter Coupler',        radius: 3.81, length: 8.0, wallThickness: 0.20, material: 'cardboard_kraft', extraMass: 15 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'FruityChutes 18" Iris Ultra', diameter: 45.7, mass: 30.0, zOffset: 10.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Glass Tube',  name: 'MadCow 3" G10 Fiberglass',  radius: 3.81, length: 61.0, wallThickness: 0.20, material: 'glossy_white' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '3-Fin G10',   name: 'G10 Fiberglass 3-Fin HPR',  count: 3, rootChord: 12.0, tipChord: 6.0, span: 8.0, thickness: 0.32, sweepLength: 5.0, zOffset: 48.0, material: 'glossy_white' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button', name: 'Aluminum Rail Button',       mass: 3.0, zOffset: 20.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'HPR Mount',  name: 'AeroTech G73C Mount',        ...MOTOR_CATALOGUE['G73C'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  7. PROMETHEUS H  (High Power Level 1, H-class)
  //  Aluminum airframe, 4-fin G10, AeroTech H180-14W
  // ────────────────────────────────────────────────────────────
  {
    id: 'prometheus-h',
    rocketCode: 'HPR-PROM-H180',
    name: 'Prometheus H',
    description: 'NAR Level 1 certified build. Polished aluminum airframe, 4-fin G10 set, AeroTech H180-14W White Lightning. ~600–800m apogee.',
    tags: ['HPR', 'AeroTech', 'H-class', 'Level-1'],
    thumbnail: '⚗️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Long-Range Ogive',           radius: 2.5,  length: 18.0, shape: 'Ogive', material: 'polished_aluminum' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Altimeter Bay', name: 'Altimeter Coupler',         radius: 2.5,  length: 8.0,  wallThickness: 0.15, material: 'polished_aluminum', extraMass: 15 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Drogue',      name: 'Drogue 9" FruityChutes',     diameter: 22.9, mass: 12.0, zOffset: 6.0 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'FruityChutes 24" Iris Ultra', diameter: 61.0, mass: 44.0, zOffset: 10.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Aluminum Tube', name: 'Polished Aluminum Tube',   radius: 2.5,  length: 70.0, wallThickness: 0.15, material: 'polished_aluminum' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin G10',   name: 'G10 Fiberglass 4-Fin HPR',  count: 4, rootChord: 12.0, tipChord: 6.0, span: 8.0, thickness: 0.32, sweepLength: 5.0, zOffset: 56.0, material: 'glossy_white' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button', name: 'Aluminum Rail Button',        mass: 3.0, zOffset: 25.0 },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Motor Retainer', name: 'AeroTech RMS Retainer',   mass: 8.0, zOffset: 68.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'HPR Mount',  name: 'AeroTech H180-14W',          ...MOTOR_CATALOGUE['H180-14W'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  8. NANO-SAT LAUNCHER  (Science payload, GPS, C-class)
  //  Multi-bay rocket for CanSat or school experiment
  // ────────────────────────────────────────────────────────────
  {
    id: 'nanosat-launcher',
    rocketCode: 'SAT-NANO-E12',
    name: 'NanoSat Launcher',
    description: 'Science payload rocket for CanSat competitions. Dual payload bays (altimeter + GPS), high-viz parachute, E12-6 motor.',
    tags: ['Science', 'Payload', 'CanSat', 'E-class'],
    thumbnail: '🛰️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'NC-55 Long Ogive',           radius: 1.68, length: 14.5, shape: 'Ogive', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'GPS Bay',     name: 'GPS Tracker Bay',            radius: 1.68, length: 10.0, wallThickness: 0.10, material: 'polished_aluminum', extraMass: 35 },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Experiment Bay', name: 'CanSat Experiment Bay',   radius: 1.68, length: 18.0, wallThickness: 0.10, material: 'cardboard_kraft',   extraMass: 120 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'High-Viz Parachute 60 cm',  diameter: 60.0, mass: 20.0, color: '#ff00d4', zOffset: 8.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-55',       name: 'Estes BT-55 Long',           radius: 1.68, length: 91.4, wallThickness: 0.10, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Balsa', name: 'Estes BT-55 4-Fin Set',     count: 4, rootChord: 7.5, tipChord: 3.5, span: 5.0, thickness: 0.32, sweepLength: 2.5, zOffset: 78.0, material: 'balsa_wood' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Shock Cord',  name: 'Kevlar Shock Cord 120cm',    mass: 10.0, zOffset: 20.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Motor Tube', name: 'Estes E12-6 Motor Mount',   ...MOTOR_CATALOGUE['E12-6'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  9. KESTREL CF  (Dual-deploy HPR, H-class Cesaroni)
  //  Carbon fiber everywhere, dual recovery, CTI H170
  // ────────────────────────────────────────────────────────────
  {
    id: 'kestrel-cf',
    rocketCode: 'CF-KESTREL-H170',
    name: 'Kestrel CF',
    description: 'Full carbon fiber dual-deploy HPR. LOC 4" CF airframe, CF nose, CTI H170 White Thunder. Dual chute deployment. ~900m apogee.',
    tags: ['HPR', 'Cesaroni', 'H-class', 'Carbon Fiber', 'Dual-Deploy'],
    thumbnail: '🦅',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'Carbon Fiber Ogive HPR',    radius: 3.8,  length: 22.0, shape: 'Ogive', material: 'carbon_fiber' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Avionics Bay', name: 'Avionics Bay',             radius: 3.8,  length: 15.0, wallThickness: 0.15, material: 'polished_aluminum', extraMass: 40 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Drogue',      name: 'Drogue 12" FruityChutes',   diameter: 30.5, mass: 18.0, zOffset: 6.0 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'FruityChutes 36" Iris Ultra', diameter: 91.4, mass: 78.0, zOffset: 12.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube', name: 'LOC 4" Carbon Fiber Tube',  radius: 5.08, length: 91.0, wallThickness: 0.15, material: 'carbon_fiber' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '3-Fin CF',    name: 'Carbon Fiber 3-Fin Ultra',  count: 3, rootChord: 14.0, tipChord: 7.0, span: 9.0, thickness: 0.20, sweepLength: 6.0, zOffset: 74.0, material: 'carbon_fiber' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button', name: 'Aluminum Rail Button',       mass: 3.0, zOffset: 30.0 },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Motor Retainer', name: 'AeroTech RMS Retainer',  mass: 8.0, zOffset: 88.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'CTI HPR Mount', name: 'Cesaroni H170 Pro-38',  ...MOTOR_CATALOGUE['CTI-H170'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  10. TITAN I  (Ultra-HPR Level 2, Cesaroni I285)
  //  Maximum performance build — I-class CTI
  // ────────────────────────────────────────────────────────────
  {
    id: 'titan-i',
    rocketCode: 'HPR-TITAN-I285',
    name: 'Titan I',
    description: 'Level 2 HPR beast. 4" MadCow G10 airframe with Cesaroni I285 White Thunder. Dual-deploy, GPS tracking, rail buttons. ~2000m+ apogee.',
    tags: ['HPR', 'Cesaroni', 'I-class', 'Level-2', 'Ultra'],
    thumbnail: '🌍',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',       name: 'MadCow 4" Fiberglass Ogive', radius: 5.08, length: 26.0, shape: 'Ogive', material: 'polished_aluminum' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'GPS Bay',     name: 'GPS Tracker Bay',            radius: 5.08, length: 10.0, wallThickness: 0.20, material: 'polished_aluminum', extraMass: 35 },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Avionics Bay', name: 'Avionics Bay',              radius: 5.08, length: 15.0, wallThickness: 0.20, material: 'polished_aluminum', extraMass: 40 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Drogue',      name: 'Drogue 12" FruityChutes',   diameter: 30.5, mass: 18.0, zOffset: 6.0 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',   name: 'Rocketman 48" HPR Chute',   diameter: 121.9, mass: 115.0, zOffset: 12.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Glass Tube',  name: 'MadCow 4" G10 Fiberglass',  radius: 5.08, length: 91.0, wallThickness: 0.20, material: 'glossy_white' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin G10',   name: 'G10 Fiberglass 4-Fin HPR',  count: 4, rootChord: 12.0, tipChord: 6.0, span: 8.0, thickness: 0.32, sweepLength: 5.0, zOffset: 76.0, material: 'glossy_white' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button', name: 'Aluminum Rail Button',       mass: 3.0, zOffset: 35.0 },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button', name: 'Aluminum Rail Button',       mass: 3.0, zOffset: 75.0 },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Nose Weight', name: 'Lead Nose Weight 40g',       mass: 40.0, zOffset: 0.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'CTI HPR Mount', name: 'Cesaroni I285 Pro-38',  ...MOTOR_CATALOGUE['CTI-I285'] },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  11. FALCON 9 BLOCK 5  (SpaceX Orbital Workhorse)
  // ────────────────────────────────────────────────────────────
  {
    id: 'falcon-9',
    rocketCode: 'SPX-F9-B5',
    name: 'Falcon 9 Block 5',
    description: 'SpaceX orbital class rocket. White carbon composite airframe, black carbon interstage, 4 titanium grid fins, landing legs, and Octaweb 9-Merlin engine cluster.',
    tags: ['SpaceX', 'Orbital', 'Grid-Fins', 'Octaweb', 'Heavy'],
    thumbnail: '🦅',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',         name: 'Falcon 9 Payload Fairing',   radius: 2.6,  length: 14.0, shape: 'Ogive', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Satellite Stack', name: 'Starlink Satellite Stack',  radius: 2.6,  length: 12.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 60 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Drogue',        name: 'Supersonic Grid Drogue',     diameter: 30.5, mass: 18.0, zOffset: 6.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube',   name: 'Stage 2 Vacuum Airframe',    radius: 2.6,  length: 22.0, wallThickness: 0.15, material: 'glossy_white' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube',   name: 'Carbon Interstage (Black)',  radius: 2.6,  length: 12.0, wallThickness: 0.18, material: 'carbon_fiber' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: 'Grid Fins',     name: 'SpaceX Titanium Grid Fins',  count: 4, rootChord: 4.0, tipChord: 4.0, span: 3.8, thickness: 0.25, sweepLength: 0.0, zOffset: 46.0, material: 'titanium_grid' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube',   name: 'Falcon 9 Booster Core Stage', radius: 2.6, length: 65.0, wallThickness: 0.15, material: 'glossy_white' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: 'Landing Legs',  name: 'Falcon 9 Deployable Legs',   count: 4, rootChord: 8.0, tipChord: 2.0, span: 5.5, thickness: 0.35, sweepLength: 5.0, zOffset: 104.0, material: 'carbon_fiber' },
      { id: uid('HARDWARE'),    category: 'HARDWARE',   type: 'Rail Button',   name: 'Launch Guide Buttons',       mass: 4.0, zOffset: 60.0 },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Octaweb Mount', name: 'Octaweb 9-Merlin 1D Cluster', ...MOTOR_CATALOGUE['CTI-I285'], clusterCount: 9 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  12. STARSHIP & SUPER HEAVY  (SpaceX Mars Vehicle)
  // ────────────────────────────────────────────────────────────
  {
    id: 'starship',
    rocketCode: 'SPX-STAR-S28',
    name: 'Starship & Super Heavy',
    description: 'Fully reusable stainless steel interplanetary transport. Mirror-polished stainless steel 304L, forward aerodynamic flaps, aft body flaps, heat shield ceramic tiles, 33 Raptor cluster.',
    tags: ['SpaceX', 'Mars', 'Stainless Steel', 'Starship', 'Super Heavy'],
    thumbnail: '✨',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',        name: 'Starship Stainless Steel Nose', radius: 4.5, length: 18.0, shape: 'Ogive', material: 'stainless_steel' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: 'Forward Flaps', name: 'Starship Forward Flaps',      count: 2, rootChord: 6.0, tipChord: 3.0, span: 5.5, thickness: 0.35, sweepLength: 2.5, zOffset: 10.0, material: 'stainless_steel' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Crew Cabin',    name: 'Starship Cargo & Crew Bay',   radius: 4.5, length: 22.0, wallThickness: 0.20, material: 'stainless_steel', extraMass: 90 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Steel Tank',    name: 'Starship Methane Header Tank', radius: 4.5, length: 32.0, wallThickness: 0.20, material: 'stainless_steel' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: 'Aft Flaps',     name: 'Starship Aft Body Flaps',     count: 2, rootChord: 9.0, tipChord: 4.5, span: 7.0, thickness: 0.40, sweepLength: 4.5, zOffset: 62.0, material: 'heat_shield_black' },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',    name: 'Heavy Recovery Parachute',    diameter: 120.0, mass: 110.0, zOffset: 25.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Steel Tank',    name: 'Super Heavy Booster Airframe', radius: 4.5, length: 65.0, wallThickness: 0.22, material: 'stainless_steel' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Raptor Cluster', name: '33x Raptor 2 Mega Cluster', ...MOTOR_CATALOGUE['CTI-I285'], clusterCount: 33 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  13. SATURN V  (NASA Apollo Moon Rocket)
  // ────────────────────────────────────────────────────────────
  {
    id: 'saturn-v',
    rocketCode: 'NASA-SAT-V',
    name: 'Saturn V (Apollo 11)',
    description: 'The monumental NASA moon rocket. Apollo Command/Service Module with Launch Escape Tower, S-IVB third stage, S-II second stage, S-IC first stage with 5 massive F-1 rocket engines.',
    tags: ['NASA', 'Apollo', 'Moon', 'Historic', 'Saturn V'],
    thumbnail: '🌕',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Cone',          name: 'Apollo LES & Command Module', radius: 1.8, length: 16.0, shape: 'Cone', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Lunar Module',  name: 'Apollo Lunar Lander Adapter', radius: 3.5, length: 18.0, wallThickness: 0.15, material: 'metallic_gold', extraMass: 95 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',     name: 'Apollo Triple Parachute Pack', diameter: 91.4, mass: 70.0, zOffset: 8.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-80',         name: 'S-IVB Third Stage Segment',   radius: 3.5, length: 28.0, wallThickness: 0.15, material: 'glossy_white' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Glass Tube',    name: 'S-II Second Stage Segment',   radius: 4.8, length: 35.0, wallThickness: 0.20, material: 'glossy_white' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Glass Tube',    name: 'S-IC First Stage Mega Booster', radius: 4.8, length: 55.0, wallThickness: 0.22, material: 'glossy_white' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Heavy',   name: 'Saturn V S-IC Stabilizer Fins', count: 4, rootChord: 12.0, tipChord: 4.0, span: 7.5, thickness: 0.40, sweepLength: 6.0, zOffset: 124.0, material: 'glossy_white' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'F1 Cluster',    name: '5x F-1 Heavy Rocket Engines', ...MOTOR_CATALOGUE['CTI-I285'], clusterCount: 5 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  14. SPACE SHUTTLE STS  (NASA Space Transportation System)
  // ────────────────────────────────────────────────────────────
  {
    id: 'space-shuttle',
    rocketCode: 'NASA-STS-OV104',
    name: 'Space Shuttle Stack',
    description: 'Iconic NASA winged orbiter stack. External propellant tank in deep orange spray-on foam, delta wings with black ceramic heat shield tiles, and high-thrust solid rocket booster system.',
    tags: ['NASA', 'Shuttle', 'Orbiter', 'Delta-Wing', 'STS'],
    thumbnail: '🛰️',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',         name: 'External Tank Aerodynamic Tip', radius: 4.0, length: 14.0, shape: 'Ogive', material: 'nasa_foam_orange' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Spacelab Bay',  name: 'Orbiter Spacelab Cargo Bay',  radius: 4.0, length: 25.0, wallThickness: 0.20, material: 'glossy_white', extraMass: 85 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',     name: 'SRB Recovery Parachute Pack', diameter: 75.0, mass: 65.0, zOffset: 12.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Orange Tank',   name: 'STS External Propellant Tank', radius: 4.0, length: 55.0, wallThickness: 0.20, material: 'nasa_foam_orange' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: 'Delta Wings',   name: 'Orbiter Delta Wings & Rudder', count: 3, rootChord: 16.0, tipChord: 3.5, span: 9.5, thickness: 0.40, sweepLength: 11.0, zOffset: 68.0, material: 'heat_shield_black' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'SSME + SRB',   name: '3x RS-25 SSME + Twin SRB',    ...MOTOR_CATALOGUE['H238-14T'], clusterCount: 3 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  15. ARTEMIS SLS  (NASA Deep Space Rocket)
  // ────────────────────────────────────────────────────────────
  {
    id: 'artemis-sls',
    rocketCode: 'NASA-SLS-BLK1',
    name: 'Artemis SLS Block 1',
    description: 'NASA flagship deep space launcher for the Artemis lunar missions. Distinctive orange insulation core stage, twin 5-segment solid rocket boosters, Orion spacecraft with launch abort system.',
    tags: ['NASA', 'Artemis', 'SLS', 'Deep Space', 'Lunar'],
    thumbnail: '🚀',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Cone',          name: 'Orion Launch Abort System',   radius: 2.5, length: 15.0, shape: 'Cone', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Orion Module',  name: 'Orion European Service Module', radius: 3.8, length: 18.0, wallThickness: 0.15, material: 'glossy_white', extraMass: 70 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',     name: 'Orion Main Parachutes',       diameter: 80.0, mass: 60.0, zOffset: 10.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Orange Tank',   name: 'SLS Core Stage Orange Tank',  radius: 3.8, length: 65.0, wallThickness: 0.20, material: 'nasa_foam_orange' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Booster', name: 'Twin SRB Aft Stabilizer Fins', count: 4, rootChord: 8.0, tipChord: 2.5, span: 4.5, thickness: 0.35, sweepLength: 3.5, zOffset: 85.0, material: 'glossy_white' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'RS-25 Quad',   name: '4x RS-25 Core Stage Engines', ...MOTOR_CATALOGUE['H180-14W'], clusterCount: 4 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  16. ELECTRON  (Rocket Lab 3D-Printed Carbon Rocket)
  // ────────────────────────────────────────────────────────────
  {
    id: 'electron',
    rocketCode: 'RL-ELEC-17',
    name: 'Rocket Lab Electron',
    description: 'Ultra-sleek orbital launcher. 100% advanced carbon fiber composite airframe, 3D-printed Rutherford electric-pump engines, kick stage satellite dispenser. Low mass, high agility.',
    tags: ['Rocket Lab', 'Carbon Fiber', 'Orbital', 'Small-Sat', 'Electric'],
    thumbnail: '⚡',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',         name: 'Electron Carbon Fairing',     radius: 1.2, length: 9.0, shape: 'Ogive', material: 'carbon_fiber' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'CubeSat Dispenser', name: 'Curie Kick Stage & Satellites', radius: 1.2, length: 10.0, wallThickness: 0.10, material: 'carbon_fiber', extraMass: 30 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',     name: 'Stage 1 Recovery Chute',      diameter: 45.7, mass: 25.0, zOffset: 6.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube',   name: 'Electron Stage 2 Composite',  radius: 1.2, length: 24.0, wallThickness: 0.10, material: 'carbon_fiber' },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'Carbon Tube',   name: 'Electron Stage 1 Booster',    radius: 1.2, length: 52.0, wallThickness: 0.12, material: 'carbon_fiber' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Strakes', name: 'Hypersonic Aft Strakes',      count: 4, rootChord: 5.0, tipChord: 1.5, span: 2.8, thickness: 0.18, sweepLength: 2.5, zOffset: 80.0, material: 'carbon_fiber' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Rutherford 9x', name: '9x Rutherford 3D-Printed Cluster', ...MOTOR_CATALOGUE['G80-4T'], clusterCount: 9 },
    ],
  },

  // ────────────────────────────────────────────────────────────
  //  17. V-2 BALLISTIC PIONEER  (Historical Liquid Rocket)
  // ────────────────────────────────────────────────────────────
  {
    id: 'v2-rocket',
    rocketCode: 'HIST-V2-A4',
    name: 'V-2 Historic Pioneer',
    description: 'Historical aerodynamic pioneer. Large parabolic tangent ogive, flared aft cruciform stabilization fins, alcohol-liquid oxygen rocket engine with graphite jet steering vanes.',
    tags: ['Historic', 'Ballistic', 'Cruciform', 'Pioneer'],
    thumbnail: '🚀',
    assembly: [
      { id: uid('NOSE_CONE'),   category: 'NOSE_CONE',  type: 'Ogive',         name: 'V-2 Parabolic Ogive Nose',    radius: 1.8, length: 15.0, shape: 'Ogive', material: 'glossy_white' },
      { id: uid('PAYLOAD'),     category: 'PAYLOAD',    type: 'Avionics Bay',  name: 'Gyroscopic Guidance Bay',     radius: 1.8, length: 10.0, wallThickness: 0.12, material: 'cardboard_kraft', extraMass: 35 },
      { id: uid('RECOVERY'),    category: 'RECOVERY',   type: 'Parachute',     name: 'Historic Recovery Parachute', diameter: 50.0, mass: 20.0, zOffset: 6.0 },
      { id: uid('BODY_TUBE'),   category: 'BODY_TUBE',  type: 'BT-60',         name: 'V-2 Mid Fuselage Fuel Tank',  radius: 1.8, length: 45.0, wallThickness: 0.15, material: 'cardboard_kraft' },
      { id: uid('FIN_SET'),     category: 'FIN_SET',    type: '4-Fin Cruciform', name: 'V-2 Large Cruciform Fins',  count: 4, rootChord: 12.0, tipChord: 3.5, span: 7.0, thickness: 0.35, sweepLength: 6.5, zOffset: 48.0, material: 'balsa_wood' },
      { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'Liquid Engine', name: 'V-2 High-Thrust Liquid Engine', ...MOTOR_CATALOGUE['F50-4T'] },
    ],
  },
];

// ── Lookup by ID ──────────────────────────────────────────────
export const PRESET_BY_ID = Object.fromEntries(
  ROCKET_PRESETS.map(p => [p.id, p])
);
