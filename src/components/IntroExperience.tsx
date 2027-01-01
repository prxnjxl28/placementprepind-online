"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PARTICLES = Array.from({ length: 38 }, (_, i) => ({
  left: (i * 37.7 + 11) % 100,
  top: (i * 53.3 + 7) % 100,
  size: 2 + (i % 4),
  depth: 0.4 + (i % 5) * 0.35,
  delay: (i % 9) * 0.45,
}));

function Chars({ text, baseDelay, step, className }: { text: string; baseDelay: number; step: number; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className="intro-char"
          style={
            {
              animationDelay: `${baseDelay + i * step}s`,
              "--char-pos": `${(i / Math.max(text.length - 1, 1)) * 100}%`,
            } as React.CSSProperties
          }
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function IntroExperience() {
  const [phase, setPhase] = useState<"idle" | "leaving" | "done">("idle");
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const particleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // Raw pointer (px) + smoothed pointer (0..1) + velocity for spotlight energy
  const pointer = useRef({ x: -9999, y: -9999, active: false });
  const target = useRef({ x: 0.5, y: 0.5 });
  const current = useRef({ x: 0.5, y: 0.5 });
  const velocity = useRef(0);
  const magnet = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const particleState = useRef(PARTICLES.map(() => ({ x: 0, y: 0 })));
  const trail = useRef<{ x: number; y: number; life: number }[]>([]);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "show") {
      setPhase("done");
      return;
    }
    document.body.style.overflow = "hidden";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return () => { document.body.style.overflow = ""; };

    let raf = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      if (canvas) {
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      const prevX = current.current.x;
      const prevY = current.current.y;
      current.current.x += (target.current.x - current.current.x) * 0.075;
      current.current.y += (target.current.y - current.current.y) * 0.075;
      const speed = Math.hypot(current.current.x - prevX, current.current.y - prevY);
      velocity.current += (Math.min(speed * 26, 1) - velocity.current) * 0.08;

      const el = rootRef.current;
      if (el) {
        el.style.setProperty("--mx", current.current.x.toFixed(4));
        el.style.setProperty("--my", current.current.y.toFixed(4));
        el.style.setProperty("--px", `${pointer.current.x}px`);
        el.style.setProperty("--py", `${pointer.current.y}px`);
        el.style.setProperty("--energy", velocity.current.toFixed(3));
      }

      // Magnetic button: spring toward pull target, ease back when far
      const btn = btnRef.current;
      if (btn) {
        const m = magnet.current;
        m.x += (m.tx - m.x) * 0.16;
        m.y += (m.ty - m.y) * 0.16;
        btn.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
      }

      // Particles: depth parallax + gentle repel from cursor, spring-smoothed
      const W = window.innerWidth;
      const H = window.innerHeight;
      const parX = (current.current.x - 0.5);
      const parY = (current.current.y - 0.5);
      for (let i = 0; i < PARTICLES.length; i++) {
        const node = particleRefs.current[i];
        if (!node) continue;
        const p = PARTICLES[i];
        let ox = parX * p.depth * -34;
        let oy = parY * p.depth * -26;
        if (pointer.current.active) {
          const bx = (p.left / 100) * W;
          const by = (p.top / 100) * H;
          const dx = bx - pointer.current.x;
          const dy = by - pointer.current.y;
          const dist = Math.hypot(dx, dy);
          const radius = 150;
          if (dist < radius && dist > 0.01) {
            const force = (1 - dist / radius) ** 2 * 46 * p.depth;
            ox += (dx / dist) * force;
            oy += (dy / dist) * force;
          }
        }
        const s = particleState.current[i];
        s.x += (ox - s.x) * 0.09;
        s.y += (oy - s.y) * 0.09;
        node.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, W, H);
        trail.current = trail.current.filter((p) => p.life > 0.02);
        for (const p of trail.current) {
          p.life *= 0.92;
          const r = 26 * p.life;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, `rgba(198,243,107,${0.2 * p.life})`);
          g.addColorStop(1, "rgba(198,243,107,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.body.style.overflow = "";
    };
  }, []);

  const onMove = useCallback((clientX: number, clientY: number) => {
    pointer.current = { x: clientX, y: clientY, active: true };
    target.current = { x: clientX / window.innerWidth, y: clientY / window.innerHeight };
    trail.current.push({ x: clientX, y: clientY, life: 1 });
    if (trail.current.length > 36) trail.current.splice(0, trail.current.length - 36);
    const btn = btnRef.current;
    if (btn) {
      // Measure untransformed centre by subtracting current magnetic offset
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2 - magnet.current.x;
      const cy = r.top + r.height / 2 - magnet.current.y;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const range = 240;
      if (dist < range) {
        const pull = 0.32 * (1 - dist / range) + 0.08;
        magnet.current.tx = dx * pull;
        magnet.current.ty = dy * pull;
      } else {
        magnet.current.tx = 0;
        magnet.current.ty = 0;
      }
    }
  }, []);

  const enter = useCallback(
    (fromButton: boolean) => {
      if (phase !== "idle") return;
      try {
        sessionStorage.setItem("pp-intro-seen", "1");
      } catch {}
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = rootRef.current;
      const btn = btnRef.current;
      if (root) {
        // Expanding reveal originates at the button (or centre for Skip)
        let ex = window.innerWidth / 2;
        let ey = window.innerHeight / 2;
        if (fromButton && btn) {
          const r = btn.getBoundingClientRect();
          ex = r.left + r.width / 2;
          ey = r.top + r.height / 2;
        }
        root.style.setProperty("--ex", `${ex}px`);
        root.style.setProperty("--ey", `${ey}px`);
        const reach = Math.hypot(
          Math.max(ex, window.innerWidth - ex),
          Math.max(ey, window.innerHeight - ey)
        );
        root.style.setProperty("--reach", `${Math.ceil(reach + 120)}px`);
      }
      document.body.classList.add("intro-revealing");
      setPhase("leaving");
      // Drive the expanding circular reveal from JS (mask radius in px).
      // CSS @property transitions proved unreliable through the CSS
      // minifier, so animate --reveal directly with the same easing.
      if (!reduced && root) {
        const reachPx = parseFloat(root.style.getPropertyValue("--reach")) || Math.max(window.innerWidth, window.innerHeight);
        const start = performance.now();
        const duration = 1150;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          root.style.setProperty("--reveal", `${(reachPx * eased).toFixed(1)}px`);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      window.setTimeout(
        () => {
          delete document.documentElement.dataset.intro;
          document.body.style.overflow = "";
          document.body.classList.remove("intro-revealing");
          setPhase("done");
        },
        reduced ? 60 : 1250
      );
    },
    [phase]
  );

  if (phase === "done") return null;

  return (
    <div
      ref={rootRef}
      className={`intro ${phase === "leaving" ? "intro-leaving" : ""}`}
      role="dialog"
      aria-label="PlacementPrep India welcome"
      onMouseMove={(e) => onMove(e.clientX, e.clientY)}
      onMouseLeave={() => {
        pointer.current.active = false;
        magnet.current.tx = 0;
        magnet.current.ty = 0;
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) onMove(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) onMove(t.clientX, t.clientY);
      }}
    >
      <div className="intro-bg" aria-hidden="true">
        <div className="intro-orb intro-orb-a" />
        <div className="intro-orb intro-orb-b" />
        <div className="intro-grid" />
        <div className="intro-ring intro-ring-a" />
        <div className="intro-ring intro-ring-b" />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            ref={(node) => {
              particleRefs.current[i] = node;
            }}
            className="intro-particle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
        <div className="intro-spotlight" />
        <div className="intro-grain" />
        <div className="intro-vignette" />
      </div>
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />
      <div className="intro-cursor" aria-hidden="true" />
      <div className="intro-pulse" aria-hidden="true" />

      <button type="button" className="intro-skip" onClick={() => enter(false)}>
        Skip Intro
      </button>
      <div className="intro-corner intro-corner-tl" aria-hidden="true">EST. FOR INDIA</div>
      <div className="intro-corner intro-corner-bl" aria-hidden="true">VOICE · PLACEMENT</div>
      <div className="intro-corner intro-corner-br" aria-hidden="true">31 COMPANIES · 12 ROLES</div>

      <div className="intro-content">
        <p className="intro-eyebrow">Free voice mock interviews</p>
        <h1 className="intro-title" aria-label="PlacementPrep India">
          <span className="intro-line">
            <Chars text="PlacementPrep" baseDelay={0.1} step={0.035} />
          </span>
          <span className="intro-line intro-line-india">
            <Chars text="India" baseDelay={0.62} step={0.07} className="intro-india-chars" />
          </span>
        </h1>
        <div className="intro-wave" aria-hidden="true">
          {[10, 22, 34, 18, 42, 26, 14, 30, 20, 38, 16, 24, 12].map((h, i) => (
            <span key={i} style={{ height: h, animationDelay: `${i * 0.09}s` }} />
          ))}
        </div>
        <p className="intro-subtitle">An intelligent experience, designed around you. AI scoring runs when the AI service is available; otherwise labelled keyword-based practice feedback runs in your browser.</p>
        <div className="intro-enter-wrap">
          <button
            ref={btnRef}
            type="button"
            className="intro-enter"
            onClick={() => enter(true)}
            onMouseEnter={() => rootRef.current?.classList.add("intro-hovering")}
            onMouseLeave={() => rootRef.current?.classList.remove("intro-hovering")}
            autoFocus
          >
            <span className="intro-enter-inner">
              ENTER EXPERIENCE <span className="intro-arrow" aria-hidden="true">→</span>
            </span>
          </button>
        </div>
        <p className="intro-hint">Speak. Get scored. Get placed.</p>
      </div>
    </div>
  );
}
