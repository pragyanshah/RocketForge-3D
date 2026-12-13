import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRocket } from '../../context/RocketContext';
import * as THREE from 'three';
import './Components.css';

import {
  Search, Sliders, BookOpen, ArrowRight,
  Flame, Shield, Activity, Layers,
  Scale, Zap, Sparkles, ChevronRight, Info, Gauge,
  Rocket, History, Play, Box, Check, ExternalLink,
  RotateCw, Eye, EyeOff, Wrench, RefreshCw, Volume2, VolumeX,
  Compass, Award, Cpu, Disc, Target
} from 'lucide-react';

import { WEB_MATERIALS, MOTOR_CATALOGUE, getPhysicalProperties } from '../../utils/rocketPhysics';
import { ROCKET_PRESETS, PRESET_BY_ID } from '../../utils/rocketPresets';
import { ROCKET_ENCYCLOPEDIA, ROCKET_CATEGORIES, getEncyclopediaEntry } from '../../utils/rocketEncyclopedia';
import { COMPONENT_PALETTE, EXTENDED_MOTOR_CATALOGUE } from '../../utils/builderComponents';

// Category map
const CATEGORY_TABS = [
  { id: 'ALL',         label: 'All Components',  icon: '📦' },
  { id: 'NOSE_CONE',   label: 'Nose Cones',      icon: '🚀' },
  { id: 'BODY_TUBE',   label: 'Body Tubes',      icon: '🛢️' },
  { id: 'PAYLOAD',     label: 'Payloads & E-Bay',icon: '🛰️' },
  { id: 'FIN_SET',     label: 'Fin Stabilizers', icon: '🦅' },
  { id: 'MOTOR_MOUNT', label: 'Motor Mounts',    icon: '🔥' },
  { id: 'RECOVERY',    label: 'Recovery Systems',icon: '🪂' },
  { id: 'HARDWARE',    label: 'Hardware & Rings',icon: '⚙️' },
];

export const MATERIAL_SWATCH_COLORS = {
  stainless_steel: '#e6edf5',
  heat_shield_black: '#22252e',
  nasa_foam_orange: '#d35400',
  carbon_fiber: '#2a2e39',
  cardboard_kraft: '#c39b73',
  balsa_wood: '#e6d7c3',
  polished_aluminum: '#cbd5e1',
  metallic_gold: '#ffd700',
  titanium_grid: '#8a929a',
  glossy_red: '#ef4444',
  glossy_blue: '#3b82f6',
  glossy_white: '#f8fafc',
};

