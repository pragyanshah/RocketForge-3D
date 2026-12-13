import React, { useEffect, useRef, useState } from 'react';
import './RocketCursor.css';

/**
 * RocketCursor.jsx
 * ─────────────────────────────────────────────────────────────
 * Aerospace Rocket Cursor with Inertial Flight Dynamics.
 * High-performance 60fps version with zero-lag optimization:
 *  • Stable event listeners that never tear down on hover
 *  • Throttled hover checks to avoid DOM lookup churn
 *  • High-performance hardware-accelerated canvas rendering without shadowBlur
 */
export default function RocketCursor() {
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isOverText, setIsOverText] = useState(false);

  const cursorRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const blastsRef = useRef([]);

  // Physics state
  const mousePos = useRef({ x: -100, y: -100 });
  const rocketPos = useRef({ x: -100, y: -100 });
  const velocity = useRef({ x: 0, y: 0 });
  const angleRef = useRef(-40); // Natural angled resting pose (pointing up-left)
  const animFrameId = useRef(null);
  const isHoveredRef = useRef(false);
  const isOverTextRef = useRef(false);
  const lastTargetRef = useRef(null);

  useEffect(() => {
    // Disable on touch devices
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) {
      setCursorEnabled(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });

    // Track mouse position & inspect hover target efficiently
    const handleMouseMove = (e) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      const target = e.target;
      if (target && target !== lastTargetRef.current) {
        lastTargetRef.current = target;
        const clickable = target.closest('button, a, select, [role="button"], .clickable, .fleet-card, .fps-item, .palette-card-item, .v-chip, .vp-act-btn, .comp-card');
        const nextHovered = Boolean(clickable);
        if (nextHovered !== isHoveredRef.current) {
          isHoveredRef.current = nextHovered;
          setIsHovered(nextHovered);
        }

        const textEl = target.closest('p, span, h1, h2, h3, h4, h5, h6, input, textarea, label, td, th');
        const nextOverText = Boolean(textEl && !clickable);
        if (nextOverText !== isOverTextRef.current) {
          isOverTextRef.current = nextOverText;
          setIsOverText(nextOverText);
        }
      }
    };

    // Ignition blast on click / touch ("rocket touch blast")
    const handleMouseDown = (e) => {
      setIsClicking(true);

      const blastX = e.clientX;
      const blastY = e.clientY;

      // Cyan shockwave ring
      blastsRef.current.push({
        x: blastX,
        y: blastY,
        radius: 4,
        maxRadius: 36,
        opacity: 0.9,
        color: '#00e5ff',
        lineWidth: 2.5
      });

      // Secondary orange plasma shockwave
      blastsRef.current.push({
        x: blastX,
        y: blastY,
        radius: 2,
        maxRadius: 22,
        opacity: 0.85,
        color: '#ff6600',
        lineWidth: 1.8
      });

      // Fiery explosion spark particles (optimized count)
      const sparkCount = 10;
      for (let i = 0; i < sparkCount; i++) {
        const speed = 2.5 + Math.random() * 3.8;
        const sparkAngle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        blastsRef.current.push({
          isSpark: true,
          x: blastX,
          y: blastY,
          vx: Math.cos(sparkAngle) * speed,
          vy: Math.sin(sparkAngle) * speed,
          size: 2.0 + Math.random() * 1.8,
          opacity: 1,
          color: Math.random() > 0.4 ? '#00e5ff' : '#ff7b00',
          decay: 0.042 + Math.random() * 0.02
        });
      }
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });

    // Main 60fps Physics & Render Loop
    let lastTime = performance.now();

    const loop = (currentTime) => {
      lastTime = currentTime;

      // Responsive inertia lerp (spacecraft momentum with snappy feel)
      const lerpFactor = 0.42;
      const dx = mousePos.current.x - rocketPos.current.x;
      const dy = mousePos.current.y - rocketPos.current.y;

      rocketPos.current.x += dx * lerpFactor;
      rocketPos.current.y += dy * lerpFactor;

      velocity.current.x = dx * lerpFactor;
      velocity.current.y = dy * lerpFactor;

      const speed = Math.hypot(velocity.current.x, velocity.current.y);

      // Trajectory angle: rotate nose toward movement direction when moving
      if (speed > 1.2) {
        const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        let diff = (targetAngle - angleRef.current) % 360;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        angleRef.current += diff * 0.32;
      } else {
        // Return smoothly to resting pointer angle (-40°) when stationary
        const restAngle = -40;
        let diff = (restAngle - angleRef.current) % 360;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        angleRef.current += diff * 0.12;
      }

      // Update rocket cursor DOM element (Tip of nose is at 16, 2)
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${rocketPos.current.x}px, ${rocketPos.current.y}px, 0) rotate(${angleRef.current}deg)`;
      }

      // ── Emit Thruster Plume Particles ─────────────────────
      const hovered = isHoveredRef.current;
      if (speed > 0.8 || hovered) {
        const rad = (angleRef.current - 90) * (Math.PI / 180);
        const nozzleX = rocketPos.current.x - Math.cos(rad) * 18;
        const nozzleY = rocketPos.current.y - Math.sin(rad) * 18;

        const plumeSpeed = (1.5 + Math.random() * 2.2) * (hovered ? 1.4 : 1);
        const spread = (Math.random() - 0.5) * 0.4;
        particlesRef.current.push({
          x: nozzleX + (Math.random() - 0.5) * 2,
          y: nozzleY + (Math.random() - 0.5) * 2,
          vx: -Math.cos(rad + spread) * plumeSpeed,
          vy: -Math.sin(rad + spread) * plumeSpeed,
          size: (hovered ? 3.2 : 2.2) + Math.random() * 1.6,
          opacity: 0.9,
          decay: 0.042 + Math.random() * 0.02,
          color: Math.random() > 0.45 ? '#00e5ff' : Math.random() > 0.5 ? '#ff5500' : '#ffffff'
        });
      }

      // ── Render Particles & Shockwaves ─────────────────────
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render & update exhaust plume (fast rendering without shadowBlur)
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.opacity -= p.decay;
        p.size *= 0.95;

        if (p.opacity <= 0 || p.size < 0.4) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render & update shockwaves & sparks (fast rendering without shadowBlur)
      for (let i = blastsRef.current.length - 1; i >= 0; i--) {
        const b = blastsRef.current[i];

        if (b.isSpark) {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.94;
          b.vy *= 0.94;
          b.opacity -= b.decay;

          if (b.opacity <= 0) {
            blastsRef.current.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = Math.max(0, b.opacity);
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          b.radius += (b.maxRadius - b.radius) * 0.2;
          b.opacity -= 0.05;

          if (b.opacity <= 0 || b.radius >= b.maxRadius - 1) {
            blastsRef.current.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = Math.max(0, b.opacity);
          ctx.strokeStyle = b.color;
          ctx.lineWidth = b.lineWidth;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      animFrameId.current = requestAnimationFrame(loop);
    };

    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [cursorEnabled]);

  if (!cursorEnabled) return null;

  return (
    <>
      {/* Background Particle & Shockwave Canvas */}
      <canvas ref={canvasRef} className="rocket-cursor-canvas" />

      {/* Futuristic Rocket Cursor Silhouette */}
      <div
        ref={cursorRef}
        className={`rocket-cursor-wrapper ${isHovered ? 'hovered' : ''} ${isClicking ? 'clicking' : ''} ${isOverText ? 'over-text' : ''}`}
      >
        <svg
          className="rocket-cursor-svg"
          viewBox="0 0 32 32"
          width="28"
          height="28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Pulsing Engine Exhaust Flame */}
          <path
            className="rocket-cursor-flame"
            d="M13 23 L16 31 L19 23 Z"
            fill="url(#exhaustFlameGrad)"
          />

          {/* Side Stabilizer Fins */}
          <path
            d="M9 18 L4 23 L10 22 Z"
            fill="#00e5ff"
            opacity="0.9"
          />
          <path
            d="M23 18 L28 23 L22 22 Z"
            fill="#00e5ff"
            opacity="0.9"
          />

          {/* Aerodynamic Rocket Fuselage Body */}
          <path
            d="M16 2 C12 7, 10 15, 11 23 L21 23 C22 15, 20 7, 16 2 Z"
            fill="url(#fuselageGrad)"
            stroke="#00e5ff"
            strokeWidth="1.2"
          />

          {/* Center Cockpit Avionics Visor */}
          <ellipse
            cx="16"
            cy="11"
            rx="2.2"
            ry="3.5"
            fill="#00e5ff"
            opacity="0.95"
          />

          {/* Stage Line Detail */}
          <line
            x1="11.5"
            y1="17"
            x2="20.5"
            y2="17"
            stroke="#a855f7"
            strokeWidth="1.0"
          />

          {/* Engine Nozzle Bell */}
          <rect
            x="13.5"
            y="23"
            width="5"
            height="1.5"
            rx="0.5"
            fill="#334155"
            stroke="#00e5ff"
            strokeWidth="0.8"
          />

          {/* Gradients */}
          <defs>
            <linearGradient id="fuselageGrad" x1="11" y1="2" x2="21" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f8fafc" />
              <stop offset="0.65" stopColor="#94a3b8" />
              <stop offset="1" stopColor="#0f172a" />
            </linearGradient>

            <linearGradient id="exhaustFlameGrad" x1="16" y1="23" x2="16" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00e5ff" />
              <stop offset="0.5" stopColor="#ff6600" />
              <stop offset="1" stopColor="#ff0044" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Hover Target Lock Reticle */}
        <div className="rocket-cursor-reticle" />
      </div>
    </>
  );
}
