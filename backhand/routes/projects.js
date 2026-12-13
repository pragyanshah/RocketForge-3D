const express = require('express');
const router = express.Router();

// ── AI Rocket Project Architecture Guide & Skill Specs ────────────
const AI_PROJECT_SKILLS = {
  title: 'AI Rocket Project Architect',
  version: '2.0-AeroCAD',
  description: 'Step-by-step aerospace guide and AI automated project engineering for amateur, competition, and high-power rocketry.',
  steps: [
    {
      phase: 1,
      title: 'Initialize Clean Airframe Fuselage',
      component: 'BODY_TUBE',
      objective: 'Establish the primary aerodynamic diameter, internal volume, and overall rocket length.',
      rules: [
        'Select a standard airframe caliber (e.g., BT-50 = 24.8mm, BT-60 = 41.6mm, BT-80 = 66.0mm).',
        'Wall thickness must withstand aerodynamic shear and launch rail friction (min 0.1mm - 0.2mm).',
        'Fuselage length sets the moment arm for fin aerodynamic stabilization.'
      ],
      aiTip: 'For high stability on custom scratch builds, start with a 30cm to 45cm body tube.'
    },
    {
      phase: 2,
      title: 'Aerodynamic Stability (Fins & CP Station)',
      component: 'FIN_SET',
      objective: 'Position the aerodynamic Center of Pressure (CP) behind the Center of Gravity (CG).',
      rules: [
        'Barrowman static margin rule: CP MUST be 1.0 to 2.5 calibers behind CG for stable passive flight.',
        'Choose fin profile: 3 or 4 fins with swept or trapezoidal geometry.',
        'Mount fin set at the aft extreme of the airframe to maximize restorative pitch moment.'
      ],
      aiTip: 'If your rocket is under-stable (stability < 1.0 cal), increase fin span or root chord.'
    },
    {
      phase: 3,
      title: 'Propulsion Cartridge & Motor Mount',
      component: 'MOTOR_MOUNT',
      objective: 'Provide initial acceleration and sufficient launch rod departure velocity.',
      rules: [
        'Thrust-to-weight ratio (TWR) must exceed 5:1 for safe weathercock resistance off the launch rail.',
        'Select appropriate impulse class: Class A-C for model rocketry, D-G for mid-power, H+ for HPR.',
        'Motor mount aligns thrust vector along the longitudinal centerline.'
      ],
      aiTip: 'A standard Estes C6-5 or AeroTech D12-5 provides ideal thrust for scratch prototypes.'
    },
    {
      phase: 4,
      title: 'Dual-Stage / Parachute Recovery System',
      component: 'RECOVERY',
      objective: 'Safely decelerate and recover airframe without ground impact damage.',
      rules: [
        'Parachute canopy diameter must limit descent rate to under 5.0 m/s.',
        'Pack ejection gas baffle or recovery wadding to shield nylon canopy from hot ejection gases.',
        'Connect shock cord with length at least 2.5x the airframe length.'
      ],
      aiTip: 'A 30cm to 45cm ripstop parachute is recommended for lightweight scratch rockets.'
    },
    {
      phase: 5,
      title: 'Nose Cone & Transonic Fairing',
      component: 'NOSE_CONE',
      objective: 'Minimize wave drag and skin friction while housing payload/avionics.',
      rules: [
        'Tangent Ogive or Von Kármán profiles deliver lowest drag coefficient (Cd < 0.35) in subsonic/transonic regime.',
        'Nose shoulder must fit snugly inside body tube without binding during ejection.',
        'Nose cone mass shifts Center of Gravity (CG) forward, enhancing flight stability.'
      ],
      aiTip: 'Adding nose cone mass is the quickest way to stabilize a tail-heavy rocket.'
    },
    {
      phase: 6,
      title: 'Avionics, Telemetry & Science Payload',
      component: 'PAYLOAD',
      objective: 'Carry altimeters, flight computers, cameras, or research experiments.',
      rules: [
        'Payload must be mechanically secured to prevent dynamic CG shift during boost phase.',
        'Ensure venting holes for barometric pressure sensor sampling in avionics bay.'
      ],
      aiTip: 'Avionics bays positioned mid-fuselage keep the rocket balanced.'
    }
  ],
  aiArchetypes: [
    {
      id: 'scratch_beginner',
      name: 'SkyDart Alpha (Beginner Scratch)',
      mission: 'Low-cost, high-stability demonstration flyer',
      specs: { diameter: 'BT-50 (24.8mm)', apogee: '185 m', motor: 'C6-5', stability: '1.8 cal' },
      instructions: 'Click "Apply Blueprint" to configure an optimal beginner trainer with 4 trapezoidal fins and a tangent ogive cone.'
    },
    {
      id: 'scratch_sounding',
      name: 'AeroProbe Stratos (Sounding Rocket)',
      mission: 'High-altitude telemetry & atmosphere sampling',
      specs: { diameter: 'BT-55 (34.0mm)', apogee: '420 m', motor: 'E12-4', stability: '2.1 cal' },
      instructions: 'Equipped with dedicated payload bay, dual deployment parachute, and high-impulse composite motor.'
    },
    {
      id: 'scratch_competition',
      name: 'Valkyrie Transonic (Competition Racer)',
      mission: 'Maximum apogee speed sprint',
      specs: { diameter: 'BT-60 (41.6mm)', apogee: '780 m', motor: 'F50-4T', stability: '1.6 cal' },
      instructions: 'Carbon-fiber airframe, elliptical low-drag fins, and lightweight conical nose cone.'
    }
  ]
};

