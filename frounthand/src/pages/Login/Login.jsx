import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Rocket, Lock, User, ArrowRight, ShieldAlert,
  Eye, EyeOff, Loader2, AlertTriangle, Zap
} from 'lucide-react';
import * as THREE from 'three';
import './Login.css';

// ── Custom hook: Lightweight Cyber Plexus Network 3D Effect (Non-Space) ───────
function useCyberPlexus(mountRef) {
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a14);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 120;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // ── 70 Floating Aerospace Sensor Nodes ──
    const nodeCount = 70;
    const maxDistance = 38;
    const nodes = [];
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodeColors = new Float32Array(nodeCount * 3);

    const colorPalette = [
      new THREE.Color(0x00e5ff), // Cyan Ion
      new THREE.Color(0x2979ff), // Orbital Blue
      new THREE.Color(0x38bdf8), // Sky Blue
      new THREE.Color(0x00e676), // Telemetry Emerald
    ];

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * 160;
      const y = (Math.random() - 0.5) * 110;
      const z = (Math.random() - 0.5) * 60;
      nodePositions[i * 3] = x;
      nodePositions[i * 3 + 1] = y;
      nodePositions[i * 3 + 2] = z;

      const col = colorPalette[i % colorPalette.length];
      nodeColors[i * 3] = col.r;
      nodeColors[i * 3 + 1] = col.g;
      nodeColors[i * 3 + 2] = col.b;

      nodes.push({
        x, y, z,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        vz: (Math.random() - 0.5) * 0.12,
      });
    }

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

    const nodeMat = new THREE.PointsMaterial({
      size: 3.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const nodeMesh = new THREE.Points(nodeGeo, nodeMat);
    scene.add(nodeMesh);

    // ── Dynamic Laser Interconnection Lines ──
    const maxLines = (nodeCount * (nodeCount - 1)) / 2 + nodeCount;
    const linePositions = new Float32Array(maxLines * 6);
    const lineColors = new Float32Array(maxLines * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineMesh);

    // ── Interactive Cursor Node ──
    const mouse3D = new THREE.Vector3(0, 0, 0);
    const mouse = { x: 0, y: 0 };
    let clickPulse = 0;

    const onMouseMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      mouse3D.x = mouse.x * 85;
      mouse3D.y = mouse.y * 55;
    };

    const onClick = () => {
      clickPulse = 1.0;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);

    // ── Animation Loop ──
    let animId;

    const renderFrame = () => {
      // Update node physics
      const pArr = nodeGeo.attributes.position.array;
      let lineIndex = 0;

      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        n.z += n.vz;

        // Bounce within bounding box
        if (Math.abs(n.x) > 85) n.vx *= -1;
        if (Math.abs(n.y) > 60) n.vy *= -1;
        if (Math.abs(n.z) > 35) n.vz *= -1;

        // Mouse attraction/interaction
        const dxM = mouse3D.x - n.x;
        const dyM = mouse3D.y - n.y;
        const distM = Math.sqrt(dxM * dxM + dyM * dyM);

        if (distM < 45) {
          const force = (1 - distM / 45) * 0.15;
          n.x += dxM * force;
          n.y += dyM * force;

          // Connect node to mouse
          const lp = linePositions;
          const lc = lineColors;
          lp[lineIndex * 6] = n.x;
          lp[lineIndex * 6 + 1] = n.y;
          lp[lineIndex * 6 + 2] = n.z;
          lp[lineIndex * 6 + 3] = mouse3D.x;
          lp[lineIndex * 6 + 4] = mouse3D.y;
          lp[lineIndex * 6 + 5] = 0;

          const alpha = 1 - distM / 45;
          lc[lineIndex * 6] = 0.0;
          lc[lineIndex * 6 + 1] = 0.9 * alpha;
          lc[lineIndex * 6 + 2] = 1.0 * alpha;
          lc[lineIndex * 6 + 3] = 1.0 * alpha;
          lc[lineIndex * 6 + 4] = 0.0 * alpha;
          lc[lineIndex * 6 + 5] = 0.8 * alpha;
          lineIndex++;
        }

        // Click shockwave expansion
        if (clickPulse > 0.01) {
          const distCenter = Math.sqrt(n.x * n.x + n.y * n.y);
          const waveRadius = (1.0 - clickPulse) * 80;
          if (Math.abs(distCenter - waveRadius) < 15) {
            n.x += (n.x / (distCenter + 0.01)) * clickPulse * 1.2;
            n.y += (n.y / (distCenter + 0.01)) * clickPulse * 1.2;
          }
        }

        pArr[i * 3] = n.x;
        pArr[i * 3 + 1] = n.y;
        pArr[i * 3 + 2] = n.z;
      }
      nodeGeo.attributes.position.needsUpdate = true;

      // Click pulse decay
      if (clickPulse > 0.01) {
        clickPulse *= 0.93;
      } else {
        clickPulse = 0;
      }

      // Connect nearby nodes with laser lines
      const lp = linePositions;
      const lc = lineColors;

      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < maxDistance) {
            const alpha = 1 - dist / maxDistance;

            lp[lineIndex * 6] = nodes[i].x;
            lp[lineIndex * 6 + 1] = nodes[i].y;
            lp[lineIndex * 6 + 2] = nodes[i].z;
            lp[lineIndex * 6 + 3] = nodes[j].x;
            lp[lineIndex * 6 + 4] = nodes[j].y;
            lp[lineIndex * 6 + 5] = nodes[j].z;

            // Color gradient between connected nodes
            const isAlt = (i + j) % 2 === 0;
            lc[lineIndex * 6] = isAlt ? 1.0 * alpha : 0.0;
            lc[lineIndex * 6 + 1] = isAlt ? 0.0 : 0.9 * alpha;
            lc[lineIndex * 6 + 2] = 0.9 * alpha;
            lc[lineIndex * 6 + 3] = 0.5 * alpha;
            lc[lineIndex * 6 + 4] = 0.0;
            lc[lineIndex * 6 + 5] = 1.0 * alpha;

            lineIndex++;
          }
        }
      }

      lineGeo.setDrawRange(0, lineIndex * 2);
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;

      // Smooth camera pan with mouse
      camera.position.x += (mouse.x * 12 - camera.position.x) * 0.05;
      camera.position.y += (mouse.y * 8 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderFrame();
    } else {
      const animate = () => {
        animId = requestAnimationFrame(animate);
        renderFrame();
      };
      animate();
    }

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [mountRef]);
}