// ══════════════════════════════════════════════════════════════
//  VECTOR BLUEPRINT SILHOUETTE SCHEMATIC FOR COMPONENT CARDS
// ══════════════════════════════════════════════════════════════
function ComponentBlueprintSVG({ item }) {
  const cat = item.category;
  const code = (item.code || '').toUpperCase();
  const name = (item.name || '').toLowerCase();
  const type = (item.type || '').toLowerCase();
  const shape = (item.shape || '').toLowerCase();
  const mat = item.material || '';

  const gridDef = (
    <defs>
      <pattern id={`bp-grid-${item.id || item.code || Math.random().toString(36).slice(2, 6)}`} width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0, 229, 255, 0.08)" strokeWidth="0.5" />
      </pattern>
      <linearGradient id="chrome-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="50%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffd700" />
        <stop offset="50%" stopColor="#fff3a8" />
        <stop offset="100%" stopColor="#b8860b" />
      </linearGradient>
      <linearGradient id="foam-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#b44500" />
        <stop offset="50%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#b44500" />
      </linearGradient>
      <linearGradient id="kraft-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#a37648" />
        <stop offset="50%" stopColor="#c39b73" />
        <stop offset="100%" stopColor="#8d6238" />
      </linearGradient>
      <linearGradient id="blue-rms-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="50%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
      <radialGradient id="nozzle-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="40%" stopColor="#ff7b00" />
        <stop offset="100%" stopColor="#ff0044" />
      </radialGradient>
    </defs>
  );

  let graphicContent = null;

  if (cat === 'NOSE_CONE') {
    if (code === 'NASA-AP11-LES' || name.includes('apollo') || name.includes('escape')) {
      graphicContent = (
        <g>
          <polygon points="62,70 98,70 86,52 74,52" fill="#e2e8f0" stroke="#00e5ff" strokeWidth="1" />
          <line x1="62" y1="70" x2="98" y2="70" stroke="#38bdf8" strokeWidth="2" />
          <line x1="75" y1="52" x2="77" y2="28" stroke="#ef4444" strokeWidth="1.5" />
          <line x1="85" y1="52" x2="83" y2="28" stroke="#ef4444" strokeWidth="1.5" />
          <line x1="75" y1="46" x2="84" y2="40" stroke="#ef4444" strokeWidth="0.8" />
          <line x1="85" y1="46" x2="76" y2="40" stroke="#ef4444" strokeWidth="0.8" />
          <line x1="76" y1="38" x2="84" y2="32" stroke="#ef4444" strokeWidth="0.8" />
          <rect x="77" y="16" width="6" height="12" rx="1" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="0.8" />
          <polygon points="75,28 77,25 77,28" fill="#ff7b00" />
          <polygon points="85,28 83,25 83,28" fill="#ff7b00" />
          <line x1="80" y1="16" x2="80" y2="8" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="80" cy="8" r="1.5" fill="#00e5ff" />
        </g>
      );
    } else if (code === 'SPX-SS-NOSE' || name.includes('starship')) {
      graphicContent = (
        <g>
          <path d="M 64,68 C 64,44 74,22 80,14 L 80,68 Z" fill="#18181d" stroke="#334155" strokeWidth="1" />
          <path d="M 80,14 C 86,22 96,44 96,68 L 80,68 Z" fill="url(#chrome-grad)" stroke="#94a3b8" strokeWidth="1" />
          <rect x="67" y="68" width="26" height="6" fill="#334155" stroke="#475569" strokeWidth="0.8" />
          <polygon points="55,52 64,56 64,66 55,68" fill="#18181d" stroke="#00e5ff" strokeWidth="0.8" />
          <polygon points="105,52 96,56 96,66 105,68" fill="url(#chrome-grad)" stroke="#00e5ff" strokeWidth="0.8" />
          <circle cx="64" cy="61" r="1.5" fill="#00e5ff" />
          <circle cx="96" cy="61" r="1.5" fill="#00e5ff" />
        </g>
      );
    } else if (code === 'SPX-F9-PLF' || name.includes('fairing')) {
      graphicContent = (
        <g>
          <path d="M 66,68 C 66,42 75,20 80,14 C 85,20 94,42 94,68 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="80" y1="14" x2="80" y2="68" stroke="#00e5ff" strokeWidth="1" strokeDasharray="3,2" />
          <rect x="69" y="68" width="22" height="6" fill="#334155" />
          <circle cx="80" cy="46" r="3" fill="#0284c7" />
        </g>
      );
    } else if (code === 'NASA-STS-ET' || mat === 'nasa_foam_orange') {
      graphicContent = (
        <g>
          <path d="M 64,68 C 64,40 74,18 80,12 C 86,18 96,40 96,68 Z" fill="url(#foam-grad)" stroke="#ea580c" strokeWidth="1" />
          <rect x="68" y="68" width="24" height="6" fill="#7c2d12" />
          <line x1="91" y1="28" x2="91" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="80" y1="12" x2="80" y2="6" stroke="#94a3b8" strokeWidth="1" />
        </g>
      );
    } else if (shape === 'ogive') {
      const isCarbon = mat === 'carbon_fiber';
      graphicContent = (
        <g>
          <path
            d="M 66,68 C 66,40 74,20 80,14 C 86,20 94,40 94,68 Z"
            fill={isCarbon ? '#1e293b' : (mat === 'polished_aluminum' ? 'url(#chrome-grad)' : '#f8fafc')}
            stroke="#00e5ff"
            strokeWidth="1"
          />
          <rect x="69" y="68" width="22" height="7" rx="1" fill="#334155" stroke="#64748b" strokeWidth="0.8" />
          <line x1="80" y1="14" x2="80" y2="68" stroke="rgba(0, 229, 255, 0.4)" strokeWidth="0.8" strokeDasharray="2,2" />
          <circle cx="80" cy="14" r="1.5" fill="#00e5ff" />
        </g>
      );
    } else {
      graphicContent = (
        <g>
          <polygon points="66,68 80,16 94,68" fill={mat === 'polished_aluminum' ? 'url(#chrome-grad)' : '#f8fafc'} stroke="#00e5ff" strokeWidth="1" />
          <rect x="69" y="68" width="22" height="7" rx="1" fill="#334155" stroke="#64748b" strokeWidth="0.8" />
          <line x1="80" y1="16" x2="80" y2="68" stroke="rgba(0, 229, 255, 0.4)" strokeWidth="0.8" strokeDasharray="2,2" />
          <circle cx="80" cy="16" r="1.5" fill="#00e5ff" />
        </g>
      );
    }
  } else if (cat === 'BODY_TUBE') {
    if (code.includes('SPX-STAR') || code.includes('SPX-SH')) {
      graphicContent = (
        <g>
          <rect x="58" y="14" width="44" height="52" rx="3" fill="url(#chrome-grad)" stroke="#94a3b8" strokeWidth="1" />
          <line x1="58" y1="24" x2="102" y2="24" stroke="#475569" strokeWidth="1" />
          <line x1="58" y1="36" x2="102" y2="36" stroke="#475569" strokeWidth="1" />
          <line x1="58" y1="48" x2="102" y2="48" stroke="#475569" strokeWidth="1" />
          <line x1="58" y1="58" x2="102" y2="58" stroke="#475569" strokeWidth="1" />
          <rect x="62" y="14" width="3" height="52" fill="#334155" />
        </g>
      );
    } else if (code.includes('SPX-F9')) {
      graphicContent = (
        <g>
          <rect x="64" y="14" width="32" height="52" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="64" y="14" width="32" height="10" fill="#18181d" stroke="#334155" strokeWidth="0.8" />
          <rect x="68" y="14" width="3" height="52" fill="#18181d" />
          <circle cx="64" cy="28" r="2" fill="#475569" />
          <circle cx="96" cy="28" r="2" fill="#475569" />
        </g>
      );
    } else if (code.includes('NASA-SLS') || code.includes('NASA-STS') || mat === 'nasa_foam_orange') {
      graphicContent = (
        <g>
          <rect x="60" y="14" width="40" height="52" rx="2" fill="url(#foam-grad)" stroke="#ea580c" strokeWidth="1" />
          <rect x="60" y="28" width="40" height="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1="94" y1="14" x2="94" y2="66" stroke="#f1f5f9" strokeWidth="2" />
        </g>
      );
    } else if (code.includes('NASA-SIC')) {
      graphicContent = (
        <g>
          <rect x="56" y="14" width="48" height="52" rx="2" fill="#f8fafc" stroke="#334155" strokeWidth="1" />
          <rect x="56" y="14" width="24" height="26" fill="#18181d" />
          <rect x="80" y="40" width="24" height="26" fill="#18181d" />
          <polygon points="56,60 52,66 56,66" fill="#cbd5e1" />
          <polygon points="104,60 108,66 104,66" fill="#cbd5e1" />
        </g>
      );
    } else if (mat === 'carbon_fiber') {
      graphicContent = (
        <g>
          <rect x="64" y="14" width="32" height="52" rx="2" fill="#1e293b" stroke="#00e5ff" strokeWidth="1" />
          <line x1="64" y1="24" x2="74" y2="14" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
          <line x1="64" y1="38" x2="88" y2="14" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
          <line x1="64" y1="52" x2="96" y2="20" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
          <line x1="64" y1="66" x2="96" y2="34" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
          <rect x="62" y="14" width="36" height="3" fill="#94a3b8" />
          <rect x="62" y="63" width="36" height="3" fill="#94a3b8" />
        </g>
      );
    } else if (mat === 'polished_aluminum') {
      graphicContent = (
        <g>
          <rect x="64" y="14" width="32" height="52" rx="2" fill="url(#chrome-grad)" stroke="#94a3b8" strokeWidth="1" />
          <rect x="62" y="14" width="36" height="3" fill="#cbd5e1" />
          <rect x="62" y="63" width="36" height="3" fill="#cbd5e1" />
        </g>
      );
    } else {
      const r = item.radius || 1.24;
      const w = Math.min(48, Math.max(20, r * 14));
      const x = 80 - w / 2;
      graphicContent = (
        <g>
          <rect x={x} y="14" width={w} height="52" rx="2" fill="url(#kraft-grad)" stroke="#8d6238" strokeWidth="1" />
          <line x1={x} y1="20" x2={x + w} y2="32" stroke="rgba(0,0,0,0.25)" strokeWidth="1" strokeDasharray="3,1" />
          <line x1={x} y1="36" x2={x + w} y2="48" stroke="rgba(0,0,0,0.25)" strokeWidth="1" strokeDasharray="3,1" />
          <line x1={x} y1="52" x2={x + w} y2="64" stroke="rgba(0,0,0,0.25)" strokeWidth="1" strokeDasharray="3,1" />
          <text x="80" y="42" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="bold" fontFamily="monospace">
            {item.type || 'BT-50'}
          </text>
        </g>
      );
    }
  } else if (cat === 'PAYLOAD') {
    if (code === 'SPX-STR-12') {
      graphicContent = (
        <g>
          <rect x="66" y="24" width="28" height="34" rx="2" fill="url(#chrome-grad)" stroke="#00e5ff" strokeWidth="1" />
          <rect x="94" y="28" width="36" height="26" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="1" />
          <line x1="106" y1="28" x2="106" y2="54" stroke="#00e5ff" strokeWidth="0.6" />
          <line x1="118" y1="28" x2="118" y2="54" stroke="#00e5ff" strokeWidth="0.6" />
          <line x1="94" y1="41" x2="130" y2="41" stroke="#00e5ff" strokeWidth="0.6" />
        </g>
      );
    } else if (code.includes('CAM')) {
      graphicContent = (
        <g>
          <rect x="64" y="16" width="32" height="48" rx="3" fill="#1e293b" stroke="#00e5ff" strokeWidth="1" />
          <circle cx="80" cy="40" r="12" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="80" cy="40" r="7" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
          <circle cx="78" cy="38" r="2.5" fill="#ffffff" opacity="0.8" />
        </g>
      );
    } else if (code.includes('CANSAT') || code.includes('SCI')) {
      graphicContent = (
        <g>
          <rect x="34" y="30" width="26" height="20" fill="#1e3a8a" stroke="#00e5ff" strokeWidth="0.8" />
          <rect x="100" y="30" width="26" height="20" fill="#1e3a8a" stroke="#00e5ff" strokeWidth="0.8" />
          <rect x="64" y="20" width="32" height="40" rx="2" fill="url(#gold-grad)" stroke="#b8860b" strokeWidth="1" />
          <line x1="80" y1="20" x2="80" y2="8" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="80" cy="8" r="1.5" fill="#ef4444" />
        </g>
      );
    } else {
      graphicContent = (
        <g>
          <rect x="64" y="16" width="32" height="48" rx="2" fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="1.2" />
          <rect x="73" y="30" width="14" height="14" fill="#0f172a" stroke="#10b981" strokeWidth="0.8" />
          <circle cx="76" cy="34" r="1" fill="#10b981" />
          <line x1="68" y1="22" x2="73" y2="30" stroke="#10b981" strokeWidth="0.8" />
          <line x1="92" y1="22" x2="87" y2="30" stroke="#10b981" strokeWidth="0.8" />
          <line x1="73" y1="44" x2="68" y2="54" stroke="#10b981" strokeWidth="0.8" />
          <line x1="87" y1="44" x2="92" y2="54" stroke="#10b981" strokeWidth="0.8" />
          <circle cx="75" cy="56" r="1.5" fill="#ef4444" />
          <circle cx="85" cy="56" r="1.5" fill="#10b981" />
        </g>
      );
    }
  } else if (cat === 'FIN_SET') {
    if (code === 'SPX-FIN-GRID4' || name.includes('grid')) {
      graphicContent = (
        <g>
          <rect x="60" y="16" width="40" height="48" rx="2" fill="rgba(148, 163, 184, 0.25)" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="70" y1="16" x2="70" y2="64" stroke="#94a3b8" strokeWidth="1" />
          <line x1="80" y1="16" x2="80" y2="64" stroke="#94a3b8" strokeWidth="1" />
          <line x1="90" y1="16" x2="90" y2="64" stroke="#94a3b8" strokeWidth="1" />
          <line x1="60" y1="28" x2="100" y2="28" stroke="#94a3b8" strokeWidth="1" />
          <line x1="60" y1="40" x2="100" y2="40" stroke="#94a3b8" strokeWidth="1" />
          <line x1="60" y1="52" x2="100" y2="52" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="80" cy="67" r="3" fill="#00e5ff" />
        </g>
      );
    } else if (code.includes('SS-FWD') || code.includes('SS-AFT') || name.includes('flap')) {
      graphicContent = (
        <g>
          <polygon points="56,22 84,16 84,64 56,58" fill="#18181d" stroke="#00e5ff" strokeWidth="1.2" />
          <polygon points="104,22 76,16 76,64 104,58" fill="url(#chrome-grad)" stroke="#00e5ff" strokeWidth="1.2" />
          <rect x="78" y="18" width="4" height="44" fill="#64748b" />
          <circle cx="80" cy="24" r="2" fill="#00e5ff" />
          <circle cx="80" cy="56" r="2" fill="#00e5ff" />
        </g>
      );
    } else if (code.includes('LEGS')) {
      graphicContent = (
        <g>
          <line x1="60" y1="68" x2="80" y2="16" stroke="#1e293b" strokeWidth="3" />
          <line x1="100" y1="68" x2="80" y2="16" stroke="#1e293b" strokeWidth="3" />
          <line x1="80" y1="16" x2="80" y2="54" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="80" cy="16" r="3" fill="#00e5ff" />
          <rect x="56" y="66" width="10" height="3" fill="#64748b" />
          <rect x="94" y="66" width="10" height="3" fill="#64748b" />
        </g>
      );
    } else if (type.includes('delta')) {
      graphicContent = (
        <g>
          <polygon points="68,68 80,18 108,68" fill={mat === 'carbon_fiber' ? '#1e293b' : '#f8fafc'} stroke="#00e5ff" strokeWidth="1.2" />
          <line x1="68" y1="68" x2="108" y2="68" stroke="#38bdf8" strokeWidth="2" />
        </g>
      );
    } else {
      const finMatColor = mat === 'carbon_fiber' ? '#1e293b' : (mat === 'balsa_wood' ? '#e6d7c3' : '#f8fafc');
      graphicContent = (
        <g>
          <rect x="76" y="14" width="8" height="52" fill="#334155" />
          <polygon points="76,64 76,28 50,42 50,64" fill={finMatColor} stroke="#00e5ff" strokeWidth="1" />
          <polygon points="84,64 84,28 110,42 110,64" fill={finMatColor} stroke="#00e5ff" strokeWidth="1" />
        </g>
      );
    }
  } else if (cat === 'MOTOR_MOUNT') {
    const cluster = item.clusterCount || 1;
    if (cluster === 9) {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="28" fill="#1e293b" stroke="#00e5ff" strokeWidth="1.2" />
          <circle cx="80" cy="40" r="5" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="0.8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
            const ang = (i / 8) * Math.PI * 2;
            const x = 80 + Math.cos(ang) * 18;
            const y = 40 + Math.sin(ang) * 18;
            return <circle key={i} cx={x} cy={y} r="4.5" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="0.8" />;
          })}
        </g>
      );
    } else if (cluster === 33) {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="30" fill="#0f172a" stroke="#00e5ff" strokeWidth="1.5" />
          <circle cx="80" cy="40" r="21" fill="none" stroke="rgba(0, 229, 255, 0.3)" strokeDasharray="2,2" />
          {[0, 1, 2].map(i => {
            const a = (i / 3) * Math.PI * 2;
            return <circle key={`c-${i}`} cx={80 + Math.cos(a) * 6} cy={40 + Math.sin(a) * 6} r="2.8" fill="url(#nozzle-glow)" />;
          })}
          {[...Array(10)].map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <circle key={`m-${i}`} cx={80 + Math.cos(a) * 13} cy={40 + Math.sin(a) * 13} r="2.2" fill="url(#nozzle-glow)" />;
          })}
          {[...Array(20)].map((_, i) => {
            const a = (i / 20) * Math.PI * 2;
            return <circle key={`o-${i}`} cx={80 + Math.cos(a) * 23} cy={40 + Math.sin(a) * 23} r="2" fill="url(#nozzle-glow)" />;
          })}
        </g>
      );
    } else if (cluster === 5) {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="28" fill="#1e293b" stroke="#00e5ff" strokeWidth="1" />
          <circle cx="80" cy="40" r="7" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="62" cy="40" r="7" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="98" cy="40" r="7" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="80" cy="22" r="7" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="80" cy="58" r="7" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
        </g>
      );
    } else if (cluster === 3) {
      graphicContent = (
        <g>
          <polygon points="80,18 64,52 96,52" fill="#1e293b" stroke="#00e5ff" strokeWidth="1" />
          <circle cx="80" cy="26" r="6" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="70" cy="46" r="6" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="90" cy="46" r="6" fill="url(#nozzle-glow)" stroke="#f8fafc" strokeWidth="1" />
        </g>
      );
    } else if (code.includes('CTI')) {
      graphicContent = (
        <g>
          <rect x="71" y="16" width="18" height="42" rx="2" fill="url(#gold-grad)" stroke="#b8860b" strokeWidth="1" />
          <rect x="69" y="16" width="22" height="4" fill="#18181d" />
          <polygon points="73,58 87,58 91,68 69,68" fill="#475569" stroke="#94a3b8" strokeWidth="0.8" />
          <circle cx="80" cy="68" r="4" fill="url(#nozzle-glow)" />
        </g>
      );
    } else if (code.includes('AT-') || (item.thrust && item.thrust > 30)) {
      graphicContent = (
        <g>
          <rect x="71" y="16" width="18" height="42" rx="2" fill="url(#blue-rms-grad)" stroke="#60a5fa" strokeWidth="1" />
          <rect x="69" y="16" width="22" height="4" fill="url(#gold-grad)" />
          <polygon points="73,58 87,58 91,68 69,68" fill="#64748b" stroke="#cbd5e1" strokeWidth="0.8" />
          <circle cx="80" cy="68" r="4" fill="url(#nozzle-glow)" />
        </g>
      );
    } else {
      graphicContent = (
        <g>
          <rect x="72" y="18" width="16" height="40" rx="1" fill="url(#kraft-grad)" stroke="#8d6238" strokeWidth="1" />
          <rect x="72" y="28" width="16" height="14" fill="#f8fafc" />
          <text x="80" y="38" textAnchor="middle" fill="#dc2626" fontSize="7" fontWeight="bold" fontFamily="monospace">
            {code.slice(0, 4) || 'C6-5'}
          </text>
          <polygon points="74,58 86,58 89,68 71,68" fill="#78716c" stroke="#44403c" strokeWidth="0.8" />
          <circle cx="80" cy="68" r="3.5" fill="url(#nozzle-glow)" />
        </g>
      );
    }
  } else if (cat === 'RECOVERY') {
    if (type.includes('streamer')) {
      graphicContent = (
        <g>
          <polyline
            points="70,16 90,26 70,36 90,46 70,56 90,66"
            fill="none"
            stroke="url(#chrome-grad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="70" cy="16" r="3" fill="#00e5ff" />
        </g>
      );
    } else {
      const chuteColor = item.color || '#ff00d4';
      graphicContent = (
        <g>
          <path d="M 50,42 C 50,20 110,20 110,42 C 100,40 90,40 80,40 C 70,40 60,40 50,42 Z" fill={chuteColor} stroke="#ffffff" strokeWidth="1" />
          <path d="M 65,41 C 65,22 95,22 95,41 Z" fill="#ffffff" opacity="0.35" />
          <line x1="50" y1="42" x2="80" y2="68" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
          <line x1="65" y1="41" x2="80" y2="68" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
          <line x1="80" y1="40" x2="80" y2="68" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
          <line x1="95" y1="41" x2="80" y2="68" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
          <line x1="110" y1="42" x2="80" y2="68" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
          <circle cx="80" cy="68" r="2.5" fill="#ffd700" stroke="#b8860b" strokeWidth="0.8" />
        </g>
      );
    }
  } else {
    if (type.includes('centering ring')) {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="24" fill="#c39b73" stroke="#8d6238" strokeWidth="1.5" />
          <circle cx="80" cy="40" r="12" fill="#090d18" stroke="#00e5ff" strokeWidth="1.2" />
          <rect x="78" y="24" width="4" height="6" fill="#090d18" />
        </g>
      );
    } else if (type.includes('rail button')) {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="16" fill="#1e293b" stroke="#00e5ff" strokeWidth="2" />
          <circle cx="80" cy="40" r="10" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
          <polygon points="80,36 84,38 84,42 80,44 76,42 76,38" fill="#090d18" />
        </g>
      );
    } else if (type.includes('launch lug')) {
      graphicContent = (
        <g>
          <rect x="68" y="24" width="24" height="32" rx="3" fill="url(#gold-grad)" stroke="#b8860b" strokeWidth="1" />
          <ellipse cx="80" cy="24" rx="8" ry="4" fill="#090d18" stroke="#ffd700" strokeWidth="1" />
          <ellipse cx="80" cy="56" rx="8" ry="4" fill="#b8860b" stroke="#ffd700" strokeWidth="1" />
        </g>
      );
    } else {
      graphicContent = (
        <g>
          <circle cx="80" cy="40" r="20" fill="none" stroke="#00e5ff" strokeWidth="3" />
          <circle cx="80" cy="40" r="10" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3,2" />
          <circle cx="80" cy="40" r="3" fill="#f8fafc" />
        </g>
      );
    }
  }

  return (
    <svg viewBox="0 0 160 80" className="comp-blueprint-svg" preserveAspectRatio="xMidYMid meet">
      {gridDef}
      <rect width="160" height="80" fill={`url(#bp-grid-${item.id || item.code || 'card'})`} />
      <path d="M 6 12 L 6 6 L 12 6 M 154 12 L 154 6 L 148 6 M 6 68 L 6 74 L 12 74 M 154 68 L 154 74 L 148 74" fill="none" stroke="rgba(0, 229, 255, 0.3)" strokeWidth="1" />
      {graphicContent}
    </svg>
  );
}