// ── GET: /api/projects/ai-skills ──────────────────────────────────
router.get('/ai-skills', (req, res) => {
  res.json({
    success: true,
    data: AI_PROJECT_SKILLS
  });
});

// ── POST: /api/projects/ai-advice ─────────────────────────────────
// Analyzes current cadet assembly and returns intelligent real-time backend advice
router.post('/ai-advice', (req, res) => {
  const { assembly = [], stats = {} } = req.body;

  const hasNose  = assembly.some(c => c.category === 'NOSE_CONE');
  const hasTube  = assembly.some(c => c.category === 'BODY_TUBE');
  const hasFins  = assembly.some(c => c.category === 'FIN_SET');
  const hasMotor = assembly.some(c => c.category === 'MOTOR_MOUNT');
  const hasRec   = assembly.some(c => c.category === 'RECOVERY');
  const hasPay   = assembly.some(c => c.category === 'PAYLOAD');

  const componentsCount = assembly.length;

  // Real-time stages checklist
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

  // Determine what to work on next
  let nextAction = null;
  let statusBadge = 'EMPTY_PLATFORM';

  if (!hasTube) {
    statusBadge = 'NEEDS_AIRFRAME';
    nextAction = {
      title: 'Step 1: Install Core Body Tube',
      category: 'BODY_TUBE',
      action: 'ADD_BODY_TUBE',
      description: 'The launchpad is currently empty or missing a fuselage. Add a Body Tube (such as BT-50 or BT-60) from the palette to anchor your custom rocket build.',
      suggestedType: 'BT-50'
    };
  } else if (!hasFins) {
    statusBadge = 'NEEDS_FINS';
    nextAction = {
      title: 'Step 2: Add Aerodynamic Fins',
      category: 'FIN_SET',
      action: 'ADD_FIN_SET',
      description: 'Your airframe needs aerodynamic stabilization. Add a 3-fin or 4-fin set to move the Center of Pressure (CP) behind the Center of Gravity (CG).',
      suggestedType: 'Trapezoidal (4-fin)'
    };
  } else if (!hasMotor) {
    statusBadge = 'NEEDS_MOTOR';
    nextAction = {
      title: 'Step 3: Mount Engine Propulsion',
      category: 'MOTOR_MOUNT',
      action: 'ADD_MOTOR_MOUNT',
      description: 'Install a solid propellant motor mount (such as an Estes C6-5 or D12-5) into the base tube to generate required lift-off thrust.',
      suggestedType: 'Estes C6-5'
    };
  } else if (!hasNose) {
    statusBadge = 'NEEDS_NOSE';
    nextAction = {
      title: 'Step 4: Attach Aerodynamic Nose Cone',
      category: 'NOSE_CONE',
      action: 'ADD_NOSE_CONE',
      description: 'Cap the rocket fuselage with an Ogive or Conical nose cone to streamline airflow and reduce pressure drag during ascent.',
      suggestedType: 'Tangent Ogive'
    };
  } else if (!hasRec) {
    statusBadge = 'NEEDS_RECOVERY';
    nextAction = {
      title: 'Step 5: Pack Recovery Parachute',
      category: 'RECOVERY',
      action: 'ADD_RECOVERY',
      description: 'Add a 30cm or 45cm nylon parachute into the upper tube section to ensure a soft, reusable landing at apogee deployment.',
      suggestedType: 'High-Viz Parachute'
    };
  } else {
    statusBadge = 'FLIGHT_READY';
    nextAction = {
      title: 'All Primary Stages Verified Ready',
      category: 'READY',
      action: 'TEST_FLIGHT',
      description: 'All 5 core aerospace systems are installed and integrated! Review Barrowman stability margin and motor thrust telemetry.',
      suggestedType: 'Avionics Bay (Optional)'
    };
  }

  // Aerodynamic analysis
  const stability = Number(stats.stability || 0);
  let stabilityReport = 'Unknown';
  if (stability <= 0) {
    stabilityReport = 'UNSTABLE (Tumble Risk): Center of Gravity is behind Center of Pressure!';
  } else if (stability < 1.0) {
    stabilityReport = 'MARGINAL (< 1.0 cal): Risk of weathercocking or conical pitching.';
  } else if (stability <= 2.5) {
    stabilityReport = 'OPTIMAL (1.0 - 2.5 cal): Barrowman criterion satisfied for straight ascent.';
  } else {
    stabilityReport = 'OVER-STABLE (> 2.5 cal): Sensitive to crosswinds, may weathercock into wind.';
  }

  res.json({
    success: true,
    statusBadge,
    componentsCount,
    stageChecklist,
    nextAction,
    stabilityReport,
    timestamp: new Date().toISOString()
  });
});

