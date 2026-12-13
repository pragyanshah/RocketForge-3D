import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen, CheckCircle, Award, Brain, ArrowRight, ArrowLeft,
  ChevronRight, Zap, Wind, Target, BarChart2, Shield, Flame,
  Wrench, Rocket, Cpu, Box, HelpCircle, Search, Compass, Check,
  AlertTriangle, RotateCw, Activity, Layers, Disc
} from 'lucide-react';
import './Learn.css';

/* ─────────────────────────────────────────────────────────────
   TRACK 1: COMPLETE ROCKET COMPONENTS ENCYCLOPEDIA (8 CHAPTERS)
   ───────────────────────────────────────────────────────────── */
const COMPONENT_LESSONS = [
  {
    id: 'comp-1',
    category: 'components',
    icon: Rocket,
    color: 'cyan',
    title: 'Nose Cones & Fairings',
    tagline: 'The aerodynamic vanguard piercing the atmosphere.',
    summary: 'Everything about nose cone shapes, drag coefficients, materials, and internal ballast.',
    sections: [
      {
        heading: 'What Is a Nose Cone and Why Does It Exist?',
        body: 'The nose cone is the topmost component of every rocket. When your rocket accelerates, it punches into stationary air molecules at hundreds of kilometers per hour. The nose cone’s job is to split this air smoothly, diverting it around the rocket body with minimum turbulence. A blunt, flat nose creates a massive high-pressure air cushion in front of the vehicle, generating extreme drag. A properly contoured nose cone slices the air cleanly, allowing the rocket to fly 20% to 40% higher on the exact same motor.',
      },
      {
        heading: 'The 5 Classic Nose Cone Shapes Explained',
        body: 'Rocket scientists and modelers use 5 primary shapes, each tuned for specific speed ranges and payload volumes:\n\n' +
          '1. Conical (Sharp Cone): The simplest shape to make. Great for low-speed flights, but air separates sharply at the shoulder joint, creating moderate drag.\n' +
          '2. Tangent Ogive: The gold standard for model rocketry and military artillery! The curve smoothly blends into the body tube with no sharp shoulder angle. Slashes drag significantly at sub-Mach speeds (Cd ~ 0.35).\n' +
          '3. Parabolic: A blunted, parabolic curve. Offers exceptional internal volume for holding electronics or science payloads while retaining low drag.\n' +
          '4. Von Kármán / Sears-Haack: The theoretical mathematical shape for minimum wave drag when flying through the sound barrier (Mach 0.8 to 1.5). Slashes supersonic shockwaves.\n' +
          '5. Elliptical: Rounded and bulbous, often seen on heavy orbital booster stages (like Falcon 9 or SLS) to maximize propellant volume.',
        formula: 'C_d(Ogive) ≈ 0.35   vs   C_d(Flat) ≈ 0.82',
      },
      {
        heading: 'Materials & How Beginners Can Make Them',
        body: 'In hobby rocketry, nose cones are made from several accessible materials:\n' +
          '• Turned Balsa Wood: Traditional, ultra-lightweight, and easy to sand to shape using a handheld power drill or lathe. Must be sealed with sanding sealer.\n' +
          '• Injection Molded Polystyrene: Durable, glossy, perfectly symmetric, and standard in Estes rocket kits.\n' +
          '• 3D Printed PLA/PETG: Fantastic for custom shapes! Print with 2 perimeters and 12% gyroid infill for maximum strength at minimum weight.\n' +
          '• Turned Blue Foam or EVA: Super light for sport flyers and competition duration rockets.',
      },
      {
        heading: 'The Secret Weapon: Nose Ballast Weight for Stability',
        body: 'Here is a rule every rocket builder must remember: The nose cone is where you tune vehicle stability! If your rocket is tail-heavy, you can press a small ball of modeling clay (or lead fishing sinkers mixed with epoxy) into the hollow tip of the nose cone. Adding just 10 to 15 grams to the nose tip shifts the entire rocket’s Center of Gravity (CG) forward, instantly turning a dangerous, tumbling rocket into a stable flight machine.',
      },
      {
        heading: 'Common Beginner Mistakes to Avoid',
        body: '• Mistake #1 (Too Tight): The nose cone fits so tightly that the ejection gas cannot push it out. Result: The rocket dives nose-first into the ground at 200 km/h ("lawn dart")!\n' +
          '• Mistake #2 (Too Loose): The nose cone falls off on the launch rail or slips off mid-ascent. Always test the "Gravity Slip Rule": hold the rocket upside down and tap your wrist—the nose cone should slide out smoothly under its own weight.',
      },
    ],
    keyPoints: [
      'Tangent ogive nose cones reduce aerodynamic drag by over 35% compared to blunt shapes',
      'The nose cone houses internal ballast weight to shift Center of Gravity (CG) forward',
      'Always test the slip fit: should slide out freely with a light wrist tap when inverted',
      'Von Kármán profiles minimize wave drag for supersonic and high-power flights',
    ],
    xpReward: 50,
  },
  {
    id: 'comp-2',
    category: 'components',
    icon: Box,
    color: 'blue',
    title: 'Airframe & Body Tubes',
    tagline: 'The structural fuselage housing all internal systems.',
    summary: 'Standard tube diameters (BT-5 to BT-80), materials, couplers, and cutting techniques.',
    sections: [
      {
        heading: 'The Role of the Airframe Fuselage',
        body: 'The body tube is the structural spine of the rocket. It connects the nose cone at the top to the engine mount and fins at the bottom, while housing the recovery parachute, shock cord, and scientific payloads inside. It must be strong enough to withstand high launch accelerations and bending forces from wind gusts, yet light enough to reach maximum altitude.',
      },
      {
        heading: 'Industry Standard Body Tube Sizes (The "BT" Scale)',
        body: 'In model rocketry, body tubes follow standardized diameters established by Estes and the National Association of Rocketry (NAR):\n\n' +
          '• BT-5 (13.8 mm / 0.544 in): Micro sport fliers and 13mm mini-motors (A10, 1/2A).\n' +
          '• BT-20 (18.7 mm / 0.736 in): The world standard for 18mm standard motors (A8, B6, C6).\n' +
          '• BT-50 (24.8 mm / 0.976 in): Common sport size; also acts as motor mount tube for 24mm D & E engines.\n' +
          '• BT-55 (34.0 mm / 1.325 in): Mid-power sport rockets, great for payload bays.\n' +
          '• BT-60 (41.6 mm / 1.637 in): Large sport rockets with ample payload volume.\n' +
          '• BT-80 (66.0 mm / 2.600 in): Heavy-duty scale rockets (Saturn V scale models, large 29mm/38mm high-power airframes).',
      },
      {
        heading: 'Materials: Kraft Paper vs Fiberglass vs Carbon Fiber',
        body: '• Spiral-Wound Kraft Paper (with Glassine Finish): Used in 90% of model rockets. Extremely lightweight, inexpensive, and readily glues with common wood glue (PVA).\n' +
          '• Phenolic Tubing: Kraft paper impregnated with phenolic resin; stiff and heat resistant, standard for Level 1 High Power Rocketry (HPR).\n' +
          '• Fiberglass: Indestructible, handles Mach 2+ speeds and composite G/H/I motors. Must be cut with a rotary diamond wheel with dust mask.\n' +
          '• Carbon Fiber: Maximum strength-to-weight ratio; used in competition rocketry and aerospace boosters (like Rocket Lab Electron).',
      },
      {
        heading: 'How a Beginner Cuts Body Tubes Perfectly Square',
        body: 'Never try to cut a cardboard body tube freehand with scissors! It will crush the tube and produce an angled edge. Here is the pro trick:\n' +
          '1. Take a clean strip of printer paper (about 5 cm wide).\n' +
          '2. Wrap it tightly around the body tube until the overlapping paper edges line up with 100% precision.\n' +
          '3. Draw a pencil line around the edge—this gives you a mathematically perfect 90° perpendicular circle!\n' +
          '4. Using a sharp #11 hobby knife, gently score around the pencil line multiple times while rolling the tube on a flat table until it parts cleanly.',
      },
    ],
    keyPoints: [
      'BT-20 (18.7mm) and BT-50 (24.8mm) are the most popular body tubes in rocketry',
      'The paper wrap technique creates a 100% perpendicular cutting line around tubes',
      'Glassine paper coating should be lightly sanded with 320-grit paper before gluing',
      'Coupler tubes allow connecting multiple tube segments to build multi-stage rockets',
    ],
    xpReward: 50,
  },
  {
    id: 'comp-3',
    category: 'components',
    icon: Wind,
    color: 'orange',
    title: 'Fins & Aerodynamic Stabilizers',
    tagline: 'Keeping your rocket flying arrow-straight into the sky.',
    summary: 'Fin profiles, 3 vs 4 fin symmetry, airfoiling, and the critical double-glue filleting method.',
    sections: [
      {
        heading: 'Why Rockets Need Fins: The Weathercock Principle',
        body: 'An arrow has feathers at the back so that whenever the wind pushes the tail sideways, the feathers catch the air and force the arrow to pivot straight forward. A rocket works on the exact same physical principle! Fins provide restoring aerodynamic torque. If the rocket angles away from its flight path, the fins generate aerodynamic lift that swings the tail back in line. Without fins, a rocket is unstable and will tumble wildly.',
      },
      {
        heading: '3 Fins vs 4 Fins: Which Configuration is Better?',
        body: '• 3 Fins (120° apart): The aerodynamic champion! 3 fins provide complete 360° stabilization with 25% less weight and 25% less drag than a 4-fin design. Most sport and competition rockets use 3 fins.\n' +
          '• 4 Fins (90° apart): The military and scale favorite. 4 fins are much easier to align square to launching rails and provide higher roll damping in heavy turbulent crosswinds.\n' +
          '• Grid Fins (Titanium Lattice): Used on SpaceX Falcon 9 and Starship for hypersonic and supersonic atmospheric reentry control, resisting high angles of attack without stalling.',
      },
      {
        heading: 'Shaping Your Fins: The Airfoil Secret',
        body: 'Flat, square-edged wooden fins create massive turbulence. You can double your fin efficiency in 5 minutes with a sanding block:\n' +
          '• Leading Edge (Front): Sand it into a smooth, rounded bullnose curve. This lets airflow split smoothly without separating.\n' +
          '• Trailing Edge (Back): Sand it into a tapered knife-edge wedge. This prevents a low-pressure turbulent vortex behind the fin.\n' +
          '• Tip & Root: Keep flat and square.',
      },
      {
        heading: 'The 500% Stronger Joint: How to Glue Fillets',
        body: 'Never rely solely on the thin bead of glue between the fin root and the body tube! In rocketry, you must always apply "glue fillets":\n' +
          '1. Glue the fin to the body tube and let it dry upright.\n' +
          '2. Run a steady bead of aliphatic wood glue (or 5-minute epoxy) along the corner joint on both sides of each fin.\n' +
          '3. Dip your index finger in water (for wood glue) or rubbing alcohol (for epoxy) and smoothly wipe the bead from root to tip, creating a smooth concave curve.\n' +
          '4. This fillet distributes landing impacts across a huge surface area, increasing joint strength by more than 500%!',
      },
    ],
    keyPoints: [
      'Fins push the Center of Pressure (CP) behind the Center of Gravity (CG) for stability',
      '3-fin designs give lowest drag and weight; 4-fin designs give highest crosswind damping',
      'Always round the leading edge and taper the trailing edge for laminar airflow',
      'Glue fillets in the fin-to-body corner joints increase mechanical strength by 5x',
    ],
    xpReward: 55,
  },
  {
    id: 'comp-4',
    category: 'components',
    icon: Flame,
    color: 'orange',
    title: 'Motor Mounts & Engine Blocks',
    tagline: 'The propulsion core transmitting thousands of Newtons into the frame.',
    summary: 'Centering rings, spring steel hooks, engine blocks, and multi-engine clusters.',
    sections: [
      {
        heading: 'Anatomy of an Engine Mount Assembly',
        body: 'You cannot simply shove a rocket motor into an open body tube. The motor burns intensely at over 1,500°C and generates tremendous forward thrust, followed by a violent backward kick during the ejection phase. The engine mount assembly secures the motor firmly:\n\n' +
          '1. Motor Tube: Holds the motor casing snugly.\n' +
          '2. Engine Hook: A spring-tempered steel clip that snaps over the rear rim of the motor to stop it from kicking out during parachute ejection.\n' +
          '3. Forward Engine Block (Thrust Ring): A green or brown fiberboard ring glued inside the front of the motor tube to stop the motor from shooting forward into the parachute bay!\n' +
          '4. Centering Rings: Two or three laser-cut rings that center the small motor tube inside the large body tube and transfer thrust to the rocket walls.',
      },
      {
        heading: 'Step-by-Step Motor Mount Assembly',
        body: '1. Mark 1/4 inch and 2.5 inches from the rear of the motor tube.\n' +
          '2. Cut a small 1/8-inch slit at the 2.5-inch mark.\n' +
          '3. Insert the bent tab of the steel engine hook into the slit.\n' +
          '4. Wrap a layer of masking tape around the middle of the tube to hold the hook flat.\n' +
          '5. Glue the green thrust ring inside the front end of the motor tube.\n' +
          '6. Slide the centering rings into position and apply glue fillets on both sides of each ring.',
      },
      {
        heading: 'Engine Clusters: 3x, 5x and 9x Power',
        body: 'Advanced rocketeers build "clusters"—mounting multiple rocket motors side by side:\n' +
          '• 3x Cluster (Delta arrangement): Triples total impulse for lifting heavy payloads or cameras.\n' +
          '• 5x Cluster (Saturn V style): 4 outer motors + 1 central sustainer.\n' +
          '• 9x Octaweb Cluster (Falcon 9 style): 8 peripheral motors surrounding 1 central gimbaled core.\n' +
          'Note: All clustered motors MUST ignite at the exact same millisecond using a high-current 12V car battery ignition system to prevent asymmetric thrust!',
      },
    ],
    keyPoints: [
      'The forward engine block prevents the motor from slamming into the parachute bay',
      'The spring steel engine hook locks the motor from blowing out during ejection',
      'Centering rings transfer motor thrust forces evenly into the outer body tube airframe',
      'Clustered motors require 12V high-amperage electrical ignition for simultaneous fire',
    ],
    xpReward: 50,
  },
  {
    id: 'comp-5',
    category: 'components',
    icon: Zap,
    color: 'green',
    title: 'Solid Motors & Thrust Curves',
    tagline: 'Decoding the power, burn duration, and ejection timing of rocket engines.',
    summary: 'The universal motor code (e.g. C6-5), black powder vs composite APCP, and delay grains.',
    sections: [
      {
        heading: 'How to Read Any Rocket Motor Code (e.g. C6-5 / D12-5)',
        body: 'Every certified model rocket engine around the world follows the standardized National Association of Rocketry (NAR) code. It tells you everything at a glance:\n\n' +
          '• Letter "C": Impulse Class (Total energy budget: 5.01 to 10.00 Newton-seconds). Every letter doubles the energy of the previous letter! A = 2.5 Ns, B = 5 Ns, C = 10 Ns, D = 20 Ns, E = 40 Ns, F = 80 Ns, G = 160 Ns.\n' +
          '• Number "6": Average Thrust in Newtons. This engine pushes with an average force of 6 Newtons across its burn.\n' +
          '• Dash "-5": Ejection Delay in Seconds. After the motor finishes burning, a slow-burning smoke delay grain burns for exactly 5 seconds while the rocket coasts to peak apogee before firing the parachute charge.',
      },
      {
        heading: 'Deep Dive: Exactly How a C-Class Motor (Estes C6-5) Works Second-by-Second',
        body: 'The C6-5 is the single most famous, widely flown model rocket motor in human history. Here is its exact millisecond-by-millisecond internal operation:\n\n' +
          '1. Liftoff Ignition (t = 0.0s to 1.6s): The electrical igniter reaches 300°C, igniting the compressed black powder grain. Hot gas expands inside the casing and shoots through the clay De Laval nozzle at over Mach 3! Peak thrust spikes immediately to 14.5 Newtons to fling the rocket off the launch rail at safe aerodynamic speed, settling to an average 6 Newtons for 1.6 seconds.\n\n' +
          '2. Silent Coast Phase (t = 1.6s to 6.6s): At t = 1.6s, all propellant has burned away. The rocket is now climbing purely on kinetic energy. The slow-burning smoke delay grain burns forward at ~1 mm/sec for exactly 5 seconds, leaving a brilliant white smoke trail in the sky so you can track the vehicle as it decelerates toward peak apogee.\n\n' +
          '3. Apogee Parachute Ejection (t = 6.6s): Exactly as the rocket reaches maximum altitude (vertical speed = 0 m/s), the delay grain burns into the forward cavity containing a pinch of loose black powder (the ejection charge). It flashes with a loud "POP!", instantly pressurizing the body tube to 1.5 atmospheres and blowing the nose cone and parachute out into the slipstream!',
        formula: 'Total Impulse(C) = 5.01 to 10.00 N·s   |   Avg Thrust = 6.0 N   |   Burn = 1.6 s   |   Coast = 5.0 s',
      },
      {
        heading: 'The Three Internal Chemical Charges Inside Every Motor',
        body: 'Cut in half, a solid model rocket motor contains three sequential chemical charges:\n' +
          '1. Propellant Grain: Burns fast, producing high-pressure gas that exits the nozzle to produce liftoff thrust.\n' +
          '2. Delay & Tracking Smoke Grain: A slow, cool-burning chemical mix that produces a visible white smoke trail so you can track the rocket climbing silently during its unpowered coast phase.\n' +
          '3. Ejection Charge: A pinch of loose black powder at the top of the motor. When the delay grain reaches it, it flashes instantaneously, creating a high-pressure gas pulse that pressurizes the body tube and blows the nose cone and parachute out.',
      },
      {
        heading: 'Black Powder vs APCP Composite Motors',
        body: '• Black Powder (Estes A–E): Pressed gunpowder inside a spiral paper casing. Reliable, inexpensive, gentle acceleration, and legal almost everywhere without permits.\n' +
          '• APCP Composite (AeroTech & Cesaroni E–O class): Ammonium Perchlorate Composite Propellant—the exact same chemical fuel used in Space Shuttle solid rocket boosters! Generates 3x higher specific impulse (fuel efficiency), dazzling white/blue/green flames, and supersonic acceleration.',
      },
    ],
    keyPoints: [
      'The "C" class represents 5.01 to 10.00 Newton-seconds of energy—exactly 2x a B motor and 4x an A motor',
      'The "6" is 6 Newtons average thrust; the "-5" is 5 seconds of coasting delay before parachute pop',
      'Liftoff thrust peaks at over 14 Newtons to achieve minimum 13 m/s rail exit speed',
      'The smoke delay grain gives visual tracking while the rocket coasts silently to apogee',
    ],
    xpReward: 60,
  },
  {
    id: 'comp-6',
    category: 'components',
    icon: Shield,
    color: 'purple',
    title: 'Recovery Systems & Thermal Shields',
    tagline: 'Ensuring your rocket returns safely to fly again and again.',
    summary: 'Parachutes, streamers, flameproof wadding, Nomex blankets, and shock cords.',
    sections: [
      {
        heading: 'Why Recovery Is What Separates Rockets from Projectiles',
        body: 'Under national aerospace safety codes, a model rocket must return gently so it can be re-launched without damage. Without a recovery system, a rocket falling ballistically from 300 meters will hit the ground at over 150 km/h, destroying the model and creating a severe safety hazard.',
      },
      {
        heading: 'Flameproof Recovery Wadding: The #1 Ignored Item!',
        body: 'When the motor ejection charge fires, it blasts superheated gas and burning black powder embers up the tube at over 800°C! If those hot embers touch your plastic or nylon parachute, they will instantly burn holes through the canopy or fuse the lines into a molten lump. You must always pack 3 to 4 sheets of flameproof treated cellulose wadding (or a reusable Nomex heat shield blanket) between the motor and the parachute.',
      },
      {
        heading: 'Parachute vs Streamer: When to Use Which',
        body: '• Parachute (Plastic or Ripstop Nylon): Ideal for calm winds and grassy fields. Provides a gentle descent rate (3 to 5 m/s). Parachutes feature an apex spill hole in the center to prevent chaotic swinging and oscillation during descent.\n' +
          '• Mylar Streamer: Best for high-wind launch days (winds > 15 km/h) or small launch fields! A streamer causes the rocket to tumble fast (8 to 12 m/s), landing nearby so it does not drift away into distant trees or highways.',
      },
      {
        heading: 'Shock Cord Design: Absorbing the Ejection Shock',
        body: 'When the ejection charge pops, the nose cone and parachute shoot out at high speed. A standard short rubber band will snap instantly! The shock cord should be at least 2.5 to 3 times the total length of the rocket. High-power rockets use braided Kevlar cord anchored directly to the forward motor mount, transitioning to elastic shock cord near the nose cone.',
      },
    ],
    keyPoints: [
      'Never launch without flameproof wadding or a Nomex blanket—parachutes melt instantly',
      'Apex spill holes in the parachute center stabilize descent and prevent pendulum swinging',
      'Use streamers on windy days to prevent your rocket drifting into trees miles away',
      'Shock cords must be 2.5x to 3x rocket length to absorb ejection deceleration forces',
    ],
    xpReward: 55,
  },
  {
    id: 'comp-7',
    category: 'components',
    icon: Cpu,
    color: 'cyan',
    title: 'Payloads, E-Bays & Altimeters',
    tagline: 'Transforming your rocket into a scientific observation platform.',
    summary: 'Barometric altimeters, flight computers, dual deployment, and static pressure holes.',
    sections: [
      {
        heading: 'The Electronics Bay (E-Bay)',
        body: 'An Electronics Bay is a sealed compartment in the middle or forward section of the rocket. It isolates delicate microelectronics, cameras, and batteries from the hot, dirty ejection gases below. An E-Bay consists of a coupler tube with two circular wooden bulkheads held together with threaded steel rods.',
      },
      {
        heading: 'How Barometric Altimeters Work',
        body: 'Barometric flight computers (like Jolly Logic, Altus Metrum, or Featherweight) measure outside ambient atmospheric air pressure thousands of times per second. As the rocket climbs, air pressure drops predictably according to the barometric formula. When the sensor detects that air pressure has stopped dropping and begins to rise, it knows with millisecond accuracy that the rocket has reached its exact peak apogee altitude!',
      },
      {
        heading: 'The Critical Static Pressure Vent Hole',
        body: 'Here is a common failure: If you seal your altimeter inside an airtight body tube, the air pressure inside will never change, and the altimeter will register zero altitude! You must drill 2 or 3 tiny 1/8-inch (3 mm) "static pressure vent holes" through the body tube into the E-Bay so outside atmospheric air can enter without dynamic wind buffeting.',
      },
      {
        heading: 'Dual Deployment: Drogue at Apogee, Main at 150m',
        body: 'On flights over 500 meters (1,500 ft), opening a massive parachute at apogee will cause the rocket to drift kilometers away across farm fields. Dual deployment solves this:\n' +
          '1. At Apogee: The computer fires a small drogue parachute (or streamer). The rocket descends quickly at 15 to 20 m/s without wind drift.\n' +
          '2. At 150 meters (500 ft): A second barometric charge fires, blowing open the main large parachute for a pillow-soft touchdown right next to the launch pad!',
      },
    ],
    keyPoints: [
      'Altimeters detect peak apogee by measuring atmospheric pressure changes in real time',
      'Always drill 2–3 static vent holes in the E-bay so atmospheric pressure can be sensed',
      'Dual deployment drops rockets quickly on a drogue before opening the main parachute at 150m',
      'Isolate all electronics from corrosive black powder ejection charge gases',
    ],
    xpReward: 60,
  },
  {
    id: 'comp-8',
    category: 'components',
    icon: Compass,
    color: 'green',
    title: 'Launch Lugs & Ground Equipment',
    tagline: 'The essential launchpad hardware ensuring safe liftoff velocity.',
    summary: 'Why launch rods are required, launch lugs, blast deflectors, and electrical controllers.',
    sections: [
      {
        heading: 'Why Rockets Cannot Take Off Without a Launch Rod',
        body: 'At the moment of ignition ($t = 0$), the rocket sits stationary on the pad with zero velocity ($v = 0$). Because aerodynamic fins require moving air to generate restoring force, the rocket’s fins produce zero stability at liftoff! If a gust of wind hits the rocket in the first 0.2 seconds, it will tip over horizontally. The launch rod holds the rocket straight until it accelerates to at least 13 m/s (45 km/h), where the fins take over stabilization.',
      },
      {
        heading: 'The Launch Lug: Alignment and Placement',
        body: 'A launch lug is a small straw-like paper or brass tube glued along the body tube. It slides over the launch rod on the pad:\n' +
          '• Placement: Glue it directly along the Center of Gravity (CG) line, centered halfway between two fins so it does not interfere with fin fillets.\n' +
          '• Alignment: Must be 100% parallel to the centerline of the body tube. An angled launch lug will bind on the launch rod, causing a catastrophic pad hangup!',
      },
      {
        heading: 'Ground Support Equipment (GSE)',
        body: 'Every launch requires three pieces of ground support hardware:\n' +
          '1. The Launch Pad: A sturdy tripod holding the 1/8-inch or 3/16-inch steel launch rod vertical (or angled within 20° of vertical).\n' +
          '2. Metal Blast Deflector: A steel plate directly below the rocket nozzle that shields the tripod and ground from the 1,500°C rocket flame.\n' +
          '3. Electrical Launch Controller: A handheld firing box with a physical safety key interlock, continuity LED, and firing button powered by a 6V to 12V battery.',
      },
    ],
    keyPoints: [
      'Rockets have zero fin stabilization at liftoff; the launch rod holds them straight until 13 m/s',
      'The launch lug must be glued exactly parallel to the airframe centerline to prevent binding',
      'A steel blast deflector plate prevents scorching the launchpad and dry grass',
      'Electrical launch controllers require a removable safety key for cadet protection',
    ],
    xpReward: 50,
  },
  {
    id: 'comp-9',
    category: 'components',
    icon: Layers,
    color: 'orange',
    title: 'Materials Engineering & Composites',
    tagline: 'Balancing structural strength against dead weight.',
    summary: 'Cardboard vs balsa vs 3D printed PLA vs fiberglass vs carbon fiber.',
    sections: [
      {
        heading: 'The Holy Grail of Rocketry: Strength-to-Weight Ratio',
        body: 'Every single gram of dead weight you add to your airframe reduces apogee altitude by approximately 1.5 to 2.5 meters on standard motors. The fundamental challenge of aerospace engineering is selecting materials that can survive 200 km/h wind shear, motor combustion heat, and high-G launch acceleration while staying as light as a feather. Hobbyists use 5 primary materials classes across low, mid, and high-power rocketry.',
      },
      {
        heading: 'Spiral-Wound Kraft Paper & Glassine Coating',
        body: 'Used in 90% of model rocketry (Estes, Quest). Kraft paper is spiral-wrapped around precision steel mandrels with wood glue. The exterior is coated in ultra-thin glassine paper for a silky smooth finish.\n\n' +
          '• Density: ~0.75 g/cm³ (very light).\n' +
          '• Max Speed: Mach 0.4 (~450 km/h) before paper skin wrinkles.\n' +
          '• Pro Tip: Lightly scuff the shiny glassine with 320-grit sandpaper before gluing fins; otherwise glue only adheres to the thin outer skin rather than the structural fibers.',
      },
      {
        heading: 'Balsa Wood Grain Orientation (The Grain Direction Rule)',
        body: 'Balsa wood is nature’s cellular composite—light as foam, yet strong as steel along its grain! However, balsa has almost ZERO strength across the cross-grain.\n\n' +
          '• Critical Rule: The wood grain MUST always run parallel to the leading edge of the fin! If you cut a fin with the grain running parallel to the body tube, the fin will snap in half the millisecond your rocket leaves the launch rail!\n' +
          '• Grain Types: C-grain balsa (mottled appearance) is the stiffest and resists warping during humid launch mornings.',
      },
      {
        heading: '3D Printing Rockets: PLA vs PETG vs ASA',
        body: 'Desktop 3D printing revolutionizes custom nose cones, fin cans, and avionics sleds:\n\n' +
          '• PLA: Easy to print, stiff, but deforms in a hot car on sunny launch days (glass transition ~55°C).\n' +
          '• PETG: Excellent impact toughness and heat resistance up to 75°C. Great for shock cord anchors and motor retainers.\n' +
          '• ASA / ABS: UV-resistant and sandable with acetone vapor smoothing for mirror finishes.\n' +
          '• Print Settings: Always use 2 outer perimeters and 10%–15% Gyroid infill. Avoid 100% solid infill—it makes the nose cone dangerously heavy and kills your altitude.',
      },
      {
        heading: 'Fiberglass & Carbon Fiber Wet-Layup for Mach 1+',
        body: 'When flying composite F, G, and H motors, cardboard and balsa will shred apart from aerodynamic flutter. High-power builders use G10 Garolite fiberglass sheets and braided carbon fiber sleeves soaked in two-part aerospace epoxy. Tip-to-tip fiberglassing bonds the fins directly to the internal motor tube through slots cut into the body tube.',
        formula: 'Specific Strength = Tensile Strength / Density (Carbon Fiber: 2,450 kN·m/kg vs Balsa: 120 kN·m/kg)',
      },
    ],
    keyPoints: [
      'Always orient balsa grain parallel to the fin leading edge to prevent mid-air snapping',
      'Sand shiny glassine paper coating before gluing to create a deep structural bond',
      '3D print nose cones with 2 walls and 12% Gyroid infill for maximum strength at minimum mass',
      'High-power rockets require tip-to-tip fiberglassing through the body tube to the motor core',
    ],
    xpReward: 55,
  },
  {
    id: 'comp-10',
    category: 'components',
    icon: Wind,
    color: 'cyan',
    title: 'Fin Aerodynamics & Planform Geometries',
    tagline: 'Comparing trapezoidal, clipped delta, swept, and elliptical wings.',
    summary: 'Lift slopes, aspect ratios, wave drag, and preventing transonic fin flutter.',
    sections: [
      {
        heading: 'The 4 Iconic Fin Planforms Explained',
        body: 'The 2D silhouette shape of a fin is known in aerospace as its planform. Rocket designers choose between 4 classic profiles based on mission objectives:\n\n' +
          '1. Trapezoidal: Standard beginner profile. Straight root, swept leading edge, and flat tip. Provides high aerodynamic lift at subsonic speeds and is simple to cut from balsa.\n' +
          '2. Clipped Delta: The military missile & high-power favorite! Extremely rigid, short span, with a 45° sweep. Moves the Center of Pressure far aft and resists bending stresses.\n' +
          '3. Swept Back: Traditional hobby shape. Swept leading edge and angled trailing edge. Offers moderate drag and good aesthetic appeal.\n' +
          '4. Elliptical: The theoretical ideal of aerodynamic efficiency (like the WWII Spitfire wing). Produces minimum induced drag, but is very difficult to cut and sand by hand.',
      },
      {
        heading: 'What Is Fin Flutter and Why Does It Destroy Rockets?',
        body: 'At speeds exceeding 300 km/h, the air passing over a fin can excite an aerodynamic resonance known as fin flutter. The fin begins to twist and bend back and forth hundreds of times per second. Within 0.1 seconds, the vibrations amplify exponentially until the fin shears completely off the rocket! This is the #1 cause of mid-air structural disintegrations (shreds) in high-speed rocketry.',
      },
      {
        heading: 'How to Prevent Fin Flutter in Your Designs',
        body: '1. Reduce Aspect Ratio: Shorter, wider fins flutter far less than long, narrow fins.\n' +
          '2. Tapered Airfoils: Sanding a rounded leading edge and knife-edge trailing edge reduces vortex shedding.\n' +
          '3. Material Stiffness: Replace thin balsa with aircraft plywood, G10 fiberglass, or laminate the balsa with 1.5 oz fiberglass cloth.\n' +
          '4. Laminated Skin: Applying a single layer of carbon fiber veil stiffens torsional resistance by over 400%.',
        formula: 'Flutter Velocity v_f ∝ √(G · t³ / c³)',
      },
    ],
    keyPoints: [
      'Clipped delta fins provide the highest structural rigidity for high-thrust motors',
      'Trapezoidal fins offer the easiest cutting profile for novice balsa scratch builders',
      'Fin flutter occurs when aerodynamic pressure excites torsional resonance, shredding fins in 0.1s',
      'Short fin spans with wide root chords naturally resist flutter and maintain aero stability',
    ],
    xpReward: 55,
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 2: FLIGHT PHYSICS & HOW ROCKETS WORK (5 DEEP DIVES)
   ───────────────────────────────────────────────────────────── */
const FLIGHT_PHYSICS_LESSONS = [
  {
    id: 'phys-1',
    category: 'flight_physics',
    icon: Activity,
    color: 'cyan',
    title: 'The 6 Phases of Rocket Flight',
    tagline: 'From launchpad ignition to soft recovery touchdown.',
    summary: 'A millisecond-by-millisecond breakdown of the complete rocketry flight profile.',
    sections: [
      {
        heading: 'Phase 1: Ignition & Launch Rail Exit (t = 0.0s to 0.2s)',
        body: 'When electrical current hits the igniter wire, it flashes at 300°C, igniting the propellant grain. Pressure inside the motor chamber builds to 60 atmospheres in 15 milliseconds. High-pressure gas accelerates through the De Laval nozzle, generating a peak liftoff thrust spike that throws the rocket upward. The steel launch rod holds the vehicle straight until it accelerates to at least 13 m/s (45 km/h)—the critical rail exit speed where aerodynamic fins begin producing stabilizing lift.',
      },
      {
        heading: 'Phase 2: Powered Boost Phase (t = 0.2s to 1.8s)',
        body: 'During powered boost, the motor burns steadily (6 Newtons for C6, 12 Newtons for D12). The vehicle accelerates at 8G to 15G, punching through low-altitude turbulence. Frontal aerodynamic pressure peaks at a moment called Max Q (Maximum Dynamic Pressure), generating maximum aerodynamic drag and fin bending stress. At the end of propellant burnout, the rocket achieves its maximum speed (Burnout Velocity, typically 180 to 450 km/h!).',
        formula: 'F_net = Thrust - Weight - Drag = m · a',
      },
      {
        heading: 'Phase 3: Silent Coast Phase (t = 1.8s to 6.5s)',
        body: 'This is the most graceful phase of rocketry! The motor has burned out completely, but the rocket has immense kinetic energy. Like a baseball thrown into the sky, it climbs upward against gravity, trading velocity for altitude. Inside the motor casing, a slow-burning delay smoke grain burns at 1 mm/sec, trailing a bright white smoke puff so spectators can track the vehicle as it decelerates toward zero vertical speed.',
      },
      {
        heading: 'Phase 4: Peak Apogee & Parachute Ejection (t = 6.5s to 7.0s)',
        body: 'At the exact top of the flight arc, vertical velocity drops to exactly 0.0 m/s. This point is called Apogee. At this precise instant, the delay grain burns into the forward ejection cavity. The loose black powder charge ignites with a loud "POP!", instantly generating a pulse of hot gas that pressurizes the sealed body tube to 1.5 atmospheres, blowing the nose cone and folded parachute cleanly out into the slipstream.',
      },
      {
        heading: 'Phase 5: Parachute Canopy Inflation & Descent',
        body: 'The relative airflow catches the parachute canopy petals, blossoming them into a hemispherical dome. The vehicle decelerates from freefall to a gentle terminal descent velocity of 3.5 to 5.0 meters per second (12 to 18 km/h). Air bleeds smoothly through the apex spill hole in the center of the canopy, damping pendulum oscillations so the rocket does not swing violently back and forth.',
        formula: 'v_terminal = √( (2 · m · g) / (ρ · A · C_d) )',
      },
      {
        heading: 'Phase 6: Touchdown & Post-Flight Field Inspection',
        body: 'The rocket lands safely on grassy turf. Cadets perform the 3-step post-flight safety ritual: 1) Verify the motor casing is cool to the touch and remove the spent engine casing; 2) Inspect fin fillets for hairline stress cracks caused by landing impacts; 3) Check the elastic shock cord for scorch marks or tears before prepping the vehicle for its next launch!',
      },
    ],
    keyPoints: [
      'Minimum rail exit velocity must exceed 13 m/s for fins to generate aerodynamic control',
      'Burnout velocity occurs at the instant motor thrust ceases; all subsequent climb is coasting',
      'Apogee occurs when vertical velocity equals exactly zero—the optimal moment for ejection',
      'The center spill hole in a parachute stops pendulum swinging and prevents tree drifts',
    ],
    xpReward: 60,
  },
  {
    id: 'phys-2',
    category: 'flight_physics',
    icon: Target,
    color: 'orange',
    title: 'Barrowman Aerodynamic Stability Law',
    tagline: 'The mathematical balance that keeps rockets flying true.',
    summary: 'Center of Gravity (CG), Center of Pressure (CP), and the 1.0 to 2.5 caliber rule.',
    sections: [
      {
        heading: 'The Two Opposing Points: CG vs CP',
        body: 'Every vehicle flying through the atmosphere has two invisible mathematical balance points:\n\n' +
          '• Center of Gravity (CG): The physical balance point where all weight is centered. The rocket can balance horizontally on your finger at this exact station.\n' +
          '• Center of Pressure (CP): The aerodynamic pivot point where all wind forces (nose lift, tube drag, and fin lift) combine and act on the airframe.',
      },
      {
        heading: 'The Barrowman Caliber Rule: Why Tail-Heavy Rockets Crash',
        body: 'Here is the supreme rule of aerospace safety: The Center of Gravity MUST ALWAYS be located forward of the Center of Pressure!\n\n' +
          '• Distance between CG and CP: Known as the Static Margin.\n' +
          '• Measurement Unit: Measured in Calibers (one caliber = 1 body tube diameter).\n' +
          '• Safe Window: 1.0 to 2.5 Calibers.\n' +
          '• If CG is Behind CP (< 0 cal): The rocket is dynamically unstable! As soon as it leaves the launch rod, wind pushing on the tail will cause it to flip end-over-end and crash.\n' +
          '• If Static Margin > 3.5 Calibers (Over-Stable): The rocket will aggressively weathercock, turning horizontally into any crosswind and flying parallel to the ground!',
        formula: 'Static Margin (calibers) = (X_cp - X_cg) / Body_Diameter   [Ideal: 1.0 to 2.5 cal]',
      },
      {
        heading: 'How Fins Create Restoring Aerodynamic Torque',
        body: 'Imagine an arrow: the heavy steel arrowhead is at the front (CG forward), and light feathers are at the back (CP aft). When a wind gust kicks the tail to the right, the fins encounter airflow at an angle of attack. This generates an aerodynamic lift force that pushes the tail back to the left, pivoting around the CG! If fins were placed at the nose, that lift would push the rocket even further off course, causing immediate tumbling.',
      },
      {
        heading: 'The 30-Second Cardboard Cutout Method for Finding CP',
        body: 'If you do not have a computer running Barrowman equations, use the legendary cardboard cutout technique invented in the 1960s:\n' +
          '1. Trace the exact 2D side silhouette of your rocket (nose, body, and fins) onto a sheet of stiff corrugated cardboard.\n' +
          '2. Cut out the silhouette with scissors.\n' +
          '3. Balance the cardboard cutout horizontally on a ruler or knife-edge.\n' +
          '4. Mark this balance point: this is the Center of Lateral Area (CLA), which serves as a safe conservative approximation of Center of Pressure (CP)!\n' +
          '5. If your fully assembled rocket’s actual balance point (CG) is at least one body diameter ahead of this cutout mark, your rocket will fly stable!',
      },
    ],
    keyPoints: [
      'Center of Gravity (CG) MUST be at least 1.0 to 2.5 body diameters forward of Center of Pressure (CP)',
      'Over-stable rockets (> 3.5 cal) suffer severe weathercocking, turning sideways into wind gusts',
      'Adding nose ballast weight shifts CG forward; enlarging aft fins shifts CP backward',
      'The cardboard cutout silhouette test provides a fast physical check for subsonic stability',
    ],
    xpReward: 65,
  },
  {
    id: 'phys-3',
    category: 'flight_physics',
    icon: Flame,
    color: 'orange',
    title: 'Motor Selection & The 5:1 Thrust-to-Weight Law',
    tagline: 'Calculating liftoff acceleration to prevent catastrophic ground arcs.',
    summary: 'The Newton’s Second Law formula, minimum 5:1 TWR rule, and delay selection.',
    sections: [
      {
        heading: 'Newton’s Second Law on the Launchpad',
        body: 'When your rocket sits on the launchpad, gravity pulls it downward with weight W = m · g. To accelerate upward off the launch rail, the motor thrust (T) must not only exceed the rocket’s weight—it must exceed it by a wide margin!\n\n' +
          '• If Thrust = Weight (TWR = 1.0): Net force is zero. The rocket sits on the pad burning fuel without moving!\n' +
          '• If TWR = 2.0 to 3.0: The rocket lifts off painfully slowly, leaves the 1-meter launch rod at only 4 m/s, gets pushed sideways by a light breeze, and arcs horizontally into the ground (lawn dart).\n' +
          '• The 5:1 Aerospace Safety Law: A safe model rocket must have a liftoff Thrust-to-Weight Ratio of at least 5:1! Average motor thrust must be at least 5 times the vehicle’s launch weight.',
        formula: 'TWR = Average_Thrust (N) / (Total_Mass_kg · 9.81 m/s²)   ≥   5.0',
      },
      {
        heading: 'Worked Example: Sizing a Motor for an 80-Gram Rocket',
        body: 'Let’s calculate whether an Estes B6-4 motor is safe for an 80-gram (0.080 kg) cadet rocket:\n\n' +
          '1. Calculate Vehicle Weight: W = 0.080 kg · 9.81 m/s² = 0.785 Newtons.\n' +
          '2. Check Motor Average Thrust: The number 6 in B6-4 indicates 6.0 Newtons of average thrust.\n' +
          '3. Calculate TWR: TWR = 6.0 N / 0.785 N = 7.64:1!\n' +
          '4. Conclusion: 7.64 is well above the 5:1 threshold. The rocket will accelerate off the rod at over 65 m/s² (~6.6 Gs), reaching safe aerodynamic speed in under 0.15 seconds!',
      },
      {
        heading: 'Choosing the Right Ejection Delay (-3 vs -5 vs -7)',
        body: 'What delay number should you pick? The delay must match the time it takes the rocket to coast from motor burnout to peak apogee:\n\n' +
          '• Light Rockets (Low Drag / High Coast): Need longer delays (-5 or -7). If you put a short -3 on a light rocket, the parachute will blow out while the rocket is still screaming upward at 150 km/h, ripping the parachute off!\n' +
          '• Heavy Rockets (High Drag / Rapid Deceleration): Need shorter delays (-3 or -4). A heavy rocket bleeds speed fast; a long delay causes it to arc over and dive downward before the chute pops.',
      },
    ],
    keyPoints: [
      'Liftoff Thrust-to-Weight Ratio (TWR) must be at least 5:1 to guarantee safe rail exit velocity',
      'The initial letter doubles total energy: B = 5 Ns, C = 10 Ns, D = 20 Ns, E = 40 Ns',
      'Light rockets need longer ejection delays (-5 or -7); heavy rockets need shorter delays (-3)',
      'Underpowered flights (TWR < 4) produce dangerous ground arcs and fail to achieve fin control',
    ],
    xpReward: 60,
  },
  {
    id: 'phys-4',
    category: 'flight_physics',
    icon: Cpu,
    color: 'blue',
    title: 'The Tsiolkovsky Rocket Equation',
    tagline: 'The foundational mathematical equation of all space travel.',
    summary: 'Mass ratios, specific impulse (Isp), and why staging is mandatory for orbit.',
    sections: [
      {
        heading: 'Konstantin Tsiolkovsky’s Mathematical Breakthrough (1903)',
        body: 'In 1903, Russian schoolteacher Konstantin Tsiolkovsky published the single most important mathematical formula in aerospace history. It states that the velocity change (Δv) a rocket can achieve depends on only two factors: 1) The exhaust velocity of its burning propellant (I_sp · g_0); and 2) The natural logarithm of its initial wet mass divided by its final dry mass (m_0 / m_dry).',
        formula: 'Δv = I_sp · g_0 · ln( m_0 / m_dry )',
      },
      {
        heading: 'The Tyranny of the Rocket Equation',
        body: 'Notice the natural logarithm (ln) in the formula! A logarithm grows very slowly. To double your final speed, you don’t double your fuel—you must square your fuel mass! To reach Low Earth Orbit (Δv = 9,400 m/s), an orbital rocket must be between 88% and 94% pure propellant by weight. The structural metal, computers, engines, and payload make up only 6% to 12% of the entire launchpad mass.',
      },
      {
        heading: 'Specific Impulse (I_sp): The Fuel Efficiency Metric',
        body: 'Specific Impulse (measured in seconds) is the fuel efficiency rating of rocket propellant:\n\n' +
          '• Black Powder (Estes Motors): I_sp ≈ 80 to 90 seconds.\n' +
          '• APCP Composite (AeroTech Solid Boosters): I_sp ≈ 180 to 220 seconds.\n' +
          '• Kerosene / LOX (SpaceX Merlin 1D): I_sp ≈ 311 seconds (sea level).\n' +
          '• Methane / LOX (SpaceX Raptor 3): I_sp ≈ 350 seconds.\n' +
          '• Liquid Hydrogen / LOX (Space Shuttle SSME / SLS): I_sp ≈ 453 seconds (vacuum).',
      },
      {
        heading: 'Why Multi-Staging Solves the Equation',
        body: 'Because carrying empty metal tanks into space is mathematically prohibitive, staging drops empty mass along the way. When Stage 1 separates at Mach 6, the remaining Stage 2 vehicle starts its burn with an already-high initial velocity, resetting the mass ratio (m_0 / m_dry) and allowing small engines to easily propel satellites into orbit.',
      },
    ],
    keyPoints: [
      'The Tsiolkovsky equation relates speed change (Δv) directly to exhaust speed and mass ratio',
      'Over 90% of an orbital rocket’s liftoff weight is pure propellant',
      'Specific Impulse (Isp) is the efficiency rating: APCP solid fuel gives 2.5x more efficiency than black powder',
      'Staging discards dead tankage mass, unlocking orbital speeds (28,000 km/h) with compact upper stages',
    ],
    xpReward: 65,
  },
  {
    id: 'phys-5',
    category: 'flight_physics',
    icon: Wind,
    color: 'cyan',
    title: 'Atmospheric Drag, Terminal Velocity & Apogee',
    tagline: 'Calculating aerodynamic drag forces, terminal descent, and peak altitude.',
    summary: 'The drag equation, dynamic pressure (q), and parachute terminal sink rates.',
    sections: [
      {
        heading: 'The Aerodynamic Drag Equation',
        body: 'As your rocket speeds through the atmosphere, air molecules resist its motion with a force known as aerodynamic drag. Drag opposes velocity and increases with the square of speed! If you double your rocket’s speed from 100 km/h to 200 km/h, the air resistance does NOT double—it increases by 400% (4x)!',
        formula: 'F_drag = 1/2 · ρ · v² · C_d · A',
      },
      {
        heading: 'Breaking Down the Drag Coefficient (C_d)',
        body: 'The total drag coefficient (C_d) of a model rocket is the sum of 4 distinct aerodynamic components:\n\n' +
          '1. Nose Cone Wave/Pressure Drag: ~0.15 to 0.35 (determined by nose profile).\n' +
          '2. Skin Friction Drag: ~0.10 to 0.25 (air friction along body tube finish—glossy paint reduces this by 30%!).\n' +
          '3. Base Drag: ~0.10 to 0.20 (low-pressure vacuum turbulence created behind the blunt flat motor nozzle).\n' +
          '4. Fin Interference Drag: ~0.08 to 0.15 (turbulence where fin root meets body tube—smooth fillets reduce this).\n' +
          'Typical Total Model Rocket C_d = 0.45 to 0.65.',
      },
      {
        heading: 'Calculating Parachute Terminal Descent Rate',
        body: 'When your parachute deploys, downward gravitational pull equals upward aerodynamic drag force (Weight = F_drag). The rocket stops accelerating and descends at a constant terminal sink velocity:\n\n' +
          '• Target Safe Rate: 3.5 to 5.0 m/s (12 to 18 km/h). This guarantees a soft landing on grass with zero fin breakage.\n' +
          '• If Sink Rate > 7.0 m/s: Parachute is undersized; landing impact will snap fins or crack the motor mount.\n' +
          '• If Sink Rate < 2.5 m/s: Parachute is oversized; vehicle will float in wind currents for 5+ minutes and drift kilometers into trees!',
      },
    ],
    keyPoints: [
      'Aerodynamic drag increases with the square of speed (double speed = 4x air resistance)',
      'Polished glossy airframe paint reduces skin friction drag by up to 30%',
      'Parachute terminal descent should be tuned to 3.5–5.0 m/s to prevent broken fins or tree drift',
      'Smooth concave glue fillets at fin roots eliminate aerodynamic vortex drag',
    ],
    xpReward: 60,
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 4: TROUBLESHOOTING & FAILURE PREVENTION GUIDE (8 CARDS)
   ───────────────────────────────────────────────────────────── */
const FAILURE_PREVENTION_GUIDE = [
  {
    id: 'fail-1',
    title: 'The "Lawn Dart" (No Ejection at Apogee)',
    subtitle: 'Rocket arcs over and impacts ground at 200+ km/h without deploying recovery.',
    severity: 'crit',
    severityLabel: 'Critical Danger',
    symptom: 'Rocket reaches peak apogee, arcs downward with nose cone intact, and slams vertically into the dirt.',
    cause: '1) Nose cone shoulder fit was too tight for ejection gas to dislodge; 2) Body tube swelled in humid weather; 3) Motor mount was loose, blowing backward out of the rocket instead of pushing forward.',
    fix: 'Always test the Gravity Slip Rule: hold inverted and tap wrist—nose must slide freely. Sand tight plastic shoulders with 220-grit paper. Ensure forward engine block is solidly epoxied.',
    proTip: 'Dusting the inside of the body tube with talcum powder eliminates plastic-on-paper sticking friction in hot summer weather.',
  },
  {
    id: 'fail-2',
    title: 'The "Zipper Effect" (Stripped Airframe)',
    subtitle: 'Shock cord rips a clean lengthwise tear through the paper tube upon ejection.',
    severity: 'high',
    severityLabel: 'High Damage',
    symptom: 'The parachute deploys, but the upper rim of the body tube has a 5cm to 15cm jagged slit cut straight through it.',
    cause: 'Ejection occurred while the rocket was still traveling at high velocity (over 100 km/h). Motor delay was too short (-3 instead of -5), causing ejection before the rocket slowed to apogee.',
    fix: 'Use correct delay for vehicle mass so ejection fires at zero vertical speed. Replace standard elastic cord with a Kevlar shock cord anchored to the motor mount and install a cardstock or fiberglass reinforcement ring inside the tube rim.',
    proTip: 'Apply a thin coat of thin CA (superglue) inside the top 2 inches of the body tube; it soaks into the paper fibers, making it as tough as fiberglass.',
  },
  {
    id: 'fail-3',
    title: 'Severe Weathercocking (Horizontal Flight Arc)',
    subtitle: 'Rocket turns aggressively into crosswinds and flies horizontally parallel to the ground.',
    severity: 'high',
    severityLabel: 'Trajectory Hazard',
    symptom: 'Immediately after leaving the rod, the rocket pitches 45° to 70° toward the direction of the wind.',
    cause: 'The rocket is over-stable (Static Margin > 3.5 to 4.0 calibers). The aft fins are excessively large; when crosswinds push the tail, the fins generate overpowering restoring torque that turns the rocket directly into the breeze.',
    fix: 'Trim oversized fin span down to maintain a balanced 1.5 to 2.0 caliber margin. Never launch in winds exceeding 20 km/h. Angle the launch rod 5° downwind so initial drift counteracts weathercocking.',
    proTip: 'A rocket with 1.5 calibers of stability resists wind gusts far better than an overly stable rocket with 4.0 calibers.',
  },
  {
    id: 'fail-4',
    title: 'Fin Flutter & In-Flight Structural Shredding',
    subtitle: 'Loud buzzing or fluttering sound followed by fins snapping off in mid-air.',
    severity: 'crit',
    severityLabel: 'Airframe Destruction',
    symptom: 'During peak boost velocity, the rocket suddenly spins violently or disintegrates into fragments with fins raining down.',
    cause: 'Aerodynamic pressure coupled with thin, flexible balsa wood fins at speeds exceeding Mach 0.4. The fin twisted and bent in rapid resonance until the wood sheared along the grain.',
    fix: 'Orient balsa grain parallel to the leading edge. For D, E, and composite motors, laminate balsa with 2 oz fiberglass cloth or upgrade to 1/16" G10 Garolite fiberglass. Pull thick epoxy fillets on both sides.',
    proTip: 'Clipped delta and low-aspect-ratio fin shapes naturally resist flutter because their short span minimizes aerodynamic twisting leverage.',
  },
  {
    id: 'fail-5',
    title: 'CATO (Catastrophic Motor Failure on Pad)',
    subtitle: 'Motor casing ruptures on ignition with a loud explosion and fire cloud.',
    severity: 'crit',
    severityLabel: 'Explosion Risk',
    symptom: 'Upon pressing the launch button, the motor explodes instantly inside the rocket, blowing the engine mount apart.',
    cause: '1) Propellant grain had internal hairline cracks from being dropped on concrete, creating massive burning surface area; 2) Clay nozzle was chipped or blocked.',
    fix: 'Never fly a motor that has been dropped on a hard surface. Store motors in dry, temperature-controlled containers. Ensure no dirt or debris blocks the nozzle throat before inserting igniters.',
    proTip: 'Always maintain the NAR minimum safety standoff distance of at least 5 meters (15 feet) for model rockets and 10 meters (30 feet) for high-power.',
  },
  {
    id: 'fail-6',
    title: 'Melted / Fused Parachute Canopy',
    subtitle: 'Parachute pops out as a scorched, melted plastic lump that fails to open.',
    severity: 'high',
    severityLabel: 'Recovery Failure',
    symptom: 'The ejection charge fires cleanly, but the plastic or nylon canopy never unfolds because the petals are fused together by heat.',
    cause: 'Insufficient flameproof recovery wadding was packed between the motor and parachute, allowing 800°C ejection gas and glowing embers to burn through the canopy.',
    fix: 'Always pack 3 to 4 sheets of crumpled flameproof wadding (loosely packed like a cotton ball). Better yet, install a permanent Nomex flame shield blanket attached to the shock cord.',
    proTip: 'Dusting the parachute with cornstarch or baby powder stops plastic layers from sticking together in hot, humid launch environments.',
  },
  {
    id: 'fail-7',
    title: 'Launch Lug Binding & Pad Hangup',
    subtitle: 'Rocket accelerates slowly, vibrates on the launch rod, or sticks on the rail.',
    severity: 'med',
    severityLabel: 'Liftoff Threat',
    symptom: 'The rocket hesitates on the pad, rattles violently as it leaves the rod, and wobbles off the rail with low velocity.',
    cause: '1) The launch lug was glued at an angle relative to the body tube; 2) The steel launch rod is dirty, rusty, or bent; 3) Paint overspray got inside the launch lug straw.',
    fix: 'Use the doorframe alignment method to glue launch lugs 100% parallel to the airframe centerline. Clean the launch rod with fine #0000 steel wool before every flight session.',
    proTip: 'Roll a small piece of 400-grit sandpaper around a toothpick and clean the inside of your launch lug before heading to the pad.',
  },
  {
    id: 'fail-8',
    title: 'Underpowered Thrust Deficit & Ground Arc',
    subtitle: 'Rocket takes off sluggishly, fails to reach vertical speed, and arcs into the grass.',
    severity: 'high',
    severityLabel: 'Underpowered Arc',
    symptom: 'Liftoff is very slow and lazy; before reaching 30 meters, the rocket curves into an arc and impacts the ground under thrust.',
    cause: 'Vehicle launch weight is too high for the motor’s average thrust (Thrust-to-Weight Ratio was < 4.0:1). The fins never achieved sufficient airflow to stabilize the rocket.',
    fix: 'Weigh your flight-ready rocket on a digital kitchen scale before launch. Verify motor average thrust in Newtons is at least 5x the vehicle weight in Newtons (TWR ≥ 5:1). Upgrade motor class (e.g. from A8 to B6 or C6).',
    proTip: 'Heavy payloads, cameras, or excessive paint coats quickly overload small 18mm motors. Strip dead weight or upgrade to a 24mm D12 engine.',
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 5: MOTOR SELECTION & SIZING MATRIX
   ───────────────────────────────────────────────────────────── */
const MOTOR_SELECTION_MATRIX = [
  {
    category: 'Micro Sport Rocket',
    weightRange: '10g – 25g (0.3 – 0.9 oz)',
    tubeSize: 'BT-5 (13.8 mm) / BT-20',
    motors: '1/2A6-2, A8-3, A10-3T',
    twr: '8.5:1 – 14.0:1',
    apogee: '75m – 160m (250 – 520 ft)',
    fieldSize: 'Small Park / Schoolyard (50m × 50m)',
    recovery: 'Mylar Streamer (18" × 1")',
    notes: 'Fast acceleration, minimal wind drift. Best for backyard sport and beginner flights.',
  },
  {
    category: 'Standard Cadet Sport',
    weightRange: '30g – 65g (1.0 – 2.3 oz)',
    tubeSize: 'BT-20 (18.7 mm) / BT-50',
    motors: 'A8-3, B6-4, C6-5',
    twr: '6.5:1 – 10.5:1',
    apogee: '120m – 290m (400 – 950 ft)',
    fieldSize: 'Soccer Field / Athletic Complex (100m × 100m)',
    recovery: '12" (30cm) Plastic Parachute',
    notes: 'The world’s most popular model rocketry class (Estes Alpha, Big Bertha). Reliable and safe.',
  },
  {
    category: 'Payload & Camera Lifter',
    weightRange: '70g – 140g (2.5 – 5.0 oz)',
    tubeSize: 'BT-50 (24.8 mm) / BT-55',
    motors: 'C6-3, C11-3, D12-5',
    twr: '5.5:1 – 9.0:1',
    apogee: '140m – 340m (460 – 1,100 ft)',
    fieldSize: 'Large Park / Open Meadow (150m × 150m)',
    recovery: '18" (45cm) Ripstop Nylon Parachute',
    notes: 'Carries altimeters, egg capsules, and micro cameras. Requires short delays (-3) for heavy C motors.',
  },
  {
    category: 'Mid-Power Aerobee',
    weightRange: '150g – 320g (5.3 – 11.3 oz)',
    tubeSize: 'BT-55 (34 mm) / BT-60 (41.6 mm)',
    motors: 'D12-3, E12-4, E16-6, E30-4T',
    twr: '5.2:1 – 8.5:1',
    apogee: '250m – 550m (820 – 1,800 ft)',
    fieldSize: 'Club Launch Field (300m × 300m)',
    recovery: '24" (60cm) Parachute with Spill Hole',
    notes: 'Transition into composite APCP fuels (E30). Massive flame plumes and deep audible roar.',
  },
  {
    category: 'High-Power Transonic Level 1',
    weightRange: '350g – 950g (12.3 – 33.5 oz)',
    tubeSize: 'BT-60 / BT-80 (66 mm) / 29mm Fiber',
    motors: 'F39-6T, G80-7T, H128W',
    twr: '6.0:1 – 12.0:1',
    apogee: '450m – 1,200m (1,500 – 4,000 ft)',
    fieldSize: 'NAR / Tripoli Range (500m × 500m)',
    recovery: 'Dual Deployment (Drogue @ Apogee, Main @ 150m)',
    notes: 'Supersonic speeds (Mach 0.8+). Requires electronic barometric altimeter E-bay and Tripoli/NAR certification.',
  },
  {
    category: 'Heavy Lifter / Cluster Core',
    weightRange: '500g – 1,500g (1.1 – 3.3 lbs)',
    tubeSize: 'BT-80 / 38mm / 54mm Airframe',
    motors: '3x D12 Cluster, G76, H180, I200',
    twr: '5.0:1 – 9.5:1',
    apogee: '400m – 1,600m (1,300 – 5,200 ft)',
    fieldSize: 'Wide Open Desert / Farm Range (1km × 1km)',
    recovery: '36" (90cm) Heavy Parachute with Kevlar Harness',
    notes: 'Multi-engine clustered ignition or high-impulse I-class propulsion. High dynamic pressure.',
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 3: STEP-BY-STEP DIY BUILD TUTORIAL (9 CLEAR STEPS)
   ───────────────────────────────────────────────────────────── */
const DIY_STEPS = [
  {
    step: 1,
    title: 'Workspace & Tools Setup',
    badge: 'PREPARATION',
    desc: 'Setting up your cadet construction desk with safe, accessible tools.',
    details: [
      'Hobby Knife with fresh #11 sharp blades for clean cuts.',
      'Sanding block with 220-grit and 400-grit sandpaper.',
      'Aliphatic resin wood glue (Titebond II) or 5-minute epoxy (never use hot glue—it softens in summer heat!).',
      'Metal straightedge ruler and pencil.',
      'Masking tape and wax paper to protect your desk surface.',
      'Safety glasses for cutting balsa and launching.',
    ],
    proTip: 'Work on a cutting mat or thick cardboard sheet so you do not damage your desk when scoring tubes.',
  },
  {
    step: 2,
    title: 'Marking the Airframe Lines',
    badge: 'AIRFRAME',
    desc: 'Drawing perfectly straight alignment lines along the cylindrical tube.',
    details: [
      'Take a standard doorframe or aluminum angle bracket from your house.',
      'Lay the body tube snugly into the inside corner of the doorframe.',
      'Hold a pencil against the doorframe corner and slide it along the tube. This guarantees a mathematically straight line parallel to the tube axis!',
      'Using a printed fin alignment guide (or wrapping a strip of paper with 3 or 4 equal marks), mark lines for each fin at 120° (3 fins) or 90° (4 fins).',
      'Mark one line halfway between two fins for the launch lug.',
    ],
    proTip: 'The doorframe trick is the fastest way to get straight longitudinal lines without expensive specialty tools.',
  },
  {
    step: 3,
    title: 'Assembling the Motor Mount',
    badge: 'PROPULSION CORE',
    desc: 'Building the internal engine retaining tube and centering rings.',
    details: [
      'Make a small 1/8-inch slit 2.5 inches from the aft end of the motor tube.',
      'Slide the forward tab of the spring steel engine hook into the slit.',
      'Wrap a 1/2-inch wide strip of masking tape around the tube to hold the hook flat.',
      'Glue the green forward thrust block ring inside the front of the motor tube against the hook.',
      'Slide the two centering rings over the tube (one at the front, one at 1/2 inch from the back) and glue them with fillets on both sides.',
      'Allow the assembly to dry completely for 15 minutes.',
    ],
    proTip: 'Check that the engine hook springs freely over a dummy motor casing before inserting it into the rocket.',
  },
  {
    step: 4,
    title: 'Installing the Motor Mount in the Tube',
    badge: 'INTEGRATION',
    desc: 'The single-fluid-motion gluing technique.',
    details: [
      'Take a wooden craft stick or dowel and apply a thick ring of wood glue 2 inches inside the rear of the main body tube.',
      'Insert the motor mount assembly from the rear in ONE CONTINUOUS, SMOOTH PUSH until the engine hook extends 1/4 inch past the tube rim.',
      'IMPORTANT: Do NOT stop or hesitate halfway! Wood glue expands paper rapidly; if you pause, the centering ring will seize halfway inside the tube!',
      'Apply an extra glue fillet around the rear centering ring and tube rim.',
    ],
    proTip: 'If the mount feels tight, lightly sand the outer edges of the centering rings before adding glue.',
  },
  {
    step: 5,
    title: 'Shaping, Aligning & Filleting Fins',
    badge: 'AERODYNAMICS',
    desc: 'The double-glue technique and pulling rock-solid fillets.',
    details: [
      'Sand an airfoil onto each fin: round the leading edge and taper the trailing edge like a teardrop.',
      'The Double-Glue Method: Apply a thin bead of wood glue to the fin root edge. Press it against the marked body line for 10 seconds, then pull it away! Wait 60 seconds for the glue to tack up, then press it back into position.',
      'Check alignment using a cardboard fin guide—fins must stick out straight at true 90° or 120° angles.',
      'Let dry for 30 minutes, then apply smooth glue fillets on both sides with your finger.',
    ],
    proTip: 'Glue fillets increase joint strength by over 500% and prevent fins snapping off during touchdown.',
  },
  {
    step: 6,
    title: 'Installing the Launch Lug & Shock Cord',
    badge: 'HARDWARE',
    desc: 'Securing the ground guide and Estes 3-fold paper shock cord mount.',
    details: [
      'Glue the launch lug on the line between two fins, positioned at the Center of Gravity balance point.',
      'Apply glue fillets along both sides of the launch lug.',
      'Fold the classic Estes 3-fold paper shock cord mount: apply glue to section 1, fold over the elastic cord, apply glue to section 2, and fold closed.',
      'Smear glue onto the back of the folded paper mount and press it 1.5 inches down inside the forward open end of the body tube with your thumb.',
    ],
    proTip: 'Tie the other end of the shock cord to the nose cone eyelet with a double fisherman’s knot.',
  },
  {
    step: 7,
    title: 'Packing Wadding & Folding the Parachute',
    badge: 'RECOVERY',
    desc: 'Protecting the canopy and folding petals for instant opening.',
    details: [
      'Loosely crumple 3 to 4 sheets of flameproof recovery wadding and push them down into the body tube above the motor mount.',
      'Test the seal: blow gently down the tube—you should feel slight resistance without complete blockage.',
      'Fold the parachute: hold the canopy by the apex tip, smooth the petals flat, and fold in an accordion "Z-fold" (never roll it into a tight ball!).',
      'Loosely wrap the shroud lines around the folded canopy and insert it on top of the wadding.',
      'Insert the nose cone: verify it slides freely with a light wrist tap when inverted.',
    ],
    proTip: 'Dusting the parachute with a pinch of baby powder prevents plastic petals sticking together in hot weather.',
  },
  {
    step: 8,
    title: 'The Backyard String Swing Stability Test!',
    badge: 'CRITICAL SAFETY',
    desc: 'The legendary physical test to guarantee your rocket will not crash.',
    details: [
      'Load the rocket completely with a fresh motor, parachute, and nose cone (flight-ready condition, without igniter).',
      'Find the Center of Gravity (CG): balance the rocket horizontally on your index finger. Mark this point with a pencil.',
      'Tie a 2-meter (6-foot) piece of strong string around the rocket exactly at the CG mark. Secure it with a small piece of masking tape so it does not slip.',
      'Take the rocket outside into your backyard or an open grassy area.',
      'Hold the string and swing the rocket in a wide horizontal circle around your head at about 20 km/h!',
      'OBSERVE: If the rocket points straight forward into the wind and flies smoothly in a circle, IT IS 100% AERODYNAMICALLY STABLE AND SAFE TO FLY!',
      'TROUBLESHOOT: If the rocket wobbles, turns sideways, or flies tail-first, add modeling clay inside the nose cone tip and re-test until it tracks straight.',
    ],
    proTip: 'The string swing test was invented by aerospace pioneers and is the most reliable hands-on safety check in rocketry.',
  },
  {
    step: 9,
    title: 'Launchday Operations & Electrical Ignition',
    badge: 'FLIGHT OPERATIONS',
    desc: 'Countdown checklist and safe recovery in the field.',
    details: [
      'Clean the steel launch rod with fine steel wool so the launch lug slides with zero friction.',
      'Slide the rocket onto the launch rod and set it on the standoff above the blast deflector.',
      'Insert the electrical igniter deep into the motor nozzle until it touches the propellant grain, and lock it with the orange plug.',
      'Attach micro-clips to the igniter wires—ensure the metal clips do not touch each other or the blast plate!',
      'Step back at least 5 meters (15 feet) for model rockets, or 10 meters (30 feet) for high-power rockets.',
      'Insert the safety key into the launch controller—confirm the bright continuity LED lights up.',
      'Call out the loud countdown: "5 - 4 - 3 - 2 - 1 - LAUNCH!" and press the firing button until liftoff!',
    ],
    proTip: 'In case of a misfire (button pressed but no ignition), WAIT A FULL 60 SECONDS before approaching the pad with the safety key removed.',
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 3: REAL-WORLD AEROSPACE VS MODEL ROCKETS (4 TOPICS)
   ───────────────────────────────────────────────────────────── */
const REAL_WORLD_TOPICS = [
  {
    id: 'rw-1',
    title: 'Why Real Rockets Have Stages (The Tsiolkovsky Secret)',
    tagline: 'The empty water bottle analogy that explains all space missions.',
    content: 'Imagine running a marathon while carrying 10 full water bottles on your back. As you drink each bottle, does it make sense to keep carrying the heavy empty plastic bottle for the next 20 miles? Of course not! You drop it to run faster. That is the Tsiolkovsky Rocket Equation in a nutshell! 90% of a rocket’s total liftoff weight is propellant. Once the lower tanks are empty, carrying those giant metal tanks into orbit is dead weight. By separating Stage 1, the lighter Stage 2 can accelerate to orbital velocity (28,000 km/h) with a fraction of the fuel.',
    stat1: '90% Propellant Mass',
    stat2: 'Stage 1 Cutoff ~ 70 km Altitude',
  },
  {
    id: 'rw-2',
    title: 'Liquid Engines vs Solid Model Rocket Motors',
    tagline: 'Turbopumps spinning at 30,000 RPM vs simple solid propellant grains.',
    content: 'While model rockets use solid propellant grains that burn until exhausted, orbital launch vehicles like Falcon 9 (Merlin engines) and Starship (Raptor engines) burn liquid fuels (RP-1 kerosene or liquid methane) mixed with cryogenic liquid oxygen (-183°C). Liquid engines can be throttled, shut down, and reignited multiple times. Turbopumps driven by pre-burners pump thousands of liters of fuel per second at pressures exceeding 300 atmospheres!',
    stat1: 'Raptor Chamber Pressure ~ 350 bar',
    stat2: 'Throttle Range 40% to 100%',
  },
  {
    id: 'rw-3',
    title: 'SpaceX Falcon 9 Reusability & Grid Fins',
    tagline: 'Landing an orbital booster on a floating drone ship at sea.',
    content: 'For 60 years, all rockets were thrown into the ocean after a single flight. SpaceX changed aerospace history by making the Falcon 9 first stage reusable. After stage separation at Mach 6, cold-gas nitrogen thrusters flip the 70-meter booster around. Four titanium grid fins unfold to steer the booster through supersonic atmospheric entry, while three Merlin engines reignite for a precision "suicide burn" deceleration, touching down on four carbon-fiber landing legs with centimeter accuracy.',
    stat1: '300+ Successful Booster Landings',
    stat2: 'Titanium Grid Fins resist 1,000°C',
  },
  {
    id: 'rw-4',
    title: 'NASA Saturn V: The Apollo Moon Giant',
    tagline: 'The most powerful machine ever flown by human beings.',
    content: 'Standing 111 meters tall and weighing 2,800 metric tons, the Saturn V carried astronauts to the Moon from 1968 to 1972. Its first stage was powered by 5 monstrous F-1 rocket engines burning 15 metric tons of kerosene and liquid oxygen per second. The roar of the Saturn V generated 160 decibels of sound and registered on seismographs across the entire state of Florida!',
    stat1: '34.5 Million Newtons Liftoff Thrust',
    stat2: '140 Metric Tons to Low Earth Orbit',
  },
  {
    id: 'rw-5',
    title: 'SpaceX Starship & Mechazilla Chopstick Catch',
    tagline: 'Catching a 5,000-ton rocket booster mid-air with mechanical tower arms.',
    content: 'Standing 121 meters tall, Starship and its Super Heavy booster represent the next era of fully reusable spaceflight. Instead of landing on heavy deployable legs (which add dead weight to orbit), the 71-meter booster performs a reverse boostback burn, hovers next to the orbital launch mount with 3 gimbaling Raptor engines, and is caught directly out of mid-air by steel mechanical chopstick arms mounted to the Mechazilla tower. This allows a booster to be inspected, refueled, and relaunched in hours rather than months.',
    stat1: '33 Raptor 3 Engines (74+ MN Thrust)',
    stat2: '100% Rapid Full Reusability',
  },
  {
    id: 'rw-6',
    title: 'Electric Turbopump Engines: Rocket Lab Rutherford',
    tagline: 'Using brushless DC motors and lithium-polymer batteries to pump cryogenic propellant.',
    content: 'Traditional liquid rocket engines (like Saturn V’s F-1 or Falcon 9’s Merlin) bleed off hot propellant gas through complex pre-burners to spin mechanical gas turbines at 30,000 RPM. Rocket Lab pioneered a radical revolution on the Electron rocket: the Rutherford engine uses high-performance brushless electric motors powered by onboard lithium-polymer battery packs to spin the liquid oxygen and RP-1 kerosene turbopumps! This eliminates hundreds of heavy valves and combustion pre-burners while delivering 95% cycle efficiency.',
    stat1: '40,000 RPM Electric Brushless Motor',
    stat2: '3D Printed Inconel Combustion Chambers',
  },
];

/* ─────────────────────────────────────────────────────────────
   TRACK 6: AEROSPACE GLOSSARY & SAFETY CODE
   ───────────────────────────────────────────────────────────── */
const GLOSSARY_TERMS = [
  {
    term: 'Apogee',
    def: 'The highest point reached by a rocket during its flight, where vertical velocity drops to exactly zero before descent begins.'
  },
  {
    term: 'Center of Gravity (CG)',
    def: 'The physical balance point where the vehicle’s entire mass is evenly distributed. If balanced on a finger at the CG, the rocket stays perfectly level.'
  },
  {
    term: 'Center of Pressure (CP)',
    def: 'The aerodynamic pivot point where all combined air lift and drag forces act. For stable flight, CP must always be located behind the CG.'
  },
  {
    term: 'Static Margin (Calibers)',
    def: 'The stability distance between CG and CP, measured in airframe body tube diameters. Safe rocketry requires a margin of 1.0 to 2.5 calibers.'
  },
  {
    term: 'Total Impulse (N·s)',
    def: 'The total mechanical momentum delivered by a rocket motor over its entire burn time, calculated as the integral of thrust over time. Determines motor class (A through O).'
  },
  {
    term: 'Specific Impulse (Isp)',
    def: 'The efficiency rating of a rocket engine or propellant, defined as thrust generated per weight unit of propellant consumed per second (measured in seconds).'
  },
  {
    term: 'Barrowman Equations',
    def: 'The mathematical equations developed by James Barrowman in 1966 used worldwide to accurately calculate the Center of Pressure for subsonic model rockets.'
  },
  {
    term: 'Dual Deployment',
    def: 'An advanced electronic recovery method: a small drogue chute deploys at peak apogee to limit wind drift, and a large main parachute deploys near the ground (typically 150m).'
  },
  {
    term: 'Delay Charge',
    def: 'A slow-burning pyrotechnic smoke grain in a solid motor that produces no thrust, allowing the rocket to coast upward to apogee before firing the recovery ejection.'
  },
  {
    term: 'Ejection Charge',
    def: 'A small black powder charge at the top of the motor that produces high-pressure gas to pop off the nose cone and eject the recovery parachute.'
  },
  {
    term: 'Weathercocking',
    def: 'The natural aerodynamic behavior of a rocket angling into the direction of a crosswind while under power, caused by wind pushing on the aft stabilizing fins.'
  },
  {
    term: 'Tsiolkovsky Rocket Equation',
    def: 'The foundational law of spaceflight (Δv = Isp · g₀ · ln(m₀ / mf)) linking a vehicle’s velocity change to its mass fraction and exhaust velocity.'
  },
  {
    term: 'Thrust-to-Weight Ratio (TWR)',
    def: 'The ratio of engine thrust to total vehicle launch weight. A safe rocket launch requires a liftoff TWR of at least 5:1 for stability off the launch rod.'
  },
  {
    term: 'Glue Fillet',
    def: 'A smooth concave bead of glue or epoxy applied along the root joint between a fin and the body tube, increasing mechanical joint strength by more than 500%.'
  },
  {
    term: 'Recovery Wadding',
    def: 'Flame-resistant cellulose or treated paper packed between the motor and parachute to shield delicate nylon or plastic from hot ejection gases.'
  },
  {
    term: 'Launch Lug',
    def: 'A small guide tube glued to the airframe that slides onto the launch rod, holding the rocket vertically straight until fins generate aerodynamic control.'
  },
  {
    term: 'Max Q',
    def: 'The point during atmospheric ascent where aerodynamic dynamic pressure (q = 1/2 · ρ · v²) peaks, creating maximum mechanical strain on the airframe.'
  },
  {
    term: 'Avionics Bay (E-Bay)',
    def: 'A dedicated internal compartment with static vent holes that houses electronic flight computers, altimeters, and deployment batteries.'
  },
  {
    term: 'Propellant Grain',
    def: 'The molded solid fuel block inside a rocket motor casing, with an internal core geometry (cylindrical, star, or BATES) engineered to shape the thrust curve.'
  },
  {
    term: 'Mach Number',
    def: 'The ratio of the rocket’s speed to the local atmospheric speed of sound (~343 m/s at sea level). Flights exceeding Mach 1 are supersonic.'
  },
  {
    term: 'Center of Lateral Area (CLA)',
    def: 'The geometric centroid of the 2D silhouette area of the rocket, used in the cardboard cutout test as a safe conservative approximation of Center of Pressure.'
  },
  {
    term: 'Burnout Velocity',
    def: 'The exact speed of the rocket at the instant all solid propellant has burned out. From this point onward, the vehicle climbs upward purely on kinetic momentum.'
  },
  {
    term: 'Choked Flow',
    def: 'A fluid dynamic state inside a rocket nozzle throat where exhaust gas reaches Mach 1, fixing the maximum propellant mass discharge rate.'
  },
  {
    term: 'De Laval Nozzle',
    def: 'A convergent-divergent nozzle geometry that accelerates high-pressure subsonic combustion gases through a narrow throat into supersonic exhaust velocity (Mach 3+).'
  },
  {
    term: 'Ullage',
    def: 'The vapor volume at the top of a propellant tank. In microgravity, small ullage thrusters settle floating liquid fuel against the bottom drains before engine firing.'
  },
  {
    term: 'Gimbaling',
    def: 'Mechanically pivoting a rocket engine nozzle using hydraulic or electromechanical actuators to vector thrust direction and steer the vehicle in flight.'
  },
  {
    term: 'Fin Can',
    def: 'A one-piece modular structural sleeve housing all stabilizing fins and motor mount tube, guaranteeing 100% perpendicular alignment.'
  },
  {
    term: 'Nomex Blanket',
    def: 'A reusable heat-resistant aramid fabric shield placed inside the airframe to protect nylon recovery parachutes from 1,000°C ejection gas without needing paper wadding.'
  },
  {
    term: 'Rail Buttons',
    def: 'Low-drag Delrin or nylon standoffs mounted to high-power rockets that slide into aluminum extrusion launch rails, eliminating launch rod flex and whip.'
  },
  {
    term: 'Shear Pins',
    def: 'Tiny 2-56 nylon screws used in dual-deployment rocketry that mechanically lock the nose cone in place until pyrotechnic black powder charges shear them.'
  },
  {
    term: 'Fin Flutter',
    def: 'An aeroelastic instability where aerodynamic pressure couples with fin torsional bending, causing violent oscillations that can disintegrate fins in less than 0.1 seconds.'
  },
  {
    term: 'CATO',
    def: 'Catastrophic Failure At Take-Off — when a rocket motor casing ruptures or explodes on the launchpad due to cracked propellant or nozzle blockage.'
  },
  {
    term: 'Zipper Effect',
    def: 'A structural failure where a high-strength shock cord rips lengthwise through the forward end of a paper body tube when the parachute deploys at high flight velocity.'
  },
  {
    term: 'Ballistic Coefficient',
    def: 'A measure of a rocket’s ability to overcome air resistance in flight, defined as mass divided by the product of frontal area and drag coefficient (BC = m / [Cd · A]).'
  },
  {
    term: 'Aspect Ratio (Fins)',
    def: 'The ratio of fin span squared to total fin surface area (AR = b² / S). Low aspect ratio fins offer superior resistance to supersonic fin flutter.'
  }
];

/* ─────────────────────────────────────────────────────────────
   TRACK 5: HOW TO MAKE A PROJECT AI SKILL (AEROSPACE CO-PILOT)
   ───────────────────────────────────────────────────────────── */
const AI_SKILL_TOPICS = [
  {
    id: 'ai-1',
    title: 'What Is an Aerospace AI Skill & How It Works',
    tagline: 'How modern AI models act as pair-programmers and aerospace engineering co-pilots.',
    content: 'An "AI Skill" is a specialized instruction protocol, knowledge base, and algorithmic capability that teaches an AI model (like Antigravity or DeepMind Gemini) how to reverse-engineer, simulate, and calculate complex engineering projects. Instead of generic conversation, an Aerospace AI Skill enforces strict physics laws (Barrowman stability equations, Navier-Stokes drag coefficients, and Euler trajectory integration) to guarantee that every virtual design can safely fly in the real world.',
    stat1: '100% Physics-Backed Validation',
    stat2: 'Zero Mathematical Drift Contract',
    promptExample: 'System Prompt: "You are an Aerospace Engineering Agent. Enforce Barrowman CP equations and Euler 20Hz trajectory integration. When user adds a motor, update propellant mass loss rate live."',
  },
  {
    id: 'ai-2',
    title: 'Prompting Aerospace AI for Real-World Hardware',
    tagline: 'Mastering the art of writing precise engineering prompts for rocket design.',
    content: 'To build a successful rocketry project with AI, never ask vague questions like "Make a cool rocket." Instead, provide concrete engineering constraints: 1) State the motor impulse class (e.g. Estes C6-5 or AeroTech D12-5); 2) Specify airframe tube standards (e.g. BT-50, 24.8 mm diameter, 35 cm length); 3) Demand a target Barrowman Static Margin between 1.2 and 2.0 calibers; 4) Ask for structural fin coordinates (root chord, tip chord, span, sweep angle). When given exact boundary conditions, AI calculates optimal geometry in seconds.',
    stat1: 'Target Margin: 1.0 to 2.5 cal',
    stat2: 'Standardized Airframe (BT-20 to BT-80)',
    promptExample: '"Design a stable single-stage rocket for an Estes C6-5 motor. Total vehicle mass under 65g, body tube BT-50 (2.48cm diameter, 35cm length). Calculate fin root chord, tip chord, span, and sweep to ensure Barrowman static margin is 1.6 calibers."',
  },
  {
    id: 'ai-3',
    title: 'Architecture: How to Code a 3D CAD Project from Scratch with AI',
    tagline: 'Connecting frontend Three.js procedural meshes to backend physics engines.',
    content: 'A robust aerospace web app requires a clean fullstack architecture. First, establish a Single Source of Truth for geometry: synthesizeRocket() compiles all user-placed components into an authoritative dimension spec (aftRadius, totalTubeLen, avgWallThickness). Second, the physics engine (getPhysicalProperties) uses this spec to compute Center of Gravity (integrating point masses) and Center of Pressure (Barrowman lift). Third, Three.js renders procedural meshes (LatheGeometry for ogive nose cones, ExtrudeGeometry for fins) that match the physics model with zero divergence.',
    stat1: 'Three.js Procedural Lathe / Extrude',
    stat2: 'Single Source of Truth Synthesis',
    promptExample: '"Create a React Context that synthesizes aftRadius, totalTubeLength, and avgWallThickness from an ordered assembly array. Pass this directly into Barrowman equations and Three.js LatheGeometry."',
  },
  {
    id: 'ai-4',
    title: 'AI Automated Troubleshooting & Flight Balancing',
    tagline: 'How AI instantly identifies unstable rockets and calculates corrective solutions.',
    content: 'When an aerospace project fails the flight stability check (Static Margin < 1.0 caliber), an AI Skill performs automated root-cause diagnosis. It checks two mathematical levers: 1) Forward Center of Gravity Shift: AI calculates the exact mass of nose ballast clay needed using Δx_cg = [m_ballast · (x_ballast - x_cg)] / (m_total + m_ballast); 2) Aft Center of Pressure Shift: AI increases fin span or root chord to multiply Barrowman fin lift C_Naf and push CP safely behind CG. In the AeroLaunch Builder, the AI Co-Pilot performs these calculations live as you build from scratch!',
    stat1: 'Real-Time CG/CP Convergence',
    stat2: 'Automated Nose Ballast Sizing',
    promptExample: '"Analyze this rocket assembly. The CP is currently at station 18.2cm and CG is at station 21.0cm (unstable tail-heavy!). Calculate how many grams of ballast must be added inside the nose tip at station 2.0cm to achieve 1.5 calibers of stability."',
  },
];

/* ─────────────────────────────────────────────────────────────
   MAIN LEARN COMPONENT
   ───────────────────────────────────────────────────────────── */
export default function Learn() {
  const { user, updateXP } = useAuth();

  // Mode tabs: 'components' | 'flight_physics' | 'diy_tutorial' | 'failures' | 'motor_matrix' | 'real_world' | 'glossary' | 'ai_skill'
  const [activeTab, setActiveTab] = useState('components');
  const [selectedCompLesson, setSelectedCompLesson] = useState(COMPONENT_LESSONS[0]);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  const [selectedPhysicsLesson, setSelectedPhysicsLesson] = useState(FLIGHT_PHYSICS_LESSONS[0]);
  const [activePhysicsSectionIdx, setActivePhysicsSectionIdx] = useState(0);

  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDiyStep, setActiveDiyStep] = useState(1);

  // Filtered Component Lessons
  const filteredCompLessons = useMemo(() => {
    if (!searchQuery.trim()) return COMPONENT_LESSONS;
    const q = searchQuery.toLowerCase().trim();
    return COMPONENT_LESSONS.filter(l =>
      l.title.toLowerCase().includes(q) ||
      l.tagline.toLowerCase().includes(q) ||
      l.summary.toLowerCase().includes(q) ||
      l.sections.some(s => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filtered Flight Physics Lessons
  const filteredPhysicsLessons = useMemo(() => {
    if (!searchQuery.trim()) return FLIGHT_PHYSICS_LESSONS;
    const q = searchQuery.toLowerCase().trim();
    return FLIGHT_PHYSICS_LESSONS.filter(l =>
      l.title.toLowerCase().includes(q) ||
      l.tagline.toLowerCase().includes(q) ||
      l.summary.toLowerCase().includes(q) ||
      l.sections.some(s => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filtered Failure Cards
  const filteredFailures = useMemo(() => {
    if (!searchQuery.trim()) return FAILURE_PREVENTION_GUIDE;
    const q = searchQuery.toLowerCase().trim();
    return FAILURE_PREVENTION_GUIDE.filter(f =>
      f.title.toLowerCase().includes(q) ||
      f.subtitle.toLowerCase().includes(q) ||
      f.symptom.toLowerCase().includes(q) ||
      f.cause.toLowerCase().includes(q) ||
      f.fix.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Filtered Motor Selection Matrix
  const filteredMatrix = useMemo(() => {
    if (!searchQuery.trim()) return MOTOR_SELECTION_MATRIX;
    const q = searchQuery.toLowerCase().trim();
    return MOTOR_SELECTION_MATRIX.filter(m =>
      m.category.toLowerCase().includes(q) ||
      m.motors.toLowerCase().includes(q) ||
      m.tubeSize.toLowerCase().includes(q) ||
      m.notes.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Filtered Glossary Terms
  const filteredGlossary = useMemo(() => {
    if (!searchQuery.trim()) return GLOSSARY_TERMS;
    const q = searchQuery.toLowerCase().trim();
    return GLOSSARY_TERMS.filter(g =>
      g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleLessonChange = (lesson) => {
    setSelectedCompLesson(lesson);
    setActiveSectionIdx(0);
  };

  const handlePhysicsLessonChange = (lesson) => {
    setSelectedPhysicsLesson(lesson);
    setActivePhysicsSectionIdx(0);
  };

  const handleClaimXP = (lessonId, xp) => {
    if (!completedLessonIds.includes(lessonId)) {
      setCompletedLessonIds(prev => [...prev, lessonId]);
      if (user && updateXP) {
        updateXP((user.xp || 0) + xp);
      }
    }
  };

  const curSection = selectedCompLesson.sections[activeSectionIdx] || selectedCompLesson.sections[0];
  const totalSections = selectedCompLesson.sections.length;

  const curPhysSection = selectedPhysicsLesson.sections[activePhysicsSectionIdx] || selectedPhysicsLesson.sections[0];
  const totalPhysSections = selectedPhysicsLesson.sections.length;

  return (
    <div className="learn-page animate-fade-in">
      {/* Hero Banner */}
      <header className="learn-hero">
        <div className="learn-hero-inner">
          <div className="learn-hero-text">
            <span className="learn-hero-pill">CADET AEROSPACE ACADEMY & DIY MASTERCLASS</span>
            <h1>
              Master Rocket Science & <span className="hero-accent">Build From Scratch</span>
            </h1>
            <p>
              An exhaustive, real-world handbook for hobbyists, students, and normal makers. Learn every single rocket component, physics principles, and step-by-step DIY assembly instructions.
            </p>
          </div>

          <div className="learn-hero-stats">
            <div className="hs-card">
              <span className="hs-val">{completedLessonIds.length} / {COMPONENT_LESSONS.length + FLIGHT_PHYSICS_LESSONS.length}</span>
              <span className="hs-lbl">Mastered Chapters</span>
            </div>
            <div className="hs-card">
              <span className="hs-val">{user?.xp || 0} XP</span>
              <span className="hs-lbl">Flight Points</span>
            </div>
          </div>
        </div>

        {/* Global Track Selector Tabs */}
        <div className="learn-track-pills">
          <button
            className={`track-pill ${activeTab === 'components' ? 'active' : ''}`}
            onClick={() => { setActiveTab('components'); setSearchQuery(''); }}
          >
            <Box size={16} />
            <span>1. Rocket Anatomy ({COMPONENT_LESSONS.length})</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'flight_physics' ? 'active' : ''}`}
            onClick={() => { setActiveTab('flight_physics'); setSearchQuery(''); }}
          >
            <Activity size={16} />
            <span>2. Flight Physics & How Rockets Work ({FLIGHT_PHYSICS_LESSONS.length})</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'diy_tutorial' ? 'active' : ''}`}
            onClick={() => { setActiveTab('diy_tutorial'); setSearchQuery(''); }}
          >
            <Wrench size={16} />
            <span>3. DIY Build Tutorial (9 Steps)</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'failures' ? 'active' : ''}`}
            onClick={() => { setActiveTab('failures'); setSearchQuery(''); }}
          >
            <AlertTriangle size={16} />
            <span>4. Troubleshooting & Failures ({FAILURE_PREVENTION_GUIDE.length})</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'motor_matrix' ? 'active' : ''}`}
            onClick={() => { setActiveTab('motor_matrix'); setSearchQuery(''); }}
          >
            <Flame size={16} />
            <span>5. Motor Selection & Sizing Matrix</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'real_world' ? 'active' : ''}`}
            onClick={() => { setActiveTab('real_world'); setSearchQuery(''); }}
          >
            <Rocket size={16} />
            <span>6. Real Rockets vs Models ({REAL_WORLD_TOPICS.length})</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'glossary' ? 'active' : ''}`}
            onClick={() => { setActiveTab('glossary'); setSearchQuery(''); }}
          >
            <BookOpen size={16} />
            <span>7. Glossary & Safety Code ({GLOSSARY_TERMS.length})</span>
          </button>

          <button
            className={`track-pill ${activeTab === 'ai_skill' ? 'active' : ''}`}
            onClick={() => { setActiveTab('ai_skill'); setSearchQuery(''); }}
          >
            <Brain size={16} />
            <span>8. AI Project Skill ({AI_SKILL_TOPICS.length})</span>
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="learn-search-strip glass">
        <Search size={18} className="lss-icon" />
        <input
          type="text"
          placeholder="Search tutorials, components, materials, equations, or glossary terms..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="lss-clear" onClick={() => setSearchQuery('')}>×</button>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════
          TRACK 1: COMPLETE ROCKET COMPONENTS ENCYCLOPEDIA
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'components' && (
        <div className="learn-content-grid">
          {/* Left Chapter Nav */}
          <aside className="chapter-nav glass">
            <div className="cn-header">
              <BookOpen size={16} />
              <span>ROCKET ANATOMY CHAPTERS</span>
            </div>

            <div className="cn-list">
              {filteredCompLessons.map(lesson => {
                const isSelected = selectedCompLesson.id === lesson.id;
                const isMastered = completedLessonIds.includes(lesson.id);
                const IconComponent = lesson.icon;

                return (
                  <button
                    key={lesson.id}
                    className={`cn-item ${isSelected ? 'active' : ''} ${isMastered ? 'mastered' : ''}`}
                    onClick={() => handleLessonChange(lesson)}
                  >
                    <div className={`cn-icon-wrap icon-${lesson.color}`}>
                      <IconComponent size={16} />
                    </div>
                    <div className="cn-item-text">
                      <span className="cn-item-title">{lesson.title}</span>
                      <span className="cn-item-sub">{lesson.tagline}</span>
                    </div>
                    {isMastered && <CheckCircle size={15} className="cn-check" />}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Main Lesson Reading Area */}
          <main className="lesson-body">
            {/* Chapter Header */}
            <div className="chapter-banner glass">
              <div className="cb-left">
                <span className={`cb-badge badge-${selectedCompLesson.color}`}>
                  ANATOMY SPECIFICATION
                </span>
                <h2>{selectedCompLesson.title}</h2>
                <p>{selectedCompLesson.tagline}</p>
              </div>
              <div className="cb-xp-tag">+{selectedCompLesson.xpReward} XP</div>
            </div>

            {/* Stepper Progress */}
            <div className="section-stepper glass">
              <div className="st-dots">
                {selectedCompLesson.sections.map((_, i) => (
                  <button
                    key={i}
                    className={`st-dot ${i === activeSectionIdx ? 'active' : ''} ${i < activeSectionIdx ? 'passed' : ''}`}
                    onClick={() => setActiveSectionIdx(i)}
                    title={`Go to Section ${i + 1}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="st-progress-bar">
                <div
                  className={`st-fill fill-${selectedCompLesson.color}`}
                  style={{ width: `${((activeSectionIdx + 1) / totalSections) * 100}%` }}
                />
              </div>
              <span className="st-label">Section {activeSectionIdx + 1} of {totalSections}</span>
            </div>

            {/* Current Section Reading Card */}
            <article className="section-card glass">
              <div className="sc-step-label">PART {activeSectionIdx + 1} · {curSection.heading.toUpperCase()}</div>
              <h3 className="sc-heading">{curSection.heading}</h3>
              <div className="sc-body-text">
                {curSection.body.split('\n\n').map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>

              {curSection.formula && (
                <div className="formula-callout">
                  <span className="fc-tag">📐 Reference Formula</span>
                  <code className="fc-code">{curSection.formula}</code>
                </div>
              )}

              {/* Navigation Bar */}
              <div className="sc-nav-row">
                <button
                  className="scn-btn secondary"
                  disabled={activeSectionIdx === 0}
                  onClick={() => setActiveSectionIdx(prev => Math.max(0, prev - 1))}
                >
                  <ArrowLeft size={15} /> Previous Section
                </button>

                {activeSectionIdx < totalSections - 1 ? (
                  <button
                    className={`scn-btn primary btn-${selectedCompLesson.color}`}
                    onClick={() => setActiveSectionIdx(prev => Math.min(totalSections - 1, prev + 1))}
                  >
                    Next Section <ArrowRight size={15} />
                  </button>
                ) : (
                  <div className="sc-complete-badge">
                    <CheckCircle size={15} /> All Sections Read
                  </div>
                )}
              </div>
            </article>

            {/* Key Takeaways */}
            <div className="key-points-panel glass">
              <div className="kp-header">
                <BookOpen size={16} />
                <span>Cadet Takeaways: {selectedCompLesson.title}</span>
              </div>
              <ul className="kp-list">
                {selectedCompLesson.keyPoints.map((pt, idx) => (
                  <li key={idx} className="kp-item">
                    <ChevronRight size={14} className="kp-arrow" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Reading Mastery XP Claim Card */}
            <div className="mastery-claim-card glass">
              <div className="mcc-left">
                <Award size={28} className="mcc-trophy" />
                <div>
                  <h4>Chapter Reading Mastery</h4>
                  <p>You have read and verified the complete technical guide for {selectedCompLesson.title}.</p>
                </div>
              </div>

              {!completedLessonIds.includes(selectedCompLesson.id) ? (
                <button
                  className={`claim-xp-btn btn-${selectedCompLesson.color}`}
                  onClick={() => handleClaimXP(selectedCompLesson.id, selectedCompLesson.xpReward)}
                >
                  <CheckCircle size={16} />
                  <span>Mark as Mastered (+{selectedCompLesson.xpReward} XP)</span>
                </button>
              ) : (
                <div className="mcc-claimed">
                  <Check size={18} />
                  <span>Mastered · +{selectedCompLesson.xpReward} XP Awarded</span>
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 2: FLIGHT PHYSICS & HOW ROCKETS WORK MASTERCLASS
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'flight_physics' && (
        <div className="learn-content-grid animate-fade-in">
          {/* Left Chapter Nav */}
          <aside className="chapter-nav glass">
            <div className="cn-header">
              <Activity size={16} />
              <span>FLIGHT MECHANICS CURRICULUM</span>
            </div>

            <div className="cn-list">
              {filteredPhysicsLessons.map(lesson => {
                const isSelected = selectedPhysicsLesson.id === lesson.id;
                const isMastered = completedLessonIds.includes(lesson.id);
                const IconComponent = lesson.icon;

                return (
                  <button
                    key={lesson.id}
                    className={`cn-item ${isSelected ? 'active' : ''} ${isMastered ? 'mastered' : ''}`}
                    onClick={() => handlePhysicsLessonChange(lesson)}
                  >
                    <div className={`cn-icon-wrap icon-${lesson.color}`}>
                      <IconComponent size={16} />
                    </div>
                    <div className="cn-item-text">
                      <span className="cn-item-title">{lesson.title}</span>
                      <span className="cn-item-sub">{lesson.tagline}</span>
                    </div>
                    {isMastered && <CheckCircle size={15} className="cn-check" />}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Main Lesson Reading Area */}
          <main className="lesson-body">
            {/* Chapter Banner */}
            <div className="chapter-banner glass">
              <div className="cb-left">
                <span className={`cb-badge badge-${selectedPhysicsLesson.color}`}>
                  FLIGHT MECHANICS DEEP DIVE
                </span>
                <h2>{selectedPhysicsLesson.title}</h2>
                <p>{selectedPhysicsLesson.tagline}</p>
              </div>
              <div className="cb-xp-tag">+{selectedPhysicsLesson.xpReward} XP</div>
            </div>

            {/* Stepper Progress */}
            <div className="section-stepper glass">
              <div className="st-dots">
                {selectedPhysicsLesson.sections.map((_, i) => (
                  <button
                    key={i}
                    className={`st-dot ${i === activePhysicsSectionIdx ? 'active' : ''} ${i < activePhysicsSectionIdx ? 'passed' : ''}`}
                    onClick={() => setActivePhysicsSectionIdx(i)}
                    title={`Go to Part ${i + 1}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="st-progress-bar">
                <div
                  className={`st-fill fill-${selectedPhysicsLesson.color}`}
                  style={{ width: `${((activePhysicsSectionIdx + 1) / totalPhysSections) * 100}%` }}
                />
              </div>
              <span className="st-label">Part {activePhysicsSectionIdx + 1} of {totalPhysSections}</span>
            </div>

            {/* Current Section Reading Card */}
            <article className="section-card glass">
              <div className="sc-step-label">PART {activePhysicsSectionIdx + 1} · {curPhysSection.heading.toUpperCase()}</div>
              <h3 className="sc-heading">{curPhysSection.heading}</h3>
              <div className="sc-body-text">
                {curPhysSection.body.split('\n\n').map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>

              {curPhysSection.formula && (
                <div className="formula-callout">
                  <span className="fc-tag">📐 Reference Formula</span>
                  <code className="fc-code">{curPhysSection.formula}</code>
                </div>
              )}

              {/* Navigation Bar */}
              <div className="sc-nav-row">
                <button
                  className="scn-btn secondary"
                  disabled={activePhysicsSectionIdx === 0}
                  onClick={() => setActivePhysicsSectionIdx(prev => Math.max(0, prev - 1))}
                >
                  <ArrowLeft size={15} /> Previous Part
                </button>

                {activePhysicsSectionIdx < totalPhysSections - 1 ? (
                  <button
                    className={`scn-btn primary btn-${selectedPhysicsLesson.color}`}
                    onClick={() => setActivePhysicsSectionIdx(prev => Math.min(totalPhysSections - 1, prev + 1))}
                  >
                    Next Part <ArrowRight size={15} />
                  </button>
                ) : (
                  <div className="sc-complete-badge">
                    <CheckCircle size={15} /> All Parts Mastered
                  </div>
                )}
              </div>
            </article>

            {/* Key Takeaways */}
            <div className="key-points-panel glass">
              <div className="kp-header">
                <BookOpen size={16} />
                <span>Cadet Takeaways: {selectedPhysicsLesson.title}</span>
              </div>
              <ul className="kp-list">
                {selectedPhysicsLesson.keyPoints.map((pt, idx) => (
                  <li key={idx} className="kp-item">
                    <ChevronRight size={14} className="kp-arrow" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Reading Mastery XP Claim Card */}
            <div className="mastery-claim-card glass">
              <div className="mcc-left">
                <Award size={28} className="mcc-trophy" />
                <div>
                  <h4>Physics Module Mastery</h4>
                  <p>You have mastered the aerospace principles of {selectedPhysicsLesson.title}.</p>
                </div>
              </div>

              {!completedLessonIds.includes(selectedPhysicsLesson.id) ? (
                <button
                  className={`claim-xp-btn btn-${selectedPhysicsLesson.color}`}
                  onClick={() => handleClaimXP(selectedPhysicsLesson.id, selectedPhysicsLesson.xpReward)}
                >
                  <CheckCircle size={16} />
                  <span>Mark as Mastered (+{selectedPhysicsLesson.xpReward} XP)</span>
                </button>
              ) : (
                <div className="mcc-claimed">
                  <Check size={18} />
                  <span>Mastered · +{selectedPhysicsLesson.xpReward} XP Awarded</span>
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 2: DIY BUILD TUTORIAL ("HOW TO BUILD A ROCKET FROM SCRATCH")
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'diy_tutorial' && (
        <div className="diy-tutorial-container">
          {/* Tutorial Introduction */}
          <div className="diy-intro-card glass">
            <div className="diy-intro-badge">
              <Wrench size={14} />
              <span>STEP-BY-STEP HANDBOOK FOR EVERYDAY BUILDERS</span>
            </div>
            <h2>How a Normal Person Builds a Real Model Rocket from Scratch</h2>
            <p>
              No high-tech engineering degrees required! Follow this proven 9-step tutorial using inexpensive household supplies, balsa wood, cardboard body tubes, and standard motors.
            </p>
          </div>

          {/* Steps Stepper Bar */}
          <div className="diy-step-selector-strip glass">
            {DIY_STEPS.map(s => {
              const isActive = s.step === activeDiyStep;
              return (
                <button
                  key={s.step}
                  className={`diy-step-chip ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveDiyStep(s.step)}
                >
                  <span className="dss-num">{s.step}</span>
                  <span className="dss-name">{s.badge}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Detailed Guide */}
          {(() => {
            const stepData = DIY_STEPS.find(s => s.step === activeDiyStep) || DIY_STEPS[0];
            return (
              <div className="diy-step-main-card glass">
                <div className="dsm-header">
                  <div className="dsm-title-wrap">
                    <span className="dsm-step-pill">STEP {stepData.step} OF 9 · {stepData.badge}</span>
                    <h3>{stepData.title}</h3>
                    <p>{stepData.desc}</p>
                  </div>
                </div>

                <div className="dsm-details-box">
                  <h4>Practical Instructions:</h4>
                  <ul className="dsm-instructions-list">
                    {stepData.details.map((inst, i) => (
                      <li key={i} className="dsm-item">
                        <span className="dsm-item-bullet">{i + 1}</span>
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pro Tip Alert */}
                <div className="dsm-protip-box">
                  <Zap size={18} className="protip-icon" />
                  <div>
                    <strong>Pro Builder Tip:</strong>
                    <p>{stepData.proTip}</p>
                  </div>
                </div>

                {/* Step Navigation */}
                <div className="dsm-nav-row">
                  <button
                    className="scn-btn secondary"
                    disabled={activeDiyStep === 1}
                    onClick={() => setActiveDiyStep(prev => Math.max(1, prev - 1))}
                  >
                    <ArrowLeft size={15} /> Prev Step
                  </button>

                  {activeDiyStep < 9 ? (
                    <button
                      className="scn-btn primary"
                      onClick={() => setActiveDiyStep(prev => Math.min(9, prev + 1))}
                    >
                      Next Step <ArrowRight size={15} />
                    </button>
                  ) : (
                    <div className="dsm-complete-msg">
                      <CheckCircle size={16} /> You're ready to head to the launchpad!
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 4: TROUBLESHOOTING & FLIGHT FAILURE PREVENTIONS
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'failures' && (
        <div className="failure-section animate-fade-in">
          <div className="diy-intro-card glass" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
            <div className="diy-intro-badge" style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
              <AlertTriangle size={14} />
              <span>AEROSPACE TROUBLESHOOTING & FLIGHT SAFETY FIELD GUIDE</span>
            </div>
            <h2>The 8 Most Common Rocket Failures & How to Prevent Them</h2>
            <p>
              Every veteran rocketeer has experienced these 8 flight hazards. Learn to recognize the exact flight symptoms, understand the aerodynamic or mechanical root causes, and apply verified field repairs before stepping onto the launchpad.
            </p>
          </div>

          <div className="failure-grid">
            {filteredFailures.map(fail => (
              <div key={fail.id} className={`failure-card glass severity-${fail.severity}`}>
                <div className="fc-header">
                  <div className="fc-title-group">
                    <h4>{fail.title}</h4>
                    <span className="fc-subtitle">{fail.subtitle}</span>
                  </div>
                  <span className={`fc-severity-badge badge-${fail.severity}`}>
                    {fail.severityLabel}
                  </span>
                </div>

                <div className="fc-detail-box">
                  <span className="fc-detail-label symptom">⚠️ Flight Symptom:</span>
                  <p className="fc-detail-text">{fail.symptom}</p>
                </div>

                <div className="fc-detail-box">
                  <span className="fc-detail-label cause">🔍 Engineering Root Cause:</span>
                  <p className="fc-detail-text">{fail.cause}</p>
                </div>

                <div className="fc-detail-box" style={{ borderColor: 'rgba(52, 211, 153, 0.25)', background: 'rgba(6, 78, 59, 0.15)' }}>
                  <span className="fc-detail-label fix">✅ Verified Field Fix:</span>
                  <p className="fc-detail-text" style={{ color: '#a7f3d0' }}>{fail.fix}</p>
                </div>

                <div className="dsm-protip-box" style={{ marginTop: '4px' }}>
                  <Zap size={16} className="protip-icon" />
                  <div>
                    <strong>Pro Builder Tip:</strong>
                    <p>{fail.proTip}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 5: MOTOR SELECTION & SIZING MATRIX
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'motor_matrix' && (
        <div className="motor-matrix-container animate-fade-in">
          <div className="diy-intro-card glass" style={{ borderColor: 'rgba(0, 229, 255, 0.3)' }}>
            <div className="diy-intro-badge" style={{ background: 'rgba(0, 229, 255, 0.12)', color: '#00e5ff', borderColor: 'rgba(0, 229, 255, 0.3)' }}>
              <Flame size={14} />
              <span>OFFICIAL NAR & TRIPOLI MOTOR SIZING GUIDE</span>
            </div>
            <h2>Rocket Mass vs Motor Impulse Selection Matrix</h2>
            <p>
              Match your rocket’s gross launch weight and airframe diameter directly to certified commercial motors. Guarantees safe 5:1+ Thrust-to-Weight liftoff acceleration, predicts peak apogee altitude, and ensures you launch on an appropriately sized field.
            </p>
          </div>

          <div className="matrix-table-wrap glass">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Vehicle Category</th>
                  <th>Weight Range</th>
                  <th>Standard Caliber</th>
                  <th>Certified Motors</th>
                  <th>Average TWR</th>
                  <th>Expected Apogee</th>
                  <th>Safe Field Size</th>
                  <th>Recommended Recovery</th>
                </tr>
              </thead>
              <tbody>
                {filteredMatrix.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong style={{ color: '#fff', display: 'block' }}>{row.category}</strong>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{row.notes}</span>
                    </td>
                    <td><span className="matrix-class-pill">{row.weightRange}</span></td>
                    <td>{row.tubeSize}</td>
                    <td><code style={{ color: '#38bdf8', fontWeight: 700 }}>{row.motors}</code></td>
                    <td><span style={{ color: '#34d399', fontWeight: 800 }}>{row.twr}</span></td>
                    <td><span className="matrix-alt-chip">{row.apogee}</span></td>
                    <td><span className="matrix-field-chip">{row.fieldSize}</span></td>
                    <td><span style={{ color: '#c084fc', fontSize: '12px' }}>{row.recovery}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 3: REAL ROCKETS VS MODEL ROCKETS
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'real_world' && (
        <div className="real-world-grid">
          {REAL_WORLD_TOPICS.map(topic => (
            <div key={topic.id} className="rw-card glass">
              <div className="rw-card-header">
                <Rocket size={20} className="rw-icon" />
                <div>
                  <h4>{topic.title}</h4>
                  <span className="rw-tagline">{topic.tagline}</span>
                </div>
              </div>

              <p className="rw-body">{topic.content}</p>

              <div className="rw-stats-row">
                <span className="rw-stat-chip">{topic.stat1}</span>
                <span className="rw-stat-chip">{topic.stat2}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 4: AEROSPACE GLOSSARY & SAFETY CODE
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'glossary' && (
        <div className="glossary-section">
          {/* NAR Safety Code Banner */}
          <div className="nar-code-card glass">
            <div className="nar-badge">
              <Shield size={16} />
              <span>OFFICIAL NAR MODEL ROCKET SAFETY CODE</span>
            </div>
            <h3>The 5 Golden Rules of Safe Rocketry</h3>
            <div className="nar-rules-grid">
              <div className="nar-rule-item">
                <strong>1. Materials:</strong> Lightweight, non-metallic parts for nose, body, and fins (balsa, paper, lightweight plastic). Never use metal airframes.
              </div>
              <div className="nar-rule-item">
                <strong>2. Motors:</strong> Use only certified, commercially-manufactured model rocket motors. Never tamper with or modify motor casings.
              </div>
              <div className="nar-rule-item">
                <strong>3. Ignition System:</strong> Always use an electrical launch controller with a removable safety key and at least 5 meters (15 ft) standoff wire.
              </div>
              <div className="nar-rule-item">
                <strong>4. Launch Safety:</strong> Never point a rocket horizontally. Launch rods must point within 20° of vertical in an open outdoor field.
              </div>
              <div className="nar-rule-item">
                <strong>5. Misfire Protocol:</strong> If the motor does not ignite, remove the safety key immediately and wait at least 60 seconds before approaching.
              </div>
            </div>
          </div>

          {/* Searchable Dictionary */}
          <div className="glossary-grid">
            {filteredGlossary.map((g, i) => (
              <div key={i} className="glossary-term-card glass">
                <div className="gt-header">
                  <span className="gt-term">{g.term}</span>
                  <HelpCircle size={14} className="gt-icon" />
                </div>
                <p className="gt-def">{g.def}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TRACK 5: HOW TO MAKE A PROJECT AI SKILL (AEROSPACE CO-PILOT)
          ══════════════════════════════════════════════════════════════ */}
      {activeTab === 'ai_skill' && (
        <div className="ai-skill-section animate-fade-in">
          {/* Track Introduction Banner */}
          <div className="diy-intro-card glass" style={{ borderColor: 'rgba(0, 229, 255, 0.25)' }}>
            <div className="diy-intro-badge" style={{ background: 'rgba(0, 229, 255, 0.1)', color: '#00e5ff', borderColor: 'rgba(0, 229, 255, 0.3)' }}>
              <Brain size={14} />
              <span>AEROSPACE AI SKILL MASTERCLASS & PROMPT BLUEPRINT</span>
            </div>
            <h2>How to Make a Project AI Skill for Rocket Engineering</h2>
            <p>
              Discover how AI pair-programmers and engineering agents understand physics formulas, automate 3D CAD modeling, calculate Barrowman stability equations, and troubleshoot misfires.
            </p>
          </div>

          {/* AI Skill Topics Grid */}
          <div className="real-world-grid" style={{ marginTop: '24px' }}>
            {AI_SKILL_TOPICS.map((topic, i) => (
              <div key={topic.id} className="real-world-card glass" style={{ borderLeft: '4px solid #00e5ff' }}>
                <div className="rw-header">
                  <div className="rw-badge-circle" style={{ background: 'rgba(0, 229, 255, 0.15)', color: '#00e5ff' }}>
                    {i + 1}
                  </div>
                  <div>
                    <h4>{topic.title}</h4>
                    <span className="rw-tagline">{topic.tagline}</span>
                  </div>
                </div>

                <p className="rw-body">{topic.content}</p>

                {/* Practical AI Prompt Box */}
                <div style={{
                  background: 'rgba(7, 10, 20, 0.85)',
                  border: '1px solid rgba(0, 229, 255, 0.2)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  marginTop: '14px',
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  color: '#e0f2fe',
                  lineHeight: '1.5'
                }}>
                  <div style={{ color: '#00e5ff', fontWeight: 700, marginBottom: '4px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                    💡 Verified AI Engineering Prompt:
                  </div>
                  {topic.promptExample}
                </div>

                <div className="rw-stats-row" style={{ marginTop: '16px' }}>
                  <span className="rw-stat-chip" style={{ color: '#00e5ff', borderColor: 'rgba(0, 229, 255, 0.3)' }}>{topic.stat1}</span>
                  <span className="rw-stat-chip">{topic.stat2}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