export default function Components() {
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
    resetAssembly,
    addComponent
  } = useRocket();

  // Top level mode: 'components' (parts library) | 'fleet' (rockets dossier) | 'compare' (comparison matrix)
  const [activeCatalogMode, setActiveCatalogMode] = useState('components');

  // Component Library Filters
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [componentSearch, setComponentSearch] = useState('');
  const [inspectedComponent, setInspectedComponent] = useState(() => {
    try {
      if (COMPONENT_PALETTE && COMPONENT_PALETTE.length > 0 && COMPONENT_PALETTE[0].items && COMPONENT_PALETTE[0].items.length > 0) {
        return {
          ...COMPONENT_PALETTE[0].items[0],
          category: COMPONENT_PALETTE[0].category,
          categoryName: COMPONENT_PALETTE[0].categoryName,
        };
      }
    } catch (_) {}
    return null;
  });
  const [inspectorViewMode, setInspectorViewMode] = useState('rocket'); // 'rocket' (mounted assembly) | 'component' (isolated CAD)
  const [addedToast, setAddedToast] = useState(null);

  // Fleet Dossier State
  const initialPreset = useMemo(() => {
    const found = ROCKET_PRESETS.find(p => p.name.toLowerCase() === (rocketName || '').toLowerCase());
    return found ? found.id : 'falcon-9';
  }, [rocketName]);

  const [selectedRocketId, setSelectedRocketId] = useState(initialPreset);
  const [dossierTab, setDossierTab] = useState('specs'); // 'specs' | 'engineering' | 'history' | 'trivia'
  const [fleetFilter, setFleetFilter] = useState('all');
  const [fleetSearch, setFleetSearch] = useState('');
  const [compareId, setCompareId] = useState('starship');

  // Derived selected preset for Fleet View
  const selectedPreset = useMemo(() => {
    return ROCKET_PRESETS.find(p => p.id === selectedRocketId) || ROCKET_PRESETS[0];
  }, [selectedRocketId]);

  // Derived rocket preset for the currently inspected component
  const inspectedRocketPreset = useMemo(() => {
    if (!inspectedComponent) return ROCKET_PRESETS[0];
    if (inspectedComponent.rocketCode) {
      const byCode = ROCKET_PRESETS.find(p => p.rocketCode === inspectedComponent.rocketCode);
      if (byCode) return byCode;
    }
    const byComp = ROCKET_PRESETS.find(p => p.assembly && p.assembly.some(c => c.name === inspectedComponent.name || c.code === inspectedComponent.code));
    if (byComp) return byComp;
    return ROCKET_PRESETS[0];
  }, [inspectedComponent]);

  // 3D Viewport Controls for Fleet View
  const [turntable, setTurntable] = useState(true);
  const [hologramMode, setHologramMode] = useState(false);
  const [ghostMode, setGhostMode] = useState(false);
  const [exploded, setExploded] = useState(0);
  const [isTestFiring, setIsTestFiring] = useState(false);

  const mountRef = useRef(null);
  const compMountRef = useRef(null);
  const turntableRef = useRef(turntable);
  turntableRef.current = turntable;

  // Persistent Three.js scene instances to prevent WebGL context exhaustion
  const compSceneRef = useRef(null);
  const compRendererRef = useRef(null);
  const compCameraRef = useRef(null);
  const compGridRef = useRef(null);
  const compGroupRef = useRef(null);
  const compDisposablesRef = useRef([]);

  const fleetSceneRef = useRef(null);
  const fleetRendererRef = useRef(null);
  const fleetCameraRef = useRef(null);
  const fleetGroupRef = useRef(null);
  const fleetDisposablesRef = useRef([]);

  // Flattened component items from COMPONENT_PALETTE
  const allComponentsList = useMemo(() => {
    const items = [];
    COMPONENT_PALETTE.forEach(cat => {
      cat.items.forEach(item => {
        items.push({
          ...item,
          categoryName: cat.label,
          categoryIcon: cat.icon,
        });
      });
    });
    return items;
  }, []);

  // Filtered components
  const filteredComponents = useMemo(() => {
    return allComponentsList.filter(item => {
      const matchCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const q = componentSearch.toLowerCase().trim();
      const matchSearch = !q ||
        item.name.toLowerCase().includes(q) ||
        (item.shape && item.shape.toLowerCase().includes(q)) ||
        (item.material && item.material.toLowerCase().includes(q)) ||
        (item.motorCode && item.motorCode.toLowerCase().includes(q)) ||
        (item.type && item.type.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [allComponentsList, selectedCategory, componentSearch]);

  // Set default inspected component
  useEffect(() => {
    if (!inspectedComponent && allComponentsList.length > 0) {
      setInspectedComponent(allComponentsList[0]);
    }
  }, [allComponentsList, inspectedComponent]);

  // Selected encyclopedia entry
  const encyclopedia = useMemo(() => {
    return getEncyclopediaEntry(selectedRocketId);
  }, [selectedRocketId]);

  // Comparison encyclopedia entry
  const compareEncyclopedia = useMemo(() => {
    return getEncyclopediaEntry(compareId);
  }, [compareId]);

  // Filtered rockets for fleet mode
  const filteredFleet = useMemo(() => {
    return ROCKET_PRESETS.filter(p => {
      const entry = ROCKET_ENCYCLOPEDIA[p.id];
      const matchCat = fleetFilter === 'all' || (entry && entry.categoryGroup === fleetFilter);
      const q = fleetSearch.toLowerCase().trim();
      const matchSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (entry && entry.operator.toLowerCase().includes(q)) ||
        p.tags.some(t => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [fleetFilter, fleetSearch]);

  // Handle send to builder
  const handleSendToBuilder = (comp) => {
    if (addComponent) {
      addComponent(comp);
    }
    setAddedToast(`Added "${comp.name}" to Builder!`);
    setTimeout(() => setAddedToast(null), 3000);
    navigate('/builder');
  };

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
  //  PROCEDURAL 3D CAD GENERATOR FOR FLEET ROCKETS
  // ══════════════════════════════════════════════════════════════
  const buildFleetRocket3D = useCallback((group, assembly, disposables, isHolo = false, highlightComp = null, isXray = false) => {
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
    }
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    if (!assembly || assembly.length === 0) return;

    const _geo = (g) => { disposables.push(g); return g; };
    const _mat = (matKey, extraOpts = {}, isHighlighted = false) => {
      const cfg = WEB_MATERIALS[matKey] || WEB_MATERIALS.polished_aluminum;
      let m;
      if (isXray) {
        m = new THREE.MeshStandardMaterial({
          color: isHighlighted ? 0xff00d4 : 0x00e5ff,
          transparent: true,
          opacity: 0.15,
          metalness: 0.9,
          roughness: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
          ...extraOpts,
        });
      } else if (isHolo) {
        m = new THREE.MeshStandardMaterial({
          color: isHighlighted ? 0xff00d4 : 0x00e5ff,
          wireframe: true,
          roughness: 0.2,
          metalness: 0.8,
          ...extraOpts,
        });
      } else if (isHighlighted) {
        m = new THREE.MeshStandardMaterial({
          color: 0x00e5ff,
          emissive: 0x0088bb,
          emissiveIntensity: 0.75,
          metalness: 0.8,
          roughness: 0.15,
          side: THREE.DoubleSide,
          ...extraOpts,
        });
      } else {
        m = new THREE.MeshStandardMaterial({
          color: cfg.color,
          metalness: cfg.metalness,
          roughness: cfg.roughness,
          side: THREE.DoubleSide,
          ...extraOpts,
        });
      }
      disposables.push(m);
      return m;
    };

    const isMatch = (targetCat, comp) => {
      if (!highlightComp) return false;
      if (highlightComp.category !== targetCat) return false;
      if (comp && highlightComp.code && comp.code && highlightComp.code === comp.code) return true;
      if (comp && highlightComp.id && comp.id && highlightComp.id === comp.id) return true;
      if (comp && highlightComp.name && comp.name && highlightComp.name.toLowerCase() === comp.name.toLowerCase()) return true;
      return true;
    };

    const addHighlightHalo = (yPos, radius) => {
      const haloGeo = _geo(new THREE.TorusGeometry(radius * 1.3, 0.15, 12, 36));
      haloGeo.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.9 });
      disposables.push(haloMat);
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.y = yPos;
      group.add(haloMesh);
    };

    const nose = assembly.find(c => c.category === 'NOSE_CONE');
    const tubes = assembly.filter(c => c.category === 'BODY_TUBE' || c.category === 'PAYLOAD');
    const fins = assembly.find(c => c.category === 'FIN_SET');
    const motor = assembly.find(c => c.category === 'MOTOR_MOUNT');

    const totalLengthCm = (nose?.length || 12) + (tubes.reduce((sum, t) => sum + (t.length || 30), 0) || 40);
    // Dynamic scale so models from 25cm to 120cm fit harmoniously in viewport
    const scale = totalLengthCm > 0 ? Math.min(0.75, Math.max(0.14, 46 / totalLengthCm)) : 0.35;

    let currentY = 0;

    // 1. Nose Cone
    const noseRadius = Math.max(0.2, (nose?.radius || 2.5) * scale);
    const noseLength = Math.max(0.8, (nose?.length || 12) * scale);
    const isNoseLit = isMatch('NOSE_CONE', nose);

    if (nose?.shape === 'Ogive') {
      const pts = [];
      const rho = Math.max(noseLength, (noseRadius ** 2 + noseLength ** 2) / (2 * noseRadius));
      for (let i = 0; i <= 32; i++) {
        const y = (i / 32) * noseLength;
        const discriminant = rho ** 2 - y ** 2;
        const r = Math.sqrt(Math.max(0, discriminant)) - (rho - noseRadius);
        pts.push(new THREE.Vector2(Math.max(0.01, r), y));
      }
      const noseGeo = _geo(new THREE.LatheGeometry(pts, 36));
      const noseMesh = new THREE.Mesh(noseGeo, _mat(nose.material || 'polished_aluminum', {}, isNoseLit));
      noseMesh.position.y = 0;
      group.add(noseMesh);
    } else {
      const noseGeo = _geo(new THREE.ConeGeometry(noseRadius, noseLength, 36));
      noseGeo.translate(0, noseLength / 2, 0);
      const noseMesh = new THREE.Mesh(noseGeo, _mat(nose?.material || 'glossy_white', {}, isNoseLit));
      noseMesh.position.y = -currentY;
      group.add(noseMesh);
    }
    if (isNoseLit) {
      addHighlightHalo(noseLength / 2, noseRadius);
    }

    // Launch Escape Tower if preset includes one (e.g. Saturn V, Orion, Apollo)
    const hasTower = assembly.some(c => 
      c.name?.toLowerCase().includes('escape') || 
      c.name?.toLowerCase().includes('abort') || 
      c.name?.toLowerCase().includes('apollo')
    );
    if (hasTower) {
      const towerGroup = new THREE.Group();
      const trussMat = _mat('polished_aluminum');
      const legGeo = _geo(new THREE.CylinderGeometry(0.04, 0.04, 3.5, 8));
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const leg = new THREE.Mesh(legGeo, trussMat);
        leg.position.set(Math.cos(ang) * (noseRadius * 0.38), 1.75, Math.sin(ang) * (noseRadius * 0.38));
        leg.rotation.z = Math.cos(ang) * 0.05;
        leg.rotation.x = Math.sin(ang) * 0.05;
        towerGroup.add(leg);
      }
      const tipMesh = new THREE.Mesh(_geo(new THREE.ConeGeometry(0.28, 1.3, 12)), _mat('glossy_white'));
      tipMesh.position.y = 3.9;
      towerGroup.add(tipMesh);
      towerGroup.position.y = noseLength;
      group.add(towerGroup);
    }

    // 2. Fuselage Segments
    tubes.forEach((seg, i) => {
      const r = Math.max(0.2, (seg.radius || 2.5) * scale);
      const len = Math.max(0.8, (seg.length || 30) * scale);
      const isTubeLit = isMatch('BODY_TUBE', seg) || (seg.category === 'PAYLOAD' && isMatch('PAYLOAD', seg));

      const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, false));
      tubeGeo.translate(0, -len / 2, 0);
      const tubeMesh = new THREE.Mesh(tubeGeo, _mat(seg.material || 'cardboard_kraft', {}, isTubeLit));
      tubeMesh.position.y = -currentY;
      group.add(tubeMesh);

      if (isTubeLit) {
        addHighlightHalo(-currentY - len / 2, r);
      }

      // Staging ring marker
      if (i > 0) {
        const ringGeo = _geo(new THREE.TorusGeometry(r * 1.01, 0.08, 8, 36));
        const ringMesh = new THREE.Mesh(ringGeo, _mat('carbon_fiber'));
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.y = -currentY;
        group.add(ringMesh);
      }

      // If payload stage, render internal payload avionics
      if (seg.category === 'PAYLOAD') {
        let satMat;
        if (isXray) {
          satMat = new THREE.MeshStandardMaterial({
            color: 0xffd700, metalness: 0.7, roughness: 0.3,
            emissive: 0xcc9900, emissiveIntensity: 0.5,
          });
          disposables.push(satMat);
        } else {
          satMat = _mat('metallic_gold', {}, isTubeLit);
        }
        const satMesh = new THREE.Mesh(
          _geo(new THREE.BoxGeometry(r * 0.85, len * 0.45, r * 0.85)),
          satMat
        );
        satMesh.position.y = -currentY - len / 2;
        group.add(satMesh);
      }

      // X-Ray mode: show internal fuel tank / propellant grain
      if (isXray && seg.category === 'BODY_TUBE') {
        const tankMat = new THREE.MeshStandardMaterial({
          color: 0xff6b35, metalness: 0.5, roughness: 0.4,
          emissive: 0xaa4400, emissiveIntensity: 0.3,
        });
        disposables.push(tankMat);
        const tankGeo = _geo(new THREE.CylinderGeometry(r * 0.65, r * 0.65, len * 0.85, 20));
        const tankMesh = new THREE.Mesh(tankGeo, tankMat);
        tankMesh.position.y = -currentY - len / 2;
        group.add(tankMesh);
      }

      currentY += len;
    });

    // 3. Fin Set
    if (fins) {
      const count = fins.count || 4;
      const rootR = Math.max(0.2, ((tubes[tubes.length - 1]?.radius) || 2.5) * scale);
      const rChord = Math.max(0.5, (fins.rootChord || 8) * scale);
      const tChord = Math.max(0.3, (fins.tipChord || 4) * scale);
      const fSpan  = Math.max(0.5, (fins.span || 5) * scale);
      const fSweep = Math.max(0.1, (fins.sweepLength || 3) * scale);
      const fThick = Math.max(0.06, (fins.thickness || 0.2) * scale * 3.5);
      const isFinLit = isMatch('FIN_SET', fins);

      const finShape = new THREE.Shape();
      finShape.moveTo(0, 0);
      finShape.lineTo(fSweep, fSpan);
      finShape.lineTo(fSweep + tChord, fSpan);
      finShape.lineTo(rChord, 0);
      finShape.closePath();

      const finExtrudeGeo = _geo(new THREE.ExtrudeGeometry(finShape, {
        depth: fThick,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.02,
        bevelThickness: 0.02,
      }));
      finExtrudeGeo.center();

      const finMat = _mat(fins.material || 'balsa_wood', {}, isFinLit);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const finMesh = new THREE.Mesh(finExtrudeGeo, finMat);
        finMesh.position.set(
          Math.cos(angle) * (rootR + fSpan * 0.45),
          -currentY + rChord * 0.45,
          Math.sin(angle) * (rootR + fSpan * 0.45)
        );
        finMesh.rotation.y = -angle + Math.PI / 2;
        group.add(finMesh);
      }
      if (isFinLit) {
        addHighlightHalo(-currentY + rChord * 0.45, rootR + fSpan * 0.55);
      }
    }

    // 4. Engine Nozzle Bells
    const cluster = motor?.clusterCount || 1;
    const aftR = Math.max(0.2, ((tubes[tubes.length - 1]?.radius) || 2.5) * scale);
    const isMotorLit = isMatch('MOTOR_MOUNT', motor);
    const bellMat = _mat('polished_aluminum', {}, isMotorLit);
    const throatMat = new THREE.MeshBasicMaterial({ color: isMotorLit ? 0x00ffff : 0xff6600 });
    disposables.push(throatMat);

    const createBell = (bx, bz, bRadius = aftR * 0.35, bHeight = aftR * 0.75) => {
      const bellGeo = _geo(new THREE.ConeGeometry(bRadius, bHeight, 24, 1, true));
      bellGeo.translate(0, -bHeight / 2, 0);
      const bellMesh = new THREE.Mesh(bellGeo, bellMat);
      bellMesh.position.set(bx, -currentY, bz);
      
      const throatGeo = _geo(new THREE.CircleGeometry(bRadius * 0.35, 16));
      throatGeo.rotateX(Math.PI / 2);
      const throatMesh = new THREE.Mesh(throatGeo, throatMat);
      throatMesh.position.set(bx, -currentY - 0.02, bz);
      
      group.add(bellMesh);
      group.add(throatMesh);
    };

    if (cluster === 1) {
      createBell(0, 0, aftR * 0.45, aftR * 0.85);
    } else if (cluster === 3) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        createBell(Math.cos(a) * aftR * 0.4, Math.sin(a) * aftR * 0.4, aftR * 0.28, aftR * 0.6);
      }
    } else if (cluster === 4) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        createBell(Math.cos(a) * aftR * 0.45, Math.sin(a) * aftR * 0.45, aftR * 0.25, aftR * 0.55);
      }
    } else if (cluster === 5) {
      createBell(0, 0, aftR * 0.35, aftR * 0.7);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        createBell(Math.cos(a) * aftR * 0.52, Math.sin(a) * aftR * 0.52, aftR * 0.32, aftR * 0.68);
      }
    } else {
      createBell(0, 0, aftR * 0.2, aftR * 0.45);
      const outerCount = Math.min(8, cluster - 1);
      for (let i = 0; i < outerCount; i++) {
        const a = (i / outerCount) * Math.PI * 2;
        createBell(Math.cos(a) * aftR * 0.55, Math.sin(a) * aftR * 0.55, aftR * 0.2, aftR * 0.45);
      }
    }

    if (isMotorLit) {
      addHighlightHalo(-currentY - aftR * 0.4, aftR * 1.15);
    }

    // Center rocket vertically in viewport
    // Nose extends upward to y=+noseLength, tubes/bells extend downward to y≈-(currentY + bellH)
    const totalBellH = aftR * 0.85;
    group.position.y = (currentY + totalBellH - noseLength) / 2;
  }, []);

  // ══════════════════════════════════════════════════════════════
  //  PROCEDURAL 3D CAD GENERATOR FOR INDIVIDUAL COMPONENTS
  // ══════════════════════════════════════════════════════════════
  const buildComponent3D = useCallback((group, comp, disposables) => {
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
    }
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    if (!comp) return;

    const _geo = (g) => { disposables.push(g); return g; };
    const _mat = (matKey, extraOpts = {}) => {
      const cfg = WEB_MATERIALS[matKey] || WEB_MATERIALS.polished_aluminum;
      const m = new THREE.MeshStandardMaterial({
        color: cfg.color,
        metalness: cfg.metalness,
        roughness: cfg.roughness,
        side: THREE.DoubleSide,
        ...extraOpts,
      });
      disposables.push(m);
      return m;
    };

    const cat = comp.category;
    const code = (comp.code || '').toUpperCase();
    const name = (comp.name || '').toLowerCase();
    const shape = (comp.shape || '').toLowerCase();
    const type = (comp.type || '').toLowerCase();
    const matKey = comp.material || 'polished_aluminum';

    if (cat === 'NOSE_CONE') {
      const r = Math.min(4.8, Math.max(0.9, (comp.radius || 2.5) * 0.85));
      const len = Math.min(18, Math.max(3.8, (comp.length || 10) * 0.65));

      if (code === 'NASA-AP11-LES' || name.includes('apollo') || name.includes('escape')) {
        const cmGeo = _geo(new THREE.CylinderGeometry(r * 0.45, r * 1.05, len * 0.4, 36));
        const cmMesh = new THREE.Mesh(cmGeo, _mat('glossy_white'));
        cmMesh.position.y = len * 0.2;
        group.add(cmMesh);

        const hsGeo = _geo(new THREE.CylinderGeometry(r * 1.08, r * 1.08, 0.4, 36));
        const hsMesh = new THREE.Mesh(hsGeo, _mat('heat_shield_black'));
        hsMesh.position.y = 0;
        group.add(hsMesh);

        const legMat = _mat('glossy_red');
        const towerH = len * 0.55;
        const legGeo = _geo(new THREE.CylinderGeometry(0.06, 0.06, towerH, 8));
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          const leg = new THREE.Mesh(legGeo, legMat);
          leg.position.set(Math.cos(a) * (r * 0.35), len * 0.4 + towerH / 2, Math.sin(a) * (r * 0.35));
          group.add(leg);
        }

        const motorGeo = _geo(new THREE.CylinderGeometry(0.35, 0.35, towerH * 0.45, 16));
        const motorMesh = new THREE.Mesh(motorGeo, _mat('polished_aluminum'));
        motorMesh.position.y = len * 0.4 + towerH * 0.85;
        group.add(motorMesh);

        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const nozGeo = _geo(new THREE.ConeGeometry(0.18, 0.45, 12));
          const nozMesh = new THREE.Mesh(nozGeo, _mat('polished_aluminum'));
          nozMesh.position.set(Math.cos(a) * 0.45, len * 0.4 + towerH * 0.75, Math.sin(a) * 0.45);
          nozMesh.rotation.z = Math.cos(a) * 0.5;
          nozMesh.rotation.x = Math.sin(a) * 0.5;
          group.add(nozMesh);
        }

        const spikeGeo = _geo(new THREE.CylinderGeometry(0.05, 0.05, towerH * 0.35, 8));
        const spikeMesh = new THREE.Mesh(spikeGeo, _mat('polished_aluminum'));
        spikeMesh.position.y = len * 0.4 + towerH * 1.15;
        group.add(spikeMesh);

      } else if (code === 'SPX-SS-NOSE' || name.includes('starship')) {
        const pts = [];
        const rho = Math.max(len, (r ** 2 + len ** 2) / (2 * r));
        for (let i = 0; i <= 36; i++) {
          const y = (i / 36) * len;
          const disc = rho ** 2 - y ** 2;
          const rad = Math.sqrt(Math.max(0, disc)) - (rho - r);
          pts.push(new THREE.Vector2(Math.max(0.01, rad), y));
        }

        const ssGeo = _geo(new THREE.LatheGeometry(pts, 36, 0, Math.PI));
        const ssMesh = new THREE.Mesh(ssGeo, _mat('stainless_steel'));
        group.add(ssMesh);

        const hsGeo = _geo(new THREE.LatheGeometry(pts, 36, Math.PI, Math.PI));
        const hsMesh = new THREE.Mesh(hsGeo, _mat('heat_shield_black'));
        group.add(hsMesh);

        const flapShape = new THREE.Shape();
        flapShape.moveTo(0, 0);
        flapShape.lineTo(r * 0.8, -len * 0.1);
        flapShape.lineTo(r * 0.6, len * 0.25);
        flapShape.lineTo(0, len * 0.22);
        flapShape.closePath();

        const flapGeo = _geo(new THREE.ExtrudeGeometry(flapShape, { depth: 0.15, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }));
        flapGeo.center();

        const flapL = new THREE.Mesh(flapGeo, _mat('heat_shield_black'));
        flapL.position.set(-r * 1.25, len * 0.45, 0);
        group.add(flapL);

        const flapR = new THREE.Mesh(flapGeo, _mat('stainless_steel'));
        flapR.position.set(r * 1.25, len * 0.45, 0);
        flapR.rotation.y = Math.PI;
        group.add(flapR);

        const shoulderGeo = _geo(new THREE.CylinderGeometry(r * 0.94, r * 0.94, 2.0, 36));
        const shoulderMesh = new THREE.Mesh(shoulderGeo, _mat('stainless_steel'));
        shoulderMesh.position.y = -1.0;
        group.add(shoulderMesh);

      } else if (code === 'SPX-F9-PLF' || name.includes('fairing')) {
        const pts = [];
        const rho = Math.max(len, (r ** 2 + len ** 2) / (2 * r));
        for (let i = 0; i <= 32; i++) {
          const y = (i / 32) * len;
          const disc = rho ** 2 - y ** 2;
          const rad = Math.sqrt(Math.max(0, disc)) - (rho - r);
          pts.push(new THREE.Vector2(Math.max(0.01, rad), y));
        }
        const fGeo = _geo(new THREE.LatheGeometry(pts, 36));
        const fMesh = new THREE.Mesh(fGeo, _mat('glossy_white'));
        group.add(fMesh);

        const splitGeo = _geo(new THREE.BoxGeometry(0.08, len * 0.98, r * 2.02));
        splitGeo.translate(0, len / 2, 0);
        const splitMesh = new THREE.Mesh(splitGeo, _mat('carbon_fiber'));
        group.add(splitMesh);

        const shoulderGeo = _geo(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 2.2, 36));
        const shoulderMesh = new THREE.Mesh(shoulderGeo, _mat('carbon_fiber'));
        shoulderMesh.position.y = -1.1;
        group.add(shoulderMesh);

      } else if (code === 'NASA-STS-ET' || matKey === 'nasa_foam_orange') {
        const pts = [];
        const rho = Math.max(len, (r ** 2 + len ** 2) / (2 * r));
        for (let i = 0; i <= 32; i++) {
          const y = (i / 32) * len;
          const disc = rho ** 2 - y ** 2;
          const rad = Math.sqrt(Math.max(0, disc)) - (rho - r);
          pts.push(new THREE.Vector2(Math.max(0.01, rad), y));
        }
        const etGeo = _geo(new THREE.LatheGeometry(pts, 36));
        const etMesh = new THREE.Mesh(etGeo, _mat('nasa_foam_orange'));
        group.add(etMesh);

        const pipeGeo = _geo(new THREE.CylinderGeometry(0.12, 0.12, len * 0.85, 12));
        const pipeMesh = new THREE.Mesh(pipeGeo, _mat('polished_aluminum'));
        pipeMesh.position.set(r * 0.95, len * 0.45, 0);
        group.add(pipeMesh);

        const shoulderGeo = _geo(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 2.0, 36));
        const shoulderMesh = new THREE.Mesh(shoulderGeo, _mat('nasa_foam_orange'));
        shoulderMesh.position.y = -1.0;
        group.add(shoulderMesh);

      } else if (shape === 'ogive') {
        const pts = [];
        const rho = Math.max(len, (r ** 2 + len ** 2) / (2 * r));
        for (let i = 0; i <= 32; i++) {
          const y = (i / 32) * len;
          const disc = rho ** 2 - y ** 2;
          const rad = Math.sqrt(Math.max(0, disc)) - (rho - r);
          pts.push(new THREE.Vector2(Math.max(0.01, rad), y));
        }
        const geo = _geo(new THREE.LatheGeometry(pts, 36));
        const mesh = new THREE.Mesh(geo, _mat(matKey));
        group.add(mesh);

        const shoulderGeo = _geo(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 2.2, 32));
        const shoulderMesh = new THREE.Mesh(shoulderGeo, _mat('carbon_fiber'));
        shoulderMesh.position.y = -1.1;
        group.add(shoulderMesh);

        const eyeGeo = _geo(new THREE.TorusGeometry(r * 0.22, 0.06, 8, 16));
        const eyeMesh = new THREE.Mesh(eyeGeo, _mat('polished_aluminum'));
        eyeMesh.position.y = -2.3;
        group.add(eyeMesh);

      } else {
        const geo = _geo(new THREE.ConeGeometry(r, len, 36));
        geo.translate(0, len / 2, 0);
        const mesh = new THREE.Mesh(geo, _mat(matKey));
        group.add(mesh);

        const shoulderGeo = _geo(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 2.2, 32));
        const shoulderMesh = new THREE.Mesh(shoulderGeo, _mat('carbon_fiber'));
        shoulderMesh.position.y = -1.1;
        group.add(shoulderMesh);
      }

    } else if (cat === 'BODY_TUBE') {
      const r = Math.min(4.8, Math.max(0.8, (comp.radius || 2.2) * 0.9));
      const len = Math.min(16, Math.max(5, (comp.length || 35) * 0.25));

      if (code.includes('SPX-STAR') || code.includes('SPX-SH')) {
        const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 40, 1, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, _mat('stainless_steel'));
        group.add(tubeMesh);

        const numRings = Math.max(3, Math.floor(len / 3));
        for (let i = 1; i <= numRings; i++) {
          const y = -len / 2 + (i / (numRings + 1)) * len;
          const ringGeo = _geo(new THREE.TorusGeometry(r * 1.01, 0.08, 8, 36));
          const ringMesh = new THREE.Mesh(ringGeo, _mat('stainless_steel'));
          ringMesh.rotation.x = Math.PI / 2;
          ringMesh.position.y = y;
          group.add(ringMesh);
        }

        const racewayGeo = _geo(new THREE.BoxGeometry(0.25, len, 0.4));
        const racewayMesh = new THREE.Mesh(racewayGeo, _mat('stainless_steel'));
        racewayMesh.position.set(r + 0.1, 0, 0);
        group.add(racewayMesh);

      } else if (code.includes('SPX-F9')) {
        const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, _mat('glossy_white'));
        group.add(tubeMesh);

        const isGeo = _geo(new THREE.CylinderGeometry(r * 1.01, r * 1.01, len * 0.18, 36));
        const isMesh = new THREE.Mesh(isGeo, _mat('carbon_fiber'));
        isMesh.position.y = len * 0.41;
        group.add(isMesh);

        const racewayGeo = _geo(new THREE.BoxGeometry(0.2, len, 0.3));
        const racewayMesh = new THREE.Mesh(racewayGeo, _mat('carbon_fiber'));
        racewayMesh.position.set(r + 0.08, 0, 0);
        group.add(racewayMesh);

      } else if (code.includes('NASA-SLS') || code.includes('NASA-STS') || matKey === 'nasa_foam_orange') {
        const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, _mat('nasa_foam_orange'));
        group.add(tubeMesh);

        const ringGeo = _geo(new THREE.CylinderGeometry(r * 1.015, r * 1.015, len * 0.12, 36));
        const ringMesh = new THREE.Mesh(ringGeo, _mat('glossy_white'));
        ringMesh.position.y = len * 0.15;
        group.add(ringMesh);

        const pipeGeo = _geo(new THREE.CylinderGeometry(0.14, 0.14, len * 0.95, 12));
        const pipeMesh = new THREE.Mesh(pipeGeo, _mat('polished_aluminum'));
        pipeMesh.position.set(r + 0.15, 0, 0);
        group.add(pipeMesh);

      } else if (code.includes('NASA-SIC')) {
        const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, _mat('glossy_white'));
        group.add(tubeMesh);

        const band1Geo = _geo(new THREE.CylinderGeometry(r * 1.008, r * 1.008, len * 0.28, 36, 1, false, 0, Math.PI));
        const band1Mesh = new THREE.Mesh(band1Geo, _mat('carbon_fiber'));
        band1Mesh.position.y = len * 0.2;
        group.add(band1Mesh);

        const band2Geo = _geo(new THREE.CylinderGeometry(r * 1.008, r * 1.008, len * 0.28, 36, 1, false, Math.PI, Math.PI));
        const band2Mesh = new THREE.Mesh(band2Geo, _mat('carbon_fiber'));
        band2Mesh.position.y = -len * 0.2;
        group.add(band2Mesh);

      } else {
        const tubeGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, false));
        const tubeMesh = new THREE.Mesh(tubeGeo, _mat(matKey));
        group.add(tubeMesh);

        const ringGeo = _geo(new THREE.TorusGeometry(r * 1.015, 0.09, 8, 36));
        const ringMat = _mat(matKey === 'cardboard_kraft' ? 'cardboard_kraft' : 'polished_aluminum');

        const topRing = new THREE.Mesh(ringGeo, ringMat);
        topRing.rotation.x = Math.PI / 2;
        topRing.position.y = len / 2;
        group.add(topRing);

        const botRing = new THREE.Mesh(ringGeo, ringMat);
        botRing.rotation.x = Math.PI / 2;
        botRing.position.y = -len / 2;
        group.add(botRing);

        if (matKey === 'cardboard_kraft') {
          const numSeams = Math.max(2, Math.floor(len / 3.5));
          for (let i = 1; i <= numSeams; i++) {
            const seamY = -len / 2 + (i / (numSeams + 1)) * len;
            const seamGeo = _geo(new THREE.TorusGeometry(r * 1.005, 0.04, 6, 32));
            const seamMat = new THREE.MeshBasicMaterial({ color: 0x8d6238 });
            disposables.push(seamMat);
            const seamMesh = new THREE.Mesh(seamGeo, seamMat);
            seamMesh.rotation.x = Math.PI / 2 + 0.15;
            seamMesh.position.y = seamY;
            group.add(seamMesh);
          }
        }
      }

    } else if (cat === 'FIN_SET') {
      const count = comp.count || 4;
      const hubR = 1.6;
      const hubLen = 9.0;

      const hubGeo = _geo(new THREE.CylinderGeometry(hubR, hubR, hubLen, 32));
      const hubMesh = new THREE.Mesh(hubGeo, _mat('carbon_fiber'));
      group.add(hubMesh);

      if (code === 'SPX-FIN-GRID4' || name.includes('grid')) {
        const gridW = 3.6;
        const gridH = 4.2;
        const gridThick = 0.28;

        for (let f = 0; f < count; f++) {
          const a = (f / count) * Math.PI * 2;
          const finGroup = new THREE.Group();

          const fBox = _geo(new THREE.BoxGeometry(gridW, gridH, gridThick));
          const fMesh = new THREE.Mesh(fBox, _mat('titanium_grid', { wireframe: true }));
          finGroup.add(fMesh);

          for (let i = -1; i <= 1; i++) {
            const vBar = _geo(new THREE.BoxGeometry(0.08, gridH * 0.9, gridThick));
            const vMesh = new THREE.Mesh(vBar, _mat('titanium_grid'));
            vMesh.position.x = i * (gridW * 0.25);
            finGroup.add(vMesh);

            const hBar = _geo(new THREE.BoxGeometry(gridW * 0.9, 0.08, gridThick));
            const hMesh = new THREE.Mesh(hBar, _mat('titanium_grid'));
            hMesh.position.y = i * (gridH * 0.25);
            finGroup.add(hMesh);
          }

          const spindleGeo = _geo(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 16));
          const spindleMesh = new THREE.Mesh(spindleGeo, _mat('titanium_grid'));
          spindleMesh.rotation.z = Math.PI / 2;
          spindleMesh.position.x = -gridW / 2 - 0.4;
          finGroup.add(spindleMesh);

          finGroup.position.set(
            Math.cos(a) * (hubR + gridW * 0.55),
            0,
            Math.sin(a) * (hubR + gridW * 0.55)
          );
          finGroup.rotation.y = -a + Math.PI / 2;
          group.add(finGroup);
        }

      } else if (code.includes('SS-FWD') || code.includes('SS-AFT') || name.includes('flap')) {
        const flapW = 5.2;
        const flapH = 7.5;
        const flapShape = new THREE.Shape();
        flapShape.moveTo(0, 0);
        flapShape.lineTo(flapW, flapH * 0.15);
        flapShape.lineTo(flapW * 0.8, flapH);
        flapShape.lineTo(0, flapH * 0.85);
        flapShape.closePath();

        const flapGeo = _geo(new THREE.ExtrudeGeometry(flapShape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 }));
        flapGeo.center();

        const flap1 = new THREE.Mesh(flapGeo, _mat('heat_shield_black'));
        flap1.position.set(-hubR - flapW * 0.5, 0, 0);
        group.add(flap1);

        const flap2 = new THREE.Mesh(flapGeo, _mat('stainless_steel'));
        flap2.position.set(hubR + flapW * 0.5, 0, 0);
        flap2.rotation.y = Math.PI;
        group.add(flap2);

      } else if (code.includes('LEGS')) {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          const legGroup = new THREE.Group();

          const strutGeo = _geo(new THREE.CylinderGeometry(0.18, 0.14, 8.5, 12));
          const strutMesh = new THREE.Mesh(strutGeo, _mat('carbon_fiber'));
          strutMesh.position.set(1.6, -1.8, 0);
          strutMesh.rotation.z = -0.35;
          legGroup.add(strutMesh);

          const pistonGeo = _geo(new THREE.CylinderGeometry(0.1, 0.1, 5.0, 12));
          const pistonMesh = new THREE.Mesh(pistonGeo, _mat('polished_aluminum'));
          pistonMesh.position.set(0.8, -1.5, 0);
          pistonMesh.rotation.z = 0.45;
          legGroup.add(pistonMesh);

          const padGeo = _geo(new THREE.CylinderGeometry(0.45, 0.45, 0.15, 16));
          const padMesh = new THREE.Mesh(padGeo, _mat('carbon_fiber'));
          padMesh.position.set(2.9, -5.2, 0);
          legGroup.add(padMesh);

          legGroup.position.set(Math.cos(a) * hubR, 0, Math.sin(a) * hubR);
          legGroup.rotation.y = -a;
          group.add(legGroup);
        }

      } else {
        const rChord = Math.min(7.0, Math.max(3.0, (comp.rootChord || 8) * 0.65));
        const tChord = Math.min(4.0, Math.max(1.0, (comp.tipChord || 4) * 0.65));
        const span   = Math.min(6.0, Math.max(2.2, (comp.span || 5) * 0.75));
        const sweep  = Math.min(4.5, Math.max(0.4, (comp.sweepLength || 3) * 0.65));
        const thick  = Math.min(0.35, Math.max(0.12, (comp.thickness || 0.2) * 2.0));

        const finShape = new THREE.Shape();
        finShape.moveTo(0, 0);
        finShape.lineTo(sweep, span);
        finShape.lineTo(sweep + tChord, span);
        finShape.lineTo(rChord, 0);
        finShape.closePath();

        const finExtrudeGeo = _geo(new THREE.ExtrudeGeometry(finShape, {
          depth: thick,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelSize: 0.03,
          bevelThickness: 0.03,
        }));
        finExtrudeGeo.center();

        const finMat = _mat(matKey === 'balsa_wood' ? 'balsa_wood' : (matKey === 'carbon_fiber' ? 'carbon_fiber' : 'polished_aluminum'));
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const f = new THREE.Mesh(finExtrudeGeo, finMat);
          f.position.set(Math.cos(a) * (hubR + span * 0.45), 0, Math.sin(a) * (hubR + span * 0.45));
          f.rotation.y = -a + Math.PI / 2;
          group.add(f);
        }
      }

    } else if (cat === 'MOTOR_MOUNT') {
      const casingR = 1.8;
      const casingLen = 8.5;
      const cluster = comp.clusterCount || 1;

      const plateGeo = _geo(new THREE.CylinderGeometry(casingR * (cluster > 1 ? 1.4 : 1.05), casingR * (cluster > 1 ? 1.4 : 1.05), 0.6, 36));
      const plateMesh = new THREE.Mesh(plateGeo, _mat('carbon_fiber'));
      plateMesh.position.y = 0;
      group.add(plateMesh);

      const throatMat = new THREE.MeshBasicMaterial({ color: 0xff6600 });
      disposables.push(throatMat);

      const addEngineBell = (bx, bz, bellR = 0.6, bellH = 1.6) => {
        const bellGeo = _geo(new THREE.ConeGeometry(bellR, bellH, 24, 1, true));
        bellGeo.translate(0, -bellH / 2, 0);
        const bellMesh = new THREE.Mesh(bellGeo, _mat('polished_aluminum'));
        bellMesh.position.set(bx, -0.3, bz);
        group.add(bellMesh);

        const throatGeo = _geo(new THREE.CircleGeometry(bellR * 0.4, 16));
        throatGeo.rotateX(Math.PI / 2);
        const throatMesh = new THREE.Mesh(throatGeo, throatMat);
        throatMesh.position.set(bx, -0.35, bz);
        group.add(throatMesh);
      };

      if (cluster === 9) {
        addEngineBell(0, 0, 0.55, 1.8);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.48, 1.6);
        }
      } else if (cluster === 33) {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.32, 1.2);
        }
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.28, 1.1);
        }
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 2.0, Math.sin(a) * 2.0, 0.24, 1.0);
        }
      } else if (cluster === 5) {
        addEngineBell(0, 0, 0.75, 2.2);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.75, 2.2);
        }
      } else if (cluster === 3) {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          addEngineBell(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.65, 1.9);
        }
      } else {
        const casingMat = code.includes('CTI')
          ? _mat('metallic_gold')
          : (code.includes('AT-') || (comp.thrust && comp.thrust > 30))
            ? _mat('glossy_blue')
            : _mat('cardboard_kraft');

        const casingGeo = _geo(new THREE.CylinderGeometry(casingR * 0.9, casingR * 0.9, casingLen, 36));
        casingGeo.translate(0, casingLen / 2 + 0.3, 0);
        const casingMesh = new THREE.Mesh(casingGeo, casingMat);
        group.add(casingMesh);

        const capGeo = _geo(new THREE.CylinderGeometry(casingR * 0.85, casingR * 0.9, 0.6, 32));
        const capMesh = new THREE.Mesh(capGeo, _mat('glossy_red'));
        capMesh.position.y = casingLen + 0.6;
        group.add(capMesh);

        const labelGeo = _geo(new THREE.CylinderGeometry(casingR * 0.91, casingR * 0.91, 1.8, 32));
        const labelMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, metalness: 0.8, roughness: 0.2 });
        disposables.push(labelMat);
        const labelMesh = new THREE.Mesh(labelGeo, labelMat);
        labelMesh.position.y = casingLen * 0.5 + 0.3;
        group.add(labelMesh);

        addEngineBell(0, 0, casingR * 0.8, 2.0);
      }

    } else if (cat === 'PAYLOAD') {
      const r = 2.4;
      const len = 7.5;

      if (code === 'SPX-STR-12') {
        const chassisGeo = _geo(new THREE.BoxGeometry(r * 1.5, len * 0.7, 0.6));
        const chassisMesh = new THREE.Mesh(chassisGeo, _mat('stainless_steel'));
        group.add(chassisMesh);

        const solarGeo = _geo(new THREE.BoxGeometry(r * 2.2, len * 0.6, 0.06));
        const solarMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.8, roughness: 0.2 });
        disposables.push(solarMat);
        const solarMesh = new THREE.Mesh(solarGeo, solarMat);
        solarMesh.position.x = r * 1.8;
        group.add(solarMesh);

      } else if (code.includes('CAM')) {
        const bodyGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36));
        const bodyMesh = new THREE.Mesh(bodyGeo, _mat('polished_aluminum'));
        group.add(bodyMesh);

        const lensGeo = _geo(new THREE.SphereGeometry(r * 0.45, 24, 24));
        const lensMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.9, roughness: 0.1 });
        disposables.push(lensMat);
        const lensMesh = new THREE.Mesh(lensGeo, lensMat);
        lensMesh.position.set(r * 0.85, 0, 0);
        group.add(lensMesh);

      } else if (code.includes('CANSAT') || code.includes('SCI')) {
        const busGeo = _geo(new THREE.BoxGeometry(r * 1.1, len * 0.8, r * 1.1));
        const busMesh = new THREE.Mesh(busGeo, _mat('metallic_gold'));
        group.add(busMesh);

        const wingGeo = _geo(new THREE.BoxGeometry(r * 1.8, len * 0.7, 0.08));
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.8, roughness: 0.2 });
        disposables.push(wingMat);

        const wingL = new THREE.Mesh(wingGeo, wingMat);
        wingL.position.x = -r * 1.5;
        group.add(wingL);

        const wingR = new THREE.Mesh(wingGeo, wingMat);
        wingR.position.x = r * 1.5;
        group.add(wingR);

        const antGeo = _geo(new THREE.CylinderGeometry(0.04, 0.04, len * 0.4, 8));
        const antMesh = new THREE.Mesh(antGeo, _mat('polished_aluminum'));
        antMesh.position.y = len * 0.55;
        group.add(antMesh);

      } else {
        const sleeveGeo = _geo(new THREE.CylinderGeometry(r, r, len, 36, 1, true));
        const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
        disposables.push(sleeveMat);
        group.add(new THREE.Mesh(sleeveGeo, sleeveMat));

        const pcbGeo = _geo(new THREE.BoxGeometry(r * 1.5, len * 0.85, 0.12));
        const pcbMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        disposables.push(pcbMat);
        group.add(new THREE.Mesh(pcbGeo, pcbMat));

        const chipGeo = _geo(new THREE.BoxGeometry(0.8, 0.8, 0.2));
        const chipMat = _mat('carbon_fiber');
        const chip1 = new THREE.Mesh(chipGeo, chipMat);
        chip1.position.set(0, len * 0.2, 0.1);
        group.add(chip1);

        const chip2 = new THREE.Mesh(chipGeo, chipMat);
        chip2.position.set(0, -len * 0.2, 0.1);
        group.add(chip2);
      }

    } else if (cat === 'RECOVERY') {
      const canopyR = 4.2;
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const phi = (i / 24) * (Math.PI / 2.2);
        const x = Math.sin(phi) * canopyR;
        const y = -Math.cos(phi) * (canopyR * 0.7);
        pts.push(new THREE.Vector2(x, -y));
      }
      const canopyGeo = _geo(new THREE.LatheGeometry(pts, 32));
      const canopyColor = comp.color ? new THREE.Color(comp.color) : new THREE.Color(0xff00d4);
      const canopyMat = new THREE.MeshStandardMaterial({
        color: canopyColor,
        metalness: 0.1,
        roughness: 0.6,
        side: THREE.DoubleSide,
      });
      disposables.push(canopyMat);
      const canopyMesh = new THREE.Mesh(canopyGeo, canopyMat);
      canopyMesh.position.y = 1.8;
      group.add(canopyMesh);

      const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
      disposables.push(lineMat);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const start = new THREE.Vector3(Math.cos(a) * canopyR, 1.8, Math.sin(a) * canopyR);
        const end = new THREE.Vector3(0, -4.2, 0);
        const lGeo = _geo(new THREE.BufferGeometry().setFromPoints([start, end]));
        group.add(new THREE.Line(lGeo, lineMat));
      }

      const ringGeo = _geo(new THREE.TorusGeometry(0.38, 0.08, 8, 16));
      const ringMesh = new THREE.Mesh(ringGeo, _mat('metallic_gold'));
      ringMesh.position.y = -4.3;
      group.add(ringMesh);

    } else {
      if (type.includes('centering ring')) {
        const ringGeo = _geo(new THREE.TorusGeometry(2.4, 0.45, 16, 36));
        const ringMesh = new THREE.Mesh(ringGeo, _mat('cardboard_kraft'));
        group.add(ringMesh);

        const innerRing = _geo(new THREE.TorusGeometry(1.2, 0.25, 16, 36));
        const innerMesh = new THREE.Mesh(innerRing, _mat('cardboard_kraft'));
        group.add(innerMesh);

      } else if (type.includes('rail button')) {
        const btnGeo = _geo(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 24));
        const btnMesh = new THREE.Mesh(btnGeo, _mat('carbon_fiber'));
        group.add(btnMesh);

        const boltGeo = _geo(new THREE.CylinderGeometry(0.4, 0.4, 1.6, 16));
        const boltMesh = new THREE.Mesh(boltGeo, _mat('polished_aluminum'));
        group.add(boltMesh);

      } else {
        const ringGeo = _geo(new THREE.TorusGeometry(2.3, 0.35, 16, 36));
        group.add(new THREE.Mesh(ringGeo, _mat('polished_aluminum')));

        const lugGeo = _geo(new THREE.CylinderGeometry(0.24, 0.24, 3.8, 16));
        const lugMesh = new THREE.Mesh(lugGeo, _mat('carbon_fiber'));
        lugMesh.position.x = 2.3;
        group.add(lugMesh);
      }
    }

    // Auto-center and dynamically frame camera
    const box = new THREE.Box3().setFromObject(group);
    if (!box.isEmpty()) {
      const center = new THREE.Vector3();
      box.getCenter(center);
      const size = new THREE.Vector3();
      box.getSize(size);

      group.position.x = -center.x;
      group.position.y = -center.y;
      group.position.z = -center.z;

      const maxDim = Math.max(size.x, size.y, size.z, 2.0);
      const camDist = Math.max(8.0, maxDim * 2.3);
      if (compCameraRef.current) {
        compCameraRef.current.position.set(0, maxDim * 0.2, camDist);
        compCameraRef.current.lookAt(0, 0, 0);
        compCameraRef.current.updateProjectionMatrix();
      }
      if (compGridRef.current) {
        compGridRef.current.position.y = -size.y / 2 - 0.4;
      }
    }
  }, []);

  // ══════════════════════════════════════════════════════════════
  //  THREE.JS ROCKET CAD RENDERER (FLEET VIEW) - INITIALIZED ONCE
  // ══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (activeCatalogMode !== 'fleet') return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
    } catch (err) {
      console.warn('Fleet WebGL initialization error:', err);
      container.innerHTML = '<div style="color:#94a3b8;padding:20px;text-align:center;">3D graphics acceleration unavailable</div>';
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06060e);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 75);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(50, 70, 60);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.9);
    rimLight.position.set(-60, -20, -50);
    scene.add(rimLight);

    const gridHelper = new THREE.GridHelper(100, 40, 0x00e5ff, 0x162035);
    gridHelper.position.y = -35;
    scene.add(gridHelper);

    const rocketRootGroup = new THREE.Group();
    scene.add(rocketRootGroup);

    fleetSceneRef.current = scene;
    fleetRendererRef.current = renderer;
    fleetCameraRef.current = camera;
    fleetGroupRef.current = rocketRootGroup;

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (turntableRef.current && fleetGroupRef.current) {
        fleetGroupRef.current.rotation.y += 0.007;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !fleetCameraRef.current || !fleetRendererRef.current) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 560;
      fleetCameraRef.current.aspect = w / h;
      fleetCameraRef.current.updateProjectionMatrix();
      fleetRendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      fleetDisposablesRef.current.forEach(d => d.dispose && d.dispose());
      fleetDisposablesRef.current = [];
      try {
        renderer.forceContextLoss();
        renderer.dispose();
      } catch (e) {}
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      fleetSceneRef.current = null;
      fleetRendererRef.current = null;
      fleetCameraRef.current = null;
      fleetGroupRef.current = null;
    };
  }, [activeCatalogMode]);

  // Update Fleet 3D CAD model in-place without recreating WebGLRenderer
  useEffect(() => {
    if (activeCatalogMode !== 'fleet' || !fleetGroupRef.current) return;
    const group = fleetGroupRef.current;
    const disposables = fleetDisposablesRef.current;

    disposables.forEach(d => d.dispose && d.dispose());
    disposables.length = 0;

    const presetToRender = ROCKET_PRESETS.find(p => p.id === selectedRocketId) || ROCKET_PRESETS[0];
    buildFleetRocket3D(group, presetToRender?.assembly, disposables, hologramMode, null, ghostMode);
  }, [activeCatalogMode, selectedRocketId, hologramMode, ghostMode, buildFleetRocket3D]);

  // ══════════════════════════════════════════════════════════════
  //  THREE.JS 3D COMPONENT INSPECTOR PREVIEW - INITIALIZED ONCE
  // ══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (activeCatalogMode !== 'components') return;
    const container = compMountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
    } catch (err) {
      console.warn('Component Inspector WebGL initialization error:', err);
      container.innerHTML = '<div style="color:#94a3b8;padding:20px;text-align:center;">3D graphics acceleration unavailable</div>';
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c16);

    const isRocketMode = inspectorViewMode === 'rocket';
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, isRocketMode ? 0 : 4, isRocketMode ? 72 : 20);
    camera.lookAt(0, 0, 0);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x00e5ff, 1.8);
    keyLight.position.set(20, 30, 30);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xff00d4, 0.8);
    fillLight.position.set(-20, -15, -20);
    scene.add(fillLight);

    const topWhiteLight = new THREE.DirectionalLight(0xffffff, 1.2);
    topWhiteLight.position.set(0, 40, 10);
    scene.add(topWhiteLight);

    const grid = new THREE.GridHelper(80, 30, 0x00e5ff, 0x1f293d);
    grid.position.y = isRocketMode ? -28 : -4;
    scene.add(grid);

    const compGroup = new THREE.Group();
    scene.add(compGroup);

    compSceneRef.current = scene;
    compRendererRef.current = renderer;
    compCameraRef.current = camera;
    compGridRef.current = grid;
    compGroupRef.current = compGroup;

    // Immediately render model on creation
    if (inspectedComponent) {
      if (isRocketMode) {
        const assemblyToRender = inspectedRocketPreset?.assembly || ROCKET_PRESETS[0].assembly;
        buildFleetRocket3D(compGroup, assemblyToRender, compDisposablesRef.current, false, inspectedComponent);
      } else {
        buildComponent3D(compGroup, inspectedComponent, compDisposablesRef.current);
      }
    }

    // Interactive mouse rotation
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e) => {
      if (!isDragging || !compGroupRef.current) return;
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      compGroupRef.current.rotation.y += dx * 0.015;
      compGroupRef.current.rotation.x = Math.max(-0.8, Math.min(0.8, compGroupRef.current.rotation.x + dy * 0.015));
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging && compGroupRef.current) {
        compGroupRef.current.rotation.y += 0.012;
      }
      if (compRendererRef.current && compSceneRef.current && compCameraRef.current) {
        compRendererRef.current.render(compSceneRef.current, compCameraRef.current);
      }
    };
    animate();

    const handleResize = () => {
      if (!container || !compCameraRef.current || !compRendererRef.current) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 280;
      if (w > 0 && h > 0) {
        compCameraRef.current.aspect = w / h;
        compCameraRef.current.updateProjectionMatrix();
        compRendererRef.current.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      compDisposablesRef.current.forEach(d => d.dispose && d.dispose());
      compDisposablesRef.current = [];
      try {
        renderer.forceContextLoss();
        renderer.dispose();
      } catch (e) {}
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      compSceneRef.current = null;
      compRendererRef.current = null;
      compCameraRef.current = null;
      compGroupRef.current = null;
      compGridRef.current = null;
    };
  }, [activeCatalogMode, Boolean(inspectedComponent)]);

  // Update Component Inspector 3D Model in-place without recreating WebGLRenderer
  useEffect(() => {
    if (activeCatalogMode !== 'components' || !compGroupRef.current || !inspectedComponent) return;
    const group = compGroupRef.current;
    const disposables = compDisposablesRef.current;

    disposables.forEach(d => d.dispose && d.dispose());
    disposables.length = 0;

    const isRocketMode = inspectorViewMode === 'rocket';
    if (compCameraRef.current) {
      if (isRocketMode) {
        compCameraRef.current.position.set(0, 0, 72);
      } else {
        compCameraRef.current.position.set(0, 4, 20);
      }
      compCameraRef.current.lookAt(0, 0, 0);
    }
    if (compGridRef.current) {
      compGridRef.current.position.y = isRocketMode ? -28 : -4;
    }

    if (isRocketMode) {
      const assemblyToRender = inspectedRocketPreset?.assembly || ROCKET_PRESETS[0].assembly;
      buildFleetRocket3D(group, assemblyToRender, disposables, false, inspectedComponent);
    } else {
      buildComponent3D(group, inspectedComponent, disposables);
    }
  }, [activeCatalogMode, inspectedComponent, inspectorViewMode, inspectedRocketPreset, buildFleetRocket3D, buildComponent3D]);

  return (
    <div className="components-page animate-fade-in">
      {/* Toast Notification */}
      {addedToast && (
        <div className="component-toast">
          <Check size={16} />
          <span>{addedToast}</span>
        </div>
      )}

      {/* Top Header Banner */}
      <header className="catalog-hero glass">
        <div className="catalog-hero-text">
          <div className="catalog-pill">
            <Box size={13} />
            <span>AEROSPACE HARDWARE SPECIFICATION CATALOG</span>
          </div>
          <h1>
            Rocket <span className="hero-accent">Components</span> & Fleet Explorer
          </h1>
          <p>
            Explore real-world rocketry parts, technical dimensions, materials, aerodynamic profiles, and iconic orbital launch vehicles.
          </p>
        </div>

        {/* Quick Launchpad Action & Mode Selector */}
        <div className="catalog-actions-bar">
          <button className="primary-builder-btn" onClick={() => navigate('/builder')}>
            <Wrench size={16} />
            <span>Open 3D Builder Launchpad</span>
            <ArrowRight size={15} />
          </button>

          <div className="catalog-mode-pills">
            <button
              className={`mode-pill ${activeCatalogMode === 'components' ? 'active' : ''}`}
              onClick={() => setActiveCatalogMode('components')}
            >
              <Box size={15} />
              <span>All Components ({allComponentsList.length})</span>
            </button>

            <button
              className={`mode-pill ${activeCatalogMode === 'fleet' ? 'active' : ''}`}
              onClick={() => setActiveCatalogMode('fleet')}
            >
              <Rocket size={15} />
              <span>Iconic Fleet Models ({ROCKET_PRESETS.length})</span>
            </button>

            <button
              className={`mode-pill ${activeCatalogMode === 'compare' ? 'active' : ''}`}
              onClick={() => setActiveCatalogMode('compare')}
            >
              <Scale size={15} />
              <span>Comparison Matrix</span>
            </button>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
          MODE 1: ALL COMPONENTS LIBRARY & 3D INSPECTOR
          ══════════════════════════════════════════════════════════════ */}
      {activeCatalogMode === 'components' && (
        <div className="components-library-section">
          {/* Controls Bar: Categories & Search */}
          <div className="component-filter-bar glass">
            <div className="category-scroll-strip">
              {CATEGORY_TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`cat-chip ${selectedCategory === tab.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(tab.id)}
                >
                  <span className="cat-chip-icon">{tab.icon}</span>
                  <span className="cat-chip-label">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="component-search-wrap">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search components by name, material, specs, or motor code..."
                value={componentSearch}
                onChange={(e) => setComponentSearch(e.target.value)}
              />
              {componentSearch && (
                <button className="clear-search-btn" onClick={() => setComponentSearch('')}>×</button>
              )}
            </div>
          </div>

          {/* Main 2-Column Layout: Grid on Left, 3D Inspector on Right */}
          <div className="components-workspace-grid">
            {/* Left: Components Cards Grid */}
            <div className="components-cards-container">
              <div className="components-grid-header">
                <h3>
                  Displaying {filteredComponents.length} Component{filteredComponents.length !== 1 ? 's' : ''}
                </h3>
                <span className="hint-tag">Click any component to inspect 3D geometry & engineering specs</span>
              </div>

              <div className="components-cards-grid">
                {filteredComponents.map((item, idx) => {
                  const isSelected = inspectedComponent?.name === item.name;
                  const swatchColor = MATERIAL_SWATCH_COLORS[item.material] || '#00e5ff';
                  const scalePercent = Math.min(100, Math.max(15, (
                    item.length
                      ? (item.length / 91.4) * 100
                      : item.thrust
                        ? (item.thrust / 285) * 100
                        : item.span
                          ? (item.span / 16) * 100
                          : item.diameter
                            ? (item.diameter / 182.9) * 100
                            : 45
                  )));

                  return (
                    <div
                      key={`${item.category}-${item.name}-${idx}`}
                      className={`component-hardware-card glass ${isSelected ? 'selected' : ''}`}
                      onClick={() => setInspectedComponent(item)}
                    >
                      {/* Top Category and Badges */}
                      <div className="comp-card-top">
                        <span className="comp-cat-tag">
                          {item.categoryIcon} {item.categoryName}
                        </span>
                        <div className="comp-badges-wrap">
                          <span className="comp-rocket-badge">ROCKET: {item.rocketCode || 'AERO-01'}</span>
                          <span className="comp-code-badge">PART: {item.code || item.motorCode || item.type || item.shape || 'AERO'}</span>
                        </div>
                      </div>

                      {/* Visual Blueprint Schematic Silhouette */}
                      <div className="comp-card-blueprint">
                        <ComponentBlueprintSVG item={item} />
                        <div className="blueprint-overlay-pill">
                          <span className="bop-label">{item.type || item.shape || 'CAD Part'}</span>
                        </div>
                      </div>

                      {/* Title & Material Swatch Row */}
                      <div className="comp-header-row">
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 className="comp-name">{item.name}</h4>
                          <p className="comp-desc">
                            {item.type || item.shape || 'Aerospace grade modular component'}
                          </p>
                        </div>
                        {item.material && (
                          <div className="comp-material-chip" title={`Material: ${item.material.replace(/_/g, ' ')}`}>
                            <span
                              className="swatch-dot"
                              style={{ backgroundColor: swatchColor }}
                            />
                            <span className="swatch-name">{item.material.replace(/_/g, ' ')}</span>
                          </div>
                        )}
                      </div>

                      {/* Proportional Scale Gauge */}
                      <div className="comp-scale-strip">
                        <span className="scale-label">SCALE</span>
                        <div className="scale-track">
                          <div
                            className="scale-fill"
                            style={{ width: `${scalePercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="comp-specs-row">
                        <div className="spec-item">
                          <span className="spec-label">Rocket Code:</span>
                          <span className="spec-val rocket-code-val">{item.rocketCode || 'AERO-ASTRA-01'}</span>
                        </div>
                        <div className="spec-item">
                          <span className="spec-label">Part Code:</span>
                          <span className="spec-val part-code-val">{item.code || item.motorCode || 'AERO'}</span>
                        </div>
                        {item.radius && (
                          <div className="spec-item">
                            <span className="spec-label">Radius:</span>
                            <span className="spec-val">{(item.radius * 10).toFixed(1)} mm</span>
                          </div>
                        )}
                        {item.length && (
                          <div className="spec-item">
                            <span className="spec-label">Length:</span>
                            <span className="spec-val">{item.length.toFixed(1)} cm</span>
                          </div>
                        )}
                        {item.thrust && (
                          <div className="spec-item">
                            <span className="spec-label">Thrust:</span>
                            <span className="spec-val">{item.thrust} N</span>
                          </div>
                        )}
                        {item.span && (
                          <div className="spec-item">
                            <span className="spec-label">Span:</span>
                            <span className="spec-val">{item.span} cm</span>
                          </div>
                        )}
                        {item.diameter && (
                          <div className="spec-item">
                            <span className="spec-label">Chute Ø:</span>
                            <span className="spec-val">{item.diameter}"</span>
                          </div>
                        )}
                      </div>

                      <div className="comp-card-footer">
                        <button
                          className="inspect-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectedComponent(item);
                          }}
                        >
                          <Eye size={14} />
                          <span>Inspect</span>
                        </button>
                        <button
                          className="add-builder-btn"
                          title="Add this part to 3D Builder"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendToBuilder(item);
                          }}
                        >
                          <Wrench size={14} />
                          <span>Use in Builder</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Dedicated 3D Component Inspector Panel */}
            <div className="component-inspector-panel glass">
              <div className="inspector-panel-header">
                <div className="iph-title">
                  <Cpu size={18} className="iph-icon" />
                  <h4>3D Aerospace Inspector</h4>
                </div>
                {inspectedComponent && (
                  <div className="inspector-view-switch">
                    <button
                      className={`iv-btn ${inspectorViewMode === 'rocket' ? 'active' : ''}`}
                      onClick={() => setInspectorViewMode('rocket')}
                      title="Inspect full assembled rocket vehicle with this component illuminated"
                    >
                      <Rocket size={13} />
                      <span>Full Rocket CAD</span>
                    </button>
                    <button
                      className={`iv-btn ${inspectorViewMode === 'component' ? 'active' : ''}`}
                      onClick={() => setInspectorViewMode('component')}
                      title="Inspect isolated component CAD"
                    >
                      <Box size={13} />
                      <span>Part CAD</span>
                    </button>
                  </div>
                )}
              </div>

              {inspectedComponent ? (
                <div className="inspector-body">
                  {/* 3D Visualizer Canvas */}
                  <div className="comp-3d-canvas-wrap">
                    <div ref={compMountRef} className="comp-3d-canvas" />
                    <div className="canvas-live-badge">
                      <RotateCw size={12} className="spin-slow" />
                      <span>
                        {inspectorViewMode === 'rocket'
                          ? `LIVE VEHICLE: ${inspectedComponent.rocketCode || inspectedRocketPreset.rocketCode}`
                          : `LIVE CAD: ${inspectedComponent.code || inspectedComponent.name}`}
                      </span>
                    </div>
                  </div>

                  {/* Component Header with Rocket Code Banner */}
                  <div className="comp-info-block">
                    <div className="comp-code-pill-row">
                      <span className="comp-hero-code">
                        <Rocket size={13} />
                        <span>ROCKET CODE: <strong>{inspectedComponent.rocketCode || inspectedRocketPreset.rocketCode || 'AERO-ASTRA-01'}</strong></span>
                      </span>
                      <span className="comp-hero-part">
                        <Zap size={12} />
                        <span>PART: <strong>{inspectedComponent.code || inspectedComponent.motorCode || 'AERO-PART'}</strong></span>
                      </span>
                    </div>
                    <h3>{inspectedComponent.name}</h3>
                    <div className="comp-tag-cluster">
                      <span className="tag-pill code-highlight">VEHICLE: {inspectedRocketPreset.name}</span>
                      <span className="tag-pill">{inspectedComponent.categoryName}</span>
                      <span className="tag-pill highlight">{inspectedComponent.material}</span>
                    </div>
                  </div>

                  {/* Engineering Specifications Table with Live Rocket Code */}
                  <div className="comp-telemetry-table">
                    <h5>Technical Engineering Specs</h5>
                    <div className="telemetry-grid">
                      <div className="t-row highlight-code">
                        <span className="t-key">Rocket Vehicle Code</span>
                        <span className="t-val rocket-code-val">
                          {inspectedComponent.rocketCode || inspectedRocketPreset.rocketCode}
                        </span>
                      </div>
                      <div className="t-row highlight-code">
                        <span className="t-key">Component Part Code</span>
                        <span className="t-val part-code-val">
                          {inspectedComponent.code || inspectedComponent.motorCode || inspectedComponent.type || inspectedComponent.shape}
                        </span>
                      </div>
                      <div className="t-row">
                        <span className="t-key">Associated Vehicle</span>
                        <span className="t-val">{inspectedRocketPreset.name}</span>
                      </div>
                      <div className="t-row">
                        <span className="t-key">Component Category</span>
                        <span className="t-val">{inspectedComponent.categoryName || inspectedComponent.category}</span>
                      </div>
                      {inspectedComponent.code && (
                        <div className="t-row">
                          <span className="t-key">Impulse Classification</span>
                          <span className="t-val">Class {inspectedComponent.code.charAt(0).toUpperCase()} Motor Cartridge</span>
                        </div>
                      )}
                      {inspectedComponent.thrust && (
                        <div className="t-row">
                          <span className="t-key">Average / Peak Thrust</span>
                          <span className="t-val">{inspectedComponent.thrust} N</span>
                        </div>
                      )}
                      {inspectedComponent.burnTime && (
                        <div className="t-row">
                          <span className="t-key">Burn Duration</span>
                          <span className="t-val">{inspectedComponent.burnTime} s</span>
                        </div>
                      )}
                      {inspectedComponent.propellantMass && (
                        <div className="t-row">
                          <span className="t-key">Propellant Grain Mass</span>
                          <span className="t-val">{inspectedComponent.propellantMass} g</span>
                        </div>
                      )}
                      {inspectedComponent.casingMass && (
                        <div className="t-row">
                          <span className="t-key">Casing Hardware Mass</span>
                          <span className="t-val">{inspectedComponent.casingMass} g</span>
                        </div>
                      )}
                      {inspectedComponent.clusterCount && (
                        <div className="t-row">
                          <span className="t-key">Engine Cluster Count</span>
                          <span className="t-val">{inspectedComponent.clusterCount}x Rocket Engines</span>
                        </div>
                      )}
                      {inspectedComponent.radius && (
                        <div className="t-row">
                          <span className="t-key">Outer Radius</span>
                          <span className="t-val">{inspectedComponent.radius} cm</span>
                        </div>
                      )}
                      {inspectedComponent.length && (
                        <div className="t-row">
                          <span className="t-key">Physical Length</span>
                          <span className="t-val">{inspectedComponent.length} cm</span>
                        </div>
                      )}
                      {inspectedComponent.span && (
                        <div className="t-row">
                          <span className="t-key">Aerodynamic Span</span>
                          <span className="t-val">{inspectedComponent.span} cm</span>
                        </div>
                      )}
                      {inspectedComponent.material && (
                        <div className="t-row">
                          <span className="t-key">Aerospace Material</span>
                          <span className="t-val">{inspectedComponent.material}</span>
                        </div>
                      )}
                      <div className="t-row">
                        <span className="t-key">Drag Coefficient (Est. Cd)</span>
                        <span className="t-val">0.32 – 0.45</span>
                      </div>
                    </div>
                  </div>

                  {/* Pro Tip Callout */}
                  <div className="comp-pro-tip">
                    <Info size={16} />
                    <div>
                      <strong>Engineering Integration Tip:</strong>
                      <p>
                        This component fits standard modular body airframes and attaches smoothly in the 3D Builder workspace.
                      </p>
                    </div>
                  </div>

                  {/* Send to Builder Action */}
                  <button
                    className="inspector-action-btn"
                    onClick={() => handleSendToBuilder(inspectedComponent)}
                  >
                    <Wrench size={16} />
                    <span>Attach Component in 3D Builder →</span>
                  </button>
                </div>
              ) : (
                <div className="no-inspector-selected">
                  <Box size={36} />
                  <p>Select any component from the catalog to inspect its 3D geometry and specifications.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 2: ICONIC FLEET DOSSIER & 3D VIEWER
          ══════════════════════════════════════════════════════════════ */}
      {activeCatalogMode === 'fleet' && (
        <div className="fleet-catalog-layout">
          {/* Left: Rocket List Sidebar */}
          <div className="fleet-sidebar glass">
            <div className="sidebar-filter-wrap">
              <Search size={15} className="sf-icon" />
              <input
                type="text"
                placeholder="Search fleet models..."
                value={fleetSearch}
                onChange={(e) => setFleetSearch(e.target.value)}
              />
            </div>

            <div className="fleet-list-scroll">
              {filteredFleet.map(p => {
                const isSelected = p.id === selectedRocketId;
                return (
                  <div
                    key={p.id}
                    className={`fleet-item-row ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectModel(p.id)}
                  >
                    <span className="fleet-row-icon">{p.thumbnail}</span>
                    <div className="fleet-row-meta">
                      <h5>{p.name}</h5>
                      <div className="fleet-row-badges">
                        <span className="fleet-row-code">CODE: {p.rocketCode || p.id.toUpperCase()}</span>
                        <span className="fleet-row-sub">{p.assembly?.length || 4} Stages</span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="fleet-row-arrow" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Fleet 3D Showcase & Dossier */}
          <div className="fleet-showcase-panel">
            <div className="fleet-canvas-card glass">
              <div className="fcc-toolbar">
                <div className="fcc-title-wrap">
                  <h4>{encyclopedia?.name || selectedPreset?.name || 'Rocket Model'}</h4>
                  <span className="fleet-code-badge">ROCKET CODE: {selectedPreset.rocketCode || selectedRocketId.toUpperCase()}</span>
                </div>
                <div className="fcc-controls">
                  <button
                    className={`fcc-btn ${turntable ? 'active' : ''}`}
                    onClick={() => setTurntable(!turntable)}
                    title="Toggle Turntable Rotation"
                  >
                    <RotateCw size={14} />
                    <span>360° Rotate</span>
                  </button>
                  <button
                    className={`fcc-btn ${hologramMode ? 'active' : ''}`}
                    onClick={() => setHologramMode(!hologramMode)}
                    title="Wireframe CAD"
                  >
                    <Layers size={14} />
                    <span>Wireframe</span>
                  </button>
                  <button
                    className={`fcc-btn ${ghostMode ? 'active' : ''}`}
                    onClick={() => setGhostMode(!ghostMode)}
                    title="X-Ray Internal View"
                  >
                    <Eye size={14} />
                    <span>X-Ray</span>
                  </button>
                  <button
                    className="fcc-load-builder"
                    onClick={() => navigate('/builder')}
                  >
                    <Wrench size={14} />
                    <span>Open in 3D Builder</span>
                  </button>
                </div>
              </div>

              <div ref={mountRef} className="fleet-3d-canvas" />
            </div>

            {/* Dossier Tabs */}
            {encyclopedia && (
              <div className="fleet-dossier-card glass">
                <div className="dossier-tab-strip">
                  <button
                    className={`d-tab ${dossierTab === 'specs' ? 'active' : ''}`}
                    onClick={() => setDossierTab('specs')}
                  >
                    <Gauge size={15} />
                    <span>Technical Specs</span>
                  </button>
                  <button
                    className={`d-tab ${dossierTab === 'engineering' ? 'active' : ''}`}
                    onClick={() => setDossierTab('engineering')}
                  >
                    <Cpu size={15} />
                    <span>Propulsion & Stages</span>
                  </button>
                  <button
                    className={`d-tab ${dossierTab === 'history' ? 'active' : ''}`}
                    onClick={() => setDossierTab('history')}
                  >
                    <History size={15} />
                    <span>Mission History</span>
                  </button>
                </div>

                <div className="dossier-content-area">
                  {dossierTab === 'specs' && (
                    <div className="dossier-specs-grid">
                      <div className="ds-card">
                        <span className="ds-label">Operator</span>
                        <span className="ds-value">{encyclopedia.operator}</span>
                      </div>
                      <div className="ds-card">
                        <span className="ds-label">First Flight</span>
                        <span className="ds-value">{encyclopedia.firstFlight}</span>
                      </div>
                      <div className="ds-card">
                        <span className="ds-label">Height</span>
                        <span className="ds-value">{encyclopedia.specs?.height || '70 m'}</span>
                      </div>
                      <div className="ds-card">
                        <span className="ds-label">Liftoff Thrust</span>
                        <span className="ds-value">{encyclopedia.specs?.thrust || '7,600 kN'}</span>
                      </div>
                      <div className="ds-card">
                        <span className="ds-label">Payload to LEO</span>
                        <span className="ds-value">{encyclopedia.specs?.payloadLEO || '22,800 kg'}</span>
                      </div>
                      <div className="ds-card">
                        <span className="ds-label">Reusability</span>
                        <span className="ds-value">{encyclopedia.reusable ? 'First Stage Reusable' : 'Expendable'}</span>
                      </div>
                    </div>
                  )}

                  {dossierTab === 'engineering' && (
                    <div className="dossier-text-block">
                      <h5>Propulsion Architecture</h5>
                      <p>{encyclopedia.engineering?.propulsion || 'Advanced rocket engines with multi-stage configurations.'}</p>
                      <h5>Materials & Aerodynamics</h5>
                      <p>{encyclopedia.engineering?.materials || 'Aerospace grade aluminum-lithium alloy and carbon fiber composite.'}</p>
                    </div>
                  )}

                  {dossierTab === 'history' && (
                    <div className="dossier-text-block">
                      <h5>Historical Milestones</h5>
                      <p>{encyclopedia.history || 'An iconic launch vehicle in modern aerospace history.'}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODE 3: COMPARISON MATRIX
          ══════════════════════════════════════════════════════════════ */}
      {activeCatalogMode === 'compare' && (
        <div className="compare-matrix-section glass">
          <div className="compare-header">
            <h3>Rocket Comparison Matrix</h3>
            <p>Select two vehicles to compare dimensions, stage propulsion, and orbital payload capacity.</p>
          </div>

          <div className="compare-selectors-bar">
            <div className="sel-group">
              <label>Vehicle A:</label>
              <select value={selectedRocketId} onChange={(e) => setSelectedRocketId(e.target.value)}>
                {ROCKET_PRESETS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <span className="vs-badge">VS</span>

            <div className="sel-group">
              <label>Vehicle B:</label>
              <select value={compareId} onChange={(e) => setCompareId(e.target.value)}>
                {ROCKET_PRESETS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Specification Metric</th>
                  <th>{encyclopedia?.name || 'Rocket A'}</th>
                  <th>{compareEncyclopedia?.name || 'Rocket B'}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Operating Agency / Company</td>
                  <td>{encyclopedia?.operator || 'N/A'}</td>
                  <td>{compareEncyclopedia?.operator || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Vehicle Height</td>
                  <td>{encyclopedia?.specs?.height || 'N/A'}</td>
                  <td>{compareEncyclopedia?.specs?.height || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Liftoff Thrust</td>
                  <td>{encyclopedia?.specs?.thrust || 'N/A'}</td>
                  <td>{compareEncyclopedia?.specs?.thrust || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Payload Capacity to LEO</td>
                  <td>{encyclopedia?.specs?.payloadLEO || 'N/A'}</td>
                  <td>{compareEncyclopedia?.specs?.payloadLEO || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Reusability Architecture</td>
                  <td>{encyclopedia?.reusable ? 'Reusable Booster' : 'Expendable'}</td>
                  <td>{compareEncyclopedia?.reusable ? 'Reusable' : 'Expendable'}</td>
                </tr>
                <tr>
                  <td>First Flight Date</td>
                  <td>{encyclopedia?.firstFlight || 'N/A'}</td>
                  <td>{compareEncyclopedia?.firstFlight || 'N/A'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