// ── POST: /api/projects/ai-auto-stabilize ─────────────────────────
// Automatically adjusts fin geometry, aft positioning, and nose balance
// to achieve optimal Barrowman static margin (1.5 - 2.0 calibers).
router.post('/ai-auto-stabilize', (req, res) => {
  const { assembly = [], stats = {} } = req.body;
  if (!assembly || assembly.length === 0) {
    return res.status(400).json({ success: false, message: 'Launchpad is empty. Place a body tube first.' });
  }

  let tube = assembly.find(c => c.category === 'BODY_TUBE');
  const tubeLen = tube ? (tube.length || 35.0) : 35.0;
  const tubeRad = tube ? (tube.radius || 1.24) : 1.24;

  let newAssembly = assembly.map(c => ({ ...c }));
  let finIndex = newAssembly.findIndex(c => c.category === 'FIN_SET');

  let explanation = '';

  if (finIndex === -1) {
    // No fins exist — create optimal aerodynamic set
    const now = Date.now();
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
    newAssembly.push(newFins);
    explanation = `Added a 4-fin aerodynamic stabilizer set at aft station (${newFins.zOffset} cm) with ${newFins.span} cm span to push Center of Pressure (CP) behind Center of Gravity (CG).`;
  } else {
    // Existing fins — tune parameters based on stability
    const curFin = newAssembly[finIndex];
    const curStab = Number(stats.stability || 0);

    if (curStab < 1.0) {
      // Under-stable: Increase fin area and push aft
      const newSpan = Number(Math.min(12.0, Math.max(4.5, (curFin.span || 4.5) * 1.35)).toFixed(1));
      const newRoot = Number(Math.min(14.0, Math.max(6.0, (curFin.rootChord || 7.0) * 1.25)).toFixed(1));
      const newTip = Number(Math.min(8.0, Math.max(2.5, (curFin.tipChord || 3.0) * 1.2)).toFixed(1));
      const newAft = Math.max(1, tubeLen - newRoot);

      newAssembly[finIndex] = {
        ...curFin,
        span: newSpan,
        rootChord: newRoot,
        tipChord: newTip,
        count: Math.max(4, curFin.count || 4),
        zOffset: newAft
      };
      explanation = `Expanded fin span from ${(curFin.span || 4.5).toFixed(1)}cm → ${newSpan}cm and root chord to ${newRoot}cm, positioned at the extreme aft (${newAft}cm) to generate restorative aerodynamic pitch torque.`;
    } else if (curStab > 2.5) {
      // Over-stable: Moderate fins slightly to prevent weathercocking into wind
      const newSpan = Number(Math.max(3.5, (curFin.span || 5.0) * 0.82).toFixed(1));
      const newRoot = Number(Math.max(5.0, (curFin.rootChord || 7.0) * 0.85).toFixed(1));

      newAssembly[finIndex] = {
        ...curFin,
        span: newSpan,
        rootChord: newRoot
      };
      explanation = `Trimmed oversized fin span to ${newSpan}cm and root chord to ${newRoot}cm to reduce crosswind vulnerability and eliminate over-stability.`;
    } else {
      explanation = `Current stability is already in the optimal aerodynamic window (${curStab.toFixed(2)} cal). Re-aligned aft fin placement for maximum laminar flow.`;
    }
  }

  res.json({
    success: true,
    assembly: newAssembly,
    explanation,
    timestamp: new Date().toISOString()
  });
});

