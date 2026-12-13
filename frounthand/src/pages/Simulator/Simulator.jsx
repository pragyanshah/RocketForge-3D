import React, { useState, useEffect, useRef } from 'react';
import { useRocket } from '../../context/RocketContext';
import { useAuth } from '../../context/AuthContext';
import { getPhysicalProperties } from '../../utils/rocketPhysics';
import * as THREE from 'three';
import './Simulator.css';

const Simulator = () => {
  const { rocket, stats } = useRocket();
  const { user } = useAuth();
  const canvasContainerRef = useRef(null);

  // Flight settings state
  const [windSpeed, setWindSpeed] = useState(4);
  const [launchAngle, setLaunchAngle] = useState(0);
  const [guideLength, setGuideLength] = useState(1.0); // meters

  // Active flight stats
  const [altitude, setAltitude] = useState(0.0);
  const [velocity, setVelocity] = useState(0.0);
  const [acceleration, setAcceleration] = useState(0.0);
  const [apogee, setApogee] = useState(0.0);
  const [maxVelocity, setMaxVelocity] = useState(0.0);
  const [flightPhase, setFlightPhase] = useState('Standby'); // Standby, Boost, Coast, Recovery, Landed
  const [eventLogs, setEventLogs] = useState([]);

  // Simulation loop refs
  const simStateRef = useRef({
    time: 0,
    altitude: 0,
    velocity: 0,
    acceleration: 0,
    phase: 'Standby',
    maxVelocity: 0,
    apogee: 0,
    active: false
  });

  // Reference to 3D meshes for translation
  const rocketGroupRef = useRef(null);
  const plumeMeshRef = useRef(null);
  const cameraRef = useRef(null);
  const sceneRef = useRef(null);

  const addLog = (text) => {
    const timeStr = simStateRef.current.time.toFixed(2);
    setEventLogs((prev) => [`[${timeStr}s] ${text}`, ...prev.slice(0, 15)]);
  };

  const startLaunch = () => {
    if (simStateRef.current.active) return;

    setEventLogs([]);
    simStateRef.current = {
      time: 0,
      altitude: 0,
      velocity: 0,
      acceleration: 0,
      phase: 'Boost',
      maxVelocity: 0,
      apogee: 0,
      active: true
    };
    setFlightPhase('Boost');
    addLog('MISSION INITIALIZED // LAUNCH SEQUENCE COMMENCED.');
    addLog('IGNITION DETECTED. ENGINES TO MAXIMUM SUSTAINED THRUST.');
  };

  const abortFlight = () => {
    simStateRef.current.active = false;
    simStateRef.current.phase = 'Standby';
    setFlightPhase('Standby');
    setAltitude(0);
    setVelocity(0);
    setAcceleration(0);
    addLog('LAUNCH ABORTED BY CADET COMMAND.');
  };

  // 3D Scene Initialization
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // initial blue sky
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(0, 2, 25);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(100, 300, 100);
    scene.add(sunLight);

    // Flat green ground grass
    const groundGeo = new THREE.PlaneGeometry(1000, 1000);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b7a3b, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    scene.add(ground);

    // Launch base frame
    const baseGeo = new THREE.BoxGeometry(4, 0.4, 4);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x2d3238, metalness: 0.8 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.1;
    scene.add(baseMesh);

    // Coordinate grid helper
    const grid = new THREE.GridHelper(100, 40, 0x1f3c1f, 0x224422);
    grid.position.y = 0.01;
    scene.add(grid);

    // Steel Launch Rod (10 meters tall)
    const rodGeo = new THREE.CylinderGeometry(0.08, 0.08, 10, 8);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x8e949c, metalness: 0.9 });
    const rodMesh = new THREE.Mesh(rodGeo, rodMat);
    rodMesh.position.set(0, 5, 0); // centers at Y=5
    scene.add(rodMesh);

    // 3. Assemble Rocket Group
    const rocketGroup = new THREE.Group();
    scene.add(rocketGroup);
    rocketGroupRef.current = rocketGroup;

    const nose = rocket.noseCone;
    const tube = rocket.bodyTube;
    const fins = rocket.finSet;

    // Convert cm to meters for flight space scaling (10 cm = 1 meter in flight)
    const scale = 0.05; 
    const r_m = tube.radius * scale;
    const nose_l_m = nose.length * scale;
    const tube_l_m = tube.length * scale;
    const fins_zOffset_m = fins.zOffset * scale;
    const fins_rootChord_m = fins.rootChord * scale;
    const fins_tipChord_m = fins.tipChord * scale;
    const fins_span_m = fins.span * scale;
    const fins_thickness_m = fins.thickness * scale;
    const fins_sweep_m = fins.sweepLength * scale;

    const colors = { carbon_fiber: 0x1f1f22, polished_aluminum: 0xd1d7dc, glossy_red: 0xdc1e1e, glossy_blue: 0x1e50dc, glossy_white: 0xf5f5f5, cardboard_kraft: 0xc39b73, balsa_wood: 0xe6d7c3 };
    const noseMat = new THREE.MeshStandardMaterial({ color: colors[nose.material] || 0xd1d7dc, metalness: 0.6, roughness: 0.2 });
    const tubeMat = new THREE.MeshStandardMaterial({ color: colors[tube.material] || 0x1f1f22, metalness: 0.5, roughness: 0.5 });
    const finsMat = new THREE.MeshStandardMaterial({ color: colors[fins.material] || 0xe6d7c3, metalness: 0.1, roughness: 0.7 });

    // Nose Cone
    let noseGeo;
    if (nose.shape === 'Ogive') {
      const points = [];
      const rho = (tube.radius**2 + nose.length**2) / (2 * tube.radius);
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const z = (i / steps) * nose.length;
        const r = Math.sqrt(rho**2 - (nose.length - z)**2) + tube.radius - rho;
        points.push(new THREE.Vector2(r * scale, z * scale)); // Pointing up (+y)
      }
      noseGeo = new THREE.LatheGeometry(points, 24);
    } else {
      noseGeo = new THREE.ConeGeometry(r_m, nose_l_m, 24);
      noseGeo.translate(0, nose_l_m / 2, 0); // Shift top up
    }
    const noseMesh = new THREE.Mesh(noseGeo, noseMat);
    noseMesh.position.y = tube_l_m; // base at top of body tube
    rocketGroup.add(noseMesh);

    // Body Tube
    const tubeGeo = new THREE.CylinderGeometry(r_m, r_m, tube_l_m, 24, 1, false);
    tubeGeo.translate(0, tube_l_m / 2, 0);
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    rocketGroup.add(tubeMesh);

    // Fins
    const finShape = new THREE.Shape();
    finShape.moveTo(r_m, 0);
    finShape.lineTo(r_m + fins_span_m, fins_sweep_m);
    finShape.lineTo(r_m + fins_span_m, fins_sweep_m + fins_tipChord_m);
    finShape.lineTo(r_m, fins_rootChord_m);
    finShape.closePath();

    const finExtrude = new THREE.ExtrudeGeometry(finShape, { steps: 1, depth: fins_thickness_m, bevelEnabled: false });
    finExtrude.translate(0, 0, -fins_thickness_m / 2);
    
    // Position fin set at zOffset from nozzle base (bottom is y=0)
    const finYPos = tube_l_m - fins_zOffset_m - fins_rootChord_m;

    for (let i = 0; i < fins.count; i++) {
      const angle = (i / fins.count) * Math.PI * 2;
      const finMesh = new THREE.Mesh(finExtrude, finsMat);
      finMesh.position.y = finYPos;
      finMesh.rotation.y = angle;
      rocketGroup.add(finMesh);
    }

    // 4. Parachute Canopy (hidden initially)
    const chuteGeo = new THREE.SphereGeometry(1.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const chuteMat = new THREE.MeshStandardMaterial({ color: 0xff7043, side: THREE.DoubleSide });
    const chuteMesh = new THREE.Mesh(chuteGeo, chuteMat);
    chuteMesh.position.y = tube_l_m + nose_l_m + 1.0;
    chuteMesh.visible = false;
    rocketGroup.add(chuteMesh);

    // 5. Thruster Flame Plume
    const plumeGeo = new THREE.ConeGeometry(0.5, 3.0, 16);
    plumeGeo.translate(0, -1.5, 0); // align tip to nozzle exit
    const plumeMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.0 });
    const plumeMesh = new THREE.Mesh(plumeGeo, plumeMat);
    plumeMesh.position.y = 0;
    rocketGroup.add(plumeMesh);
    plumeMeshRef.current = plumeMesh;

    // Set rocket position to sit on pad (y=0)
    rocketGroup.position.set(0, 0.2, 0);

    // Apply launch rod angle tilt (rotation around Z axis)
    rocketGroup.rotation.z = -launchAngle * Math.PI / 180;
    rodMesh.rotation.z = -launchAngle * Math.PI / 180;
    rodMesh.position.x = 5 * Math.sin(-launchAngle * Math.PI / 180);
    rodMesh.position.y = 5 * Math.cos(-launchAngle * Math.PI / 180);

    // ── Physics constants derived from rocket spec ─────────────────
    // FIX 1: Total structural mass from material-density formula (grams → kg).
    //        Uses the same getPhysicalProperties() path as Designer — no drift.
    const physProps     = stats ?? getPhysicalProperties(rocket);
    const structMassKg  = (physProps.mass - (rocket.motor?.mass ?? 24.0)) / 1000;

    // FIX 2: Motor data from rocket.motor (set by Builder / Designer), not hardcoded.
    const motorThrust   = rocket.motor?.thrust     ?? 6.0;   // N
    const motorBurn     = rocket.motor?.burnTime   ?? 1.6;   // s
    const propMassKg    = (rocket.motor?.propellantMass ?? 12.5) / 1000; // g → kg
    const casingMassKg  = (rocket.motor?.casingMass    ?? 11.5) / 1000; // g → kg
    // Initial total mass = structural airframe + full motor (casing + propellant)
    const initialMassKg = structMassKg + casingMassKg + propMassKg;

    // 6. Flight Kinematics math tick (20fps logic integrated in render)
    let animationFrameId;

    const animate = (now) => {
      animationFrameId = requestAnimationFrame(animate);

      const sim = simStateRef.current;
      if (sim.active) {
        const dt = 0.05; // fixed time step
        sim.time += dt;

        const g   = 9.81;
        const Cd  = 0.42;
        const area = Math.PI * Math.pow(r_m, 2);
        const rho  = Math.max(0.1, 1.22 * Math.exp(-sim.altitude / 8000)); // air density decay

        const drag = 0.5 * rho * sim.velocity * Math.abs(sim.velocity) * Cd * area;

        if (sim.phase === 'Boost') {
          const thrust = sim.time <= motorBurn ? motorThrust : 0.0;

          // FIX 3: Current mass depletes propellant linearly; casing stays on board.
          // Propellant fraction remaining at time t:
          //   remainingPropKg = propMassKg * max(0, 1 - t / motorBurn)
          // Total current mass = structural + casing + remaining propellant
          const propRemaining = propMassKg * Math.max(0, 1 - sim.time / motorBurn);
          const currentMassKg = structMassKg + casingMassKg + propRemaining;

          const netForce = thrust - (currentMassKg * g) - drag;
          sim.acceleration = netForce / currentMassKg;
          sim.velocity += sim.acceleration * dt;
          sim.altitude += sim.velocity * dt;

          // Scale and flicker plume
          plumeMesh.visible = true;
          plumeMesh.material.opacity = 0.8 + Math.random() * 0.2;
          const plumeScale = 0.5 + (sim.velocity / 30);
          plumeMesh.scale.set(plumeScale, plumeScale, plumeScale);

          if (sim.time >= motorBurn) {
            sim.phase = 'Coast';
            setFlightPhase('Coast');
            addLog('ROCKET MOTOR BURNOUT. TRANSLATING TO COAST STAGE.');
            plumeMesh.visible = false;
          }
        } 
        else if (sim.phase === 'Coast') {
          // Post-burnout: propellant fully depleted, only structural + casing mass remains
          const currentMassKg = structMassKg + casingMassKg;

          const netForce = -(currentMassKg * g) - drag;
          sim.acceleration = netForce / currentMassKg;
          sim.velocity += sim.acceleration * dt;
          sim.altitude += sim.velocity * dt;

          if (sim.velocity <= 0) {
            sim.phase = 'Recovery';
            setFlightPhase('Recovery');
            sim.apogee = sim.altitude;
            setApogee(sim.apogee);
            addLog(`APOGEE ACHIEVED AT ${sim.apogee.toFixed(1)}m. ENERGETIC EXPULSION CHARGE FIRED.`);
            chuteMesh.visible = true; // Deploy parachute
          }
        } 
        else if (sim.phase === 'Recovery') {
          const terminalVelocity = -3.5;
          sim.acceleration = 0;
          sim.velocity = terminalVelocity;
          sim.altitude += sim.velocity * dt;

          if (sim.altitude <= 0.1) {
            sim.altitude = 0.0;
            sim.velocity = 0.0;
            sim.acceleration = 0.0;
            sim.phase = 'Landed';
            setFlightPhase('Landed');
            addLog('TOUCHDOWN CONFIRMED. FLIGHT OPERATION COMPLETED SUCCESSFULLY.');
            sim.active = false;

            // Save telemetry data stream to backend MongoDB
            if (user && user.email) {
              fetch('/api/flights/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: user.email,
                  apogee: sim.apogee,
                  maxSpeed: sim.maxVelocity,
                  flightTime: sim.time,
                  motorUsed: rocket.motor?.code ?? 'C6-5',  // FIX 4: dynamic motor code
                  parachuteDeployed: true,
                  landingStatus: 'Soft Landing'
                })
              })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  addLog('TELEMETRY DATA STREAM PERSISTED IN DATABASE.');
                }
              })
              .catch(err => {
                console.error('Failed to stream telemetry:', err);
              });
            }
          }
        }

        // Sync local states for HUD dials
        setAltitude(sim.altitude);
        setVelocity(sim.velocity);
        setAcceleration(sim.acceleration);
        if (sim.velocity > sim.maxVelocity) {
          sim.maxVelocity = sim.velocity;
          setMaxVelocity(sim.maxVelocity);
        }

        // Apply translation to 3D meshes (divide altitude by 10 to fit WebGL scene coordinates)
        const altitudeScale = sim.altitude * 0.2;
        rocketGroup.position.set(
          altitudeScale * Math.sin(-launchAngle * Math.PI / 180),
          0.2 + altitudeScale * Math.cos(-launchAngle * Math.PI / 180),
          0
        );

        // Adjust camera tracking
        camera.position.y = rocketGroup.position.y + 4;
        camera.lookAt(rocketGroup.position);

        // Change background color based on altitude (sky gets dark)
        const spaceFactor = Math.min(1.0, sim.altitude / 200.0);
        scene.background.lerpColors(new THREE.Color(0x87ceeb), new THREE.Color(0x050508), spaceFactor);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      groundGeo.dispose();
      groundMat.dispose();
      baseGeo.dispose();
      baseMat.dispose();
      rodGeo.dispose();
      rodMat.dispose();
      noseGeo.dispose();
      noseMat.dispose();
      tubeGeo.dispose();
      tubeMat.dispose();
      finExtrude.dispose();
      finsMat.dispose();
      chuteGeo.dispose();
      chuteMat.dispose();
      plumeGeo.dispose();
      plumeMat.dispose();
      renderer.dispose();
    };

  }, [rocket, launchAngle]);

  return (
    <div className="simulator-container animate-fade-in">
      <div className="simulator-layout">
        
        {/* Left Side: Launch settings and controls */}
        <div className="simulator-controls glass">
          <h4>Launch Parameters</h4>
          
          <div className="control-group">
            <label>Crosswind Speed: {windSpeed} m/s</label>
            <input 
              type="range" min="0" max="25" step="1"
              value={windSpeed}
              onChange={(e) => setWindSpeed(parseInt(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Launch Rod Angle: {launchAngle}°</label>
            <input 
              type="range" min="-15" max="15" step="1"
              value={launchAngle}
              onChange={(e) => setLaunchAngle(parseInt(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Guide Rail Length: {guideLength.toFixed(1)} m</label>
            <input 
              type="range" min="0.5" max="3.0" step="0.1"
              value={guideLength}
              onChange={(e) => setGuideLength(parseFloat(e.target.value))}
            />
          </div>

          <div className="airframe-badge">
            <h5>Vehicle Spec</h5>
            <p><strong>Name:</strong> {rocket.name || 'Aero-X1'}</p>
            <p><strong>Motor:</strong> {rocket.motor.code} ({rocket.motor.thrust} N avg)</p>
          </div>

          <div className="button-group">
            <button 
              className="btn btn-ignition" 
              onClick={startLaunch}
              disabled={flightPhase !== 'Standby' && flightPhase !== 'Landed'}
            >
              IGNITION
            </button>
            <button 
              className="btn btn-abort" 
              onClick={abortFlight}
              disabled={flightPhase === 'Standby' || flightPhase === 'Landed'}
            >
              ABORT
            </button>
          </div>
        </div>

        {/* Center: WebGL 3D Flight Viewport */}
        <div className="simulator-viewport glass">
          <div className="viewport-header">
            <h3>3D Telemetry Simulation Screen</h3>
            <span className={`phase-badge ${flightPhase.toLowerCase()}`}>{flightPhase}</span>
          </div>
          
          <div ref={canvasContainerRef} className="three-canvas-container" style={{ width: '100%', height: '480px', borderRadius: '8px', overflow: 'hidden' }} />
        </div>

        {/* Right Side: Telemetry logs and gauges */}
        <div className="simulator-telemetry glass">
          <h4>Avionics Real-time Feed</h4>
          
          <div className="telemetry-panel">
            <div className="dial">
              <span className="label">Altitude (Y)</span>
              <span className="value alt">{altitude.toFixed(1)} m</span>
            </div>
            <div className="dial">
              <span className="label">Velocity (V)</span>
              <span className="value vel">{velocity.toFixed(1)} m/s</span>
            </div>
            <div className="dial">
              <span className="label">Acceleration</span>
              <span className="value acc">{acceleration.toFixed(1)} m/s²</span>
            </div>
          </div>

          <div className="mission-stats">
            <h5>Mission Milestones</h5>
            <div className="stat-row">
              <span>Maximum Apogee</span>
              <span className="stat-val">{apogee.toFixed(1)} m</span>
            </div>
            <div className="stat-row">
              <span>Maximum Speed</span>
              <span className="stat-val">{maxVelocity.toFixed(1)} m/s</span>
            </div>
          </div>

          <div className="event-log-container">
            <h5>Flight Data Recorder</h5>
            <div className="event-logs">
              {eventLogs.map((log, index) => (
                <div key={index} className="log-line">{log}</div>
              ))}
              {eventLogs.length === 0 && <div className="log-placeholder">Waiting for launch ignition sequence...</div>}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Simulator;