// ── Password strength estimate (client-side hint only, not validation) ───────
function getPasswordStrength(password) {
  if (!password) return { label: '', pct: 0, level: 'none' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Very Weak', pct: 20, level: 'weak' },
    { label: 'Weak', pct: 40, level: 'weak' },
    { label: 'Fair', pct: 60, level: 'fair' },
    { label: 'Strong', pct: 80, level: 'strong' },
    { label: 'Very Strong', pct: 100, level: 'strong' },
  ];
  return levels[Math.min(score, levels.length - 1)];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEMO_CREDENTIALS = {
  username: 'commander',
  email: 'commander@aerolaunch.com',
  password: 'commander123',
};

const Login = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const mountRef = useRef(null);
  const emailInputRef = useRef(null);

  useCyberPlexus(mountRef);

  // Autofocus identifier field on mount, and whenever switching login/register
  useEffect(() => {
    emailInputRef.current?.focus();
  }, [isRegistering]);

  // Restore remembered user/email from a prior visit
  useEffect(() => {
    const saved = localStorage.getItem('aerolaunch_remembered_email');
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  const strength = isRegistering ? getPasswordStrength(password) : null;

  const handleKeyUp = useCallback((e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  }, []);

  const validate = () => {
    const identifier = email.trim();
    if (!identifier || !password) {
      setError('Please enter both username/email and password.');
      return false;
    }
    if (isRegistering && !EMAIL_PATTERN.test(identifier)) {
      setError('Please enter a valid email address to register.');
      return false;
    }
    if (isRegistering && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const performAuth = async (identifier, secret, registerMode = false) => {
    setError('');
    setWarning('');
    setIsSubmitting(true);
    try {
      const result = registerMode
        ? await register(identifier.trim(), secret)
        : await login(identifier.trim(), secret);

      if (result.success) {
        if (rememberMe) {
          localStorage.setItem('aerolaunch_remembered_email', identifier.trim());
        } else {
          localStorage.removeItem('aerolaunch_remembered_email');
        }

        if (result.warning) {
          setWarning(result.warning);
          setTimeout(() => navigate('/'), 1800);
        } else {
          navigate('/');
        }
      } else {
        setError(result.error || 'Authentication rejected.');
      }
    } catch {
      setError('Uplink failed. Check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setWarning('');

    if (!validate()) return;
    await performAuth(email, password, isRegistering);
  };

  const handleFillDemo = () => {
    setIsRegistering(false);
    setError('');
    setWarning('');
    setEmail(DEMO_CREDENTIALS.username);
    setPassword(DEMO_CREDENTIALS.password);
  };

  const handleInstantDemoLogin = async () => {
    setIsRegistering(false);
    setEmail(DEMO_CREDENTIALS.username);
    setPassword(DEMO_CREDENTIALS.password);
    await performAuth(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password, false);
  };

  return (
    <div className="login-container">
      <div ref={mountRef} className="login-3d-background" aria-hidden="true" />

      <div className="login-card glass animate-fade-in">
        <div className="login-header">
          <div className="logo-ring">
            <Rocket className="login-logo" size={32} />
          </div>
          <h2 data-text="AeroLaunch Core">AeroLaunch Core</h2>
          <p>
            {isRegistering
              ? 'Create a cadet profile for 3D Rocket Design and Flight Telemetry.'
              : 'Sign in to access the 3D Rocket Workshop and Flight Telemetry.'}
          </p>
        </div>

        {!isRegistering && (
          <div className="demo-access-box">
            <div className="demo-access-header">
              <span className="demo-badge">DEMO ACCESS</span>
              <span className="demo-hint">Instant visitor sign-in</span>
            </div>
            <div className="demo-creds-row">
              <div>
                <span className="demo-cred-label">User</span>
                <code>{DEMO_CREDENTIALS.username}</code>
              </div>
              <div>
                <span className="demo-cred-label">Password</span>
                <code>{DEMO_CREDENTIALS.password}</code>
              </div>
            </div>
            <div className="demo-actions">
              <button
                type="button"
                className="demo-fill-btn"
                onClick={handleFillDemo}
                disabled={isSubmitting}
              >
                Fill Credentials
              </button>
              <button
                type="button"
                className="demo-login-btn"
                onClick={handleInstantDemoLogin}
                disabled={isSubmitting}
              >
                <Zap size={14} />
                <span>Quick Demo Login</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* aria-live region announces messages to screen readers as they appear */}
          <div aria-live="polite">
            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}
            {warning && (
              <div className="warning-message" role="status">
                <ShieldAlert size={16} />
                <span>{warning}</span>
              </div>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="email">{isRegistering ? 'Cadet Email' : 'Username or Email'}</label>
            <div className="input-wrapper">
              <User className="input-icon" size={18} />
              <input
                ref={emailInputRef}
                type={isRegistering ? 'email' : 'text'}
                id="email"
                placeholder={isRegistering ? 'cadet@aerolaunch.com' : 'commander or commander@aerolaunch.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete={isRegistering ? 'email' : 'username'}
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={handleKeyUp}
                onKeyDown={handleKeyUp}
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                disabled={isSubmitting}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {capsLockOn && (
              <div className="caps-lock-warning">
                <AlertTriangle size={13} />
                <span>Caps Lock is on</span>
              </div>
            )}

            {isRegistering && password && (
              <div className={`password-strength strength-${strength.level}`}>
                <div className="strength-bar">
                  <div
                    className="strength-fill"
                    style={{ width: `${strength.pct}%` }}
                  />
                </div>
                <span className="strength-label">{strength.label}</span>
              </div>
            )}
          </div>

          <div className="remember-row">
            <label className="remember-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
              />
              <span>Remember my username</span>
            </label>
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="spin" size={18} />
                {isRegistering ? 'Registering…' : 'Signing in…'}
              </>
            ) : (
              <>
                {isRegistering ? 'Register Cadet Profile' : 'Sign In to Workshop'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="login-toggle">
          <button
            type="button"
            className="toggle-link"
            onClick={() => {
              setIsRegistering((v) => !v);
              setError('');
              setWarning('');
            }}
            disabled={isSubmitting}
          >
            {isRegistering
              ? 'Already registered? Click to login'
              : 'New cadet? Create an account'}
          </button>
        </div>

        <div className="login-footer">
          <p>Local Auth Storage: Active // Demo & Custom Cadet Profiles</p>
        </div>
      </div>
    </div>
  );
};

export default Login;