// ── POST: /api/projects/ai-optimize-apogee ────────────────────────
// Configures highest-efficiency motor class and low-drag aerodynamic profile
router.post('/ai-optimize-apogee', (req, res) => {
  const { assembly = [], stats = {} } = req.body;
  if (!assembly || assembly.length === 0) {
    return res.status(400).json({ success: false, message: 'Launchpad is empty.' });
  }

  let newAssembly = assembly.map(c => ({ ...c }));
  const grossMass = Number(stats.mass || 50);

  // Pick optimal motor based on mass
  let targetMotor = 'C6-5';
  let motorName = 'Estes C6-5';
  let impulseCategory = 'C-Class (Standard Model)';
  
  if (grossMass < 45) {
    targetMotor = 'C6-5';
    motorName = 'Estes C6-5';
    impulseCategory = 'Class C (High TWR)';
  } else if (grossMass < 120) {
    targetMotor = 'D12-5';
    motorName = 'Estes D12-5';
    impulseCategory = 'Class D (Mid-Power Sprint)';
  } else if (grossMass < 220) {
    targetMotor = 'F50-4T';
    motorName = 'AeroTech F50-4T Blue Thunder';
    impulseCategory = 'Class F (APCP Composite)';
  } else {
    targetMotor = 'H180-14W';
    motorName = 'AeroTech H180-14W White Lightning';
    impulseCategory = 'Class H (HPR Level 1)';
  }

  // Update or insert motor mount
  const motIdx = newAssembly.findIndex(c => c.category === 'MOTOR_MOUNT');
  const now = Date.now();
  if (motIdx >= 0) {
    newAssembly[motIdx] = {
      ...newAssembly[motIdx],
      code: targetMotor,
      name: motorName,
      type: 'Motor Tube'
    };
  } else {
    newAssembly.push({
      id: `comp-motor-${now}`,
      category: 'MOTOR_MOUNT',
      type: 'Motor Tube',
      code: targetMotor,
      name: motorName
    });
  }

  // Streamline nose cone to tangent ogive or carbon fiber if present
  const noseIdx = newAssembly.findIndex(c => c.category === 'NOSE_CONE');
  if (noseIdx >= 0) {
    newAssembly[noseIdx] = {
      ...newAssembly[noseIdx],
      shape: 'Ogive',
      material: 'polished_aluminum'
    };
  }

  res.json({
    success: true,
    assembly: newAssembly,
    targetMotor,
    motorName,
    impulseCategory,
    explanation: `Configured high-efficiency ${motorName} propulsion core with low wave-drag ogive fairing. Optimized for maximum altitude sprint.`,
    timestamp: new Date().toISOString()
  });
});

// ── POST: /api/projects/ai-chat ───────────────────────────────────
// Interactive AI Aerospace Cadet Copilot
router.post('/ai-chat', (req, res) => {
  const { message = '', rocket = {}, assembly = [], stats = {} } = req.body;
  const q = message.toLowerCase().trim();

  const rName = rocket.name || 'Rocket';
  const rMass = Number(stats.mass || 0).toFixed(1);
  const rLen = Number(stats.length || 0).toFixed(1);
  const rStab = Number(stats.stability || 0).toFixed(2);
  const rMotor = rocket.motor?.name || 'Unassigned';
  const partsCount = assembly.length;

  let reply = '';
  let suggestedActions = [];

  if (q.includes('stability') || q.includes('barrowman') || q.includes('unstable') || q.includes('cg') || q.includes('cp') || q.includes('tumble')) {
    const stabNum = Number(rStab);
    if (stabNum <= 0) {
      reply = `⚠️ **Critical Aerodynamic Warning**: Your rocket **${rName}** is currently UNSTABLE (${rStab} calibers)! The Center of Gravity (CG) is behind the Center of Pressure (CP). On launch, it will tumble uncontrollably.\n\n` +
        `**AI Fix Recommended**:\n` +
        `1. Click the **"⚡ AI Auto-Stabilize"** button to automatically tune your fins.\n` +
        `2. Increase fin span and slide fins further aft to push CP back.\n` +
        `3. Add nose cone ballast to shift CG forward.\n` +
        `Target stability: **1.0 to 2.5 calibers**.`;
      suggestedActions.push({ label: '⚡ Run AI Auto-Stabilize', action: 'AUTO_STABILIZE' });
    } else if (stabNum < 1.0) {
      reply = `⚠️ **Marginal Stability Warning**: **${rName}** has a static margin of **${rStab} calibers** (< 1.0 cal). It may wobble or weathercock violently in slight crosswinds.\n\n` +
        `**AI Recommendation**: Increase your fin span slightly or mount them closer to the base. Click **"⚡ AI Auto-Stabilize"** to optimize your fins instantly.`;
      suggestedActions.push({ label: '⚡ Run AI Auto-Stabilize', action: 'AUTO_STABILIZE' });
    } else if (stabNum <= 2.5) {
      reply = `✅ **Aerodynamically Optimal!** **${rName}** has an ideal Barrowman static margin of **${rStab} calibers** (Goldilocks zone is 1.0–2.5 cal).\n\n` +
        `The Center of Gravity (${(stats.cg || 0).toFixed(1)} cm) is safely ahead of the Center of Pressure (${(stats.cp || 0).toFixed(1)} cm). You are cleared for stable, straight vertical boost phase!`;
      suggestedActions.push({ label: '🎯 Optimize for Apogee', action: 'OPTIMIZE_APOGEE' });
    } else {
      reply = `ℹ️ **Over-Stable Notice**: **${rName}** has a high static margin of **${rStab} calibers** (> 2.5 cal). While it will not tumble, large fins will cause it to aggressively turn into crosswinds (weathercocking) rather than flying straight up.\n\n` +
        `**AI Recommendation**: You can trim fin span slightly to reduce drag and improve vertical apogee.`;
      suggestedActions.push({ label: '⚡ Auto-Tune Fins', action: 'AUTO_STABILIZE' });
    }
  } else if (q.includes('motor') || q.includes('engine') || q.includes('thrust') || q.includes('propellant') || q.includes('impulse')) {
    reply = `🚀 **Propulsion Analysis for ${rName}**:\n` +
      `• Current Motor: **${rMotor}**\n` +
      `• Gross Liftoff Mass: **${rMass} g**\n\n` +
      `**Barrowman Thrust-to-Weight Rule**: Liftoff Thrust must exceed **5× total rocket weight** to safely depart the launch rail before wind can tip it.\n` +
      `• For your **${rMass} g** rocket, recommended motors:\n` +
      `  - **Estes C6-5** (Great for under 60g trainer builds)\n` +
      `  - **Estes D12-5** (High punch for mid-weight rockets up to 150g)\n` +
      `  - **AeroTech F50-4T / G80-4T** (Competition composite APCP for 150g+ rockets)`;
    suggestedActions.push({ label: '🎯 Auto-Select Best Motor', action: 'OPTIMIZE_APOGEE' });
  } else if (q.includes('apogee') || q.includes('altitude') || q.includes('height') || q.includes('fast') || q.includes('speed') || q.includes('high')) {
    reply = `📈 **High-Altitude Apogee Optimization Strategy**:\n` +
      `To squeeze maximum altitude from **${rName}**:\n` +
      `1. **Reduce Parasitic Drag**: Use a Tangent Ogive nose cone (Cd ≈ 0.35) and smooth Carbon Fiber or Glossy materials.\n` +
      `2. **Optimize Mass Ratio**: Ensure payload bay doesn't carry unnecessary dead weight.\n` +
      `3. **High Impulse Motor**: Switch from Black Powder (Estes) to High-Impulse APCP Composite (AeroTech F50 or G80).\n` +
      `Click **"🎯 AI Optimize Apogee"** to apply this configuration automatically.`;
    suggestedActions.push({ label: '🎯 Run AI Apogee Optimizer', action: 'OPTIMIZE_APOGEE' });
  } else if (q.includes('safety') || q.includes('nar') || q.includes('rule') || q.includes('certif')) {
    reply = `🛡️ **NAR Safety Code & Pre-Flight Checklist**:\n` +
      `• **Clearance**: Minimum 15-foot launch safety distance for Model Rockets, 30+ feet for Mid-Power.\n` +
      `• **Recovery Wadding**: Always pack 3-4 sheets of flame-resistant recovery wadding between motor and parachute.\n` +
      `• **Angle**: Never tilt launch rod more than 20° from vertical.\n` +
      `• **Countdown**: Always use a 5-second audible countdown before firing electric ignition.`;
  } else if (q.includes('avionics') || q.includes('payload') || q.includes('sensor') || q.includes('altimeter') || q.includes('camera')) {
    reply = `🛰️ **Avionics & Telemetry Engineering**:\n` +
      `When adding a Payload or Avionics Bay:\n` +
      `• Place the bay mid-fuselage to balance mass distribution.\n` +
      `• Drill two or three 1.5mm barometric pressure sampling holes in the airframe so the altimeter senses true atmospheric pressure.\n` +
      `• Secure flight computers with foam dampeners to protect against 20G launch acceleration spikes.`;
  } else if (q.includes('step') || q.includes('how to') || q.includes('start') || q.includes('scratch') || q.includes('build') || q.includes('guide')) {
    reply = `📐 **How to Build a Custom Rocket from Scratch (AI Workflow)**:\n` +
      `1. **Phase 1: Body Tube** — Anchors your chassis and sets the rocket caliber (e.g. BT-50).\n` +
      `2. **Phase 2: Aerodynamic Fins** — 3 or 4 fins mounted at the aft base to guarantee CP behind CG.\n` +
      `3. **Phase 3: Motor Mount** — Arms the propulsion cartridge for launch thrust.\n` +
      `4. **Phase 4: Nose Fairing** — Low-drag Ogive nose that houses ballast to pull CG forward.\n` +
      `5. **Phase 5: Recovery System** — High-viz parachute so your rocket descends gently (< 5 m/s).\n\n` +
      `Use the **Checklist** in this panel to insert components stage-by-stage!`;
  } else {
    reply = `🤖 **AeroLaunch AI Aerospace Copilot Online**\n\n` +
      `I have inspected **${rName}**:\n` +
      `• Stages Loaded: **${partsCount} components**\n` +
      `• Vehicle Mass: **${rMass} g** | Total Length: **${rLen} cm**\n` +
      `• Barrowman Static Margin: **${rStab} calibers**\n` +
      `• Propulsion: **${rMotor}**\n\n` +
      `You can ask me anything about aerodynamics, motor selection, stability optimization, apogee prediction, or launch safety!`;
    suggestedActions.push({ label: '⚡ AI Auto-Stabilize', action: 'AUTO_STABILIZE' });
    suggestedActions.push({ label: '🎯 AI Optimize Apogee', action: 'OPTIMIZE_APOGEE' });
  }

  res.json({
    success: true,
    reply,
    suggestedActions,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;

