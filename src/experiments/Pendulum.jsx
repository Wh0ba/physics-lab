import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function Pendulum({ color }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ angle: Math.PI / 4, velocity: 0, length: 200, gravity: 9.8, damping: 0.999, running: true, trail: [] });
  const animRef = useRef(null);
  const [length, setLength] = useState(200);
  const [angle, setAngle] = useState(45);
  const [gravity, setGravity] = useState(9.8);
  const [period, setPeriod] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const s = stateRef.current;
    s.length = length;
    s.gravity = gravity;
    setPeriod((2 * Math.PI * Math.sqrt(length / 100 / gravity)).toFixed(2));
  }, [length, gravity]);

  useEffect(() => {
    const s = stateRef.current;
    s.angle = (angle * Math.PI) / 180;
    s.velocity = 0;
    s.trail = [];
  }, [angle]);

  useEffect(() => { stateRef.current.running = running; }, [running]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let lastTime = null;

    const resize = () => {
      canvas.width = canvas.offsetWidth * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (timestamp) => {
      const s = stateRef.current;
      const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.02) : 0.016;
      lastTime = timestamp;

      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      const cx = W / 2, cy = H * 0.18;
      const L = s.length * (H / 500);

      if (s.running) {
        const acc = -(s.gravity / (L / 1)) * Math.sin(s.angle);
        s.velocity = (s.velocity + acc * dt * 15) * s.damping;
        s.angle += s.velocity * dt * 15;
      }

      const bx = cx + Math.sin(s.angle) * L;
      const by = cy + Math.cos(s.angle) * L;

      // Trail
      s.trail.push({ x: bx, y: by });
      if (s.trail.length > 80) s.trail.shift();

      ctx.clearRect(0, 0, W, H);

      // Ceiling mount
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(cx - 40, cy); ctx.lineTo(cx + 40, cy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Pivot circle
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Trail
      for (let i = 1; i < s.trail.length; i++) {
        const alpha = i / s.trail.length;
        ctx.beginPath();
        ctx.arc(s.trail[i].x, s.trail[i].y, 3 * alpha, 0, Math.PI * 2);
        ctx.fillStyle = `${color}${Math.floor(alpha * 80).toString(16).padStart(2, "0")}`;
        ctx.fill();
      }

      // String
      const grad = ctx.createLinearGradient(cx, cy, bx, by);
      grad.addColorStop(0, "rgba(255,255,255,0.5)");
      grad.addColorStop(1, "rgba(255,255,255,0.15)");
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bob
      const grad2 = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, 22);
      grad2.addColorStop(0, "#ffffff");
      grad2.addColorStop(0.3, color);
      grad2.addColorStop(1, color + "88");
      ctx.beginPath();
      ctx.arc(bx, by, 22, 0, Math.PI * 2);
      ctx.fillStyle = grad2;
      ctx.shadowBlur = 25;
      ctx.shadowColor = color;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Angle arc
      ctx.beginPath();
      ctx.arc(cx, cy, 50, Math.PI / 2, Math.PI / 2 + s.angle, s.angle < 0);
      ctx.strokeStyle = `${color}60`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [color]);

  const reset = () => {
    stateRef.current.velocity = 0;
    stateRef.current.angle = (angle * Math.PI) / 180;
    stateRef.current.trail = [];
  };

  return (
    <div className="exp-layout">
      <div className="canvas-area">
        <canvas ref={canvasRef} className="sim-canvas" />
        <div className="canvas-overlay-info">
          <div className="info-chip" style={{ borderColor: color, color }}>
            الزاوية: {(stateRef.current?.angle * 180 / Math.PI || 0).toFixed(1)}°
          </div>
        </div>
      </div>

      <aside className="controls-panel">
        <div className="panel-title">🎛️ التحكم في التجربة</div>

        <div className="control-group">
          <label className="ctrl-label">طول الخيط: <span style={{ color }}>{length} وحدة</span></label>
          <input type="range" min="80" max="380" value={length}
            onChange={e => setLength(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>

        <div className="control-group">
          <label className="ctrl-label">زاوية البداية: <span style={{ color }}>{angle}°</span></label>
          <input type="range" min="5" max="85" value={angle}
            onChange={e => setAngle(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>

        <div className="control-group">
          <label className="ctrl-label">الجاذبية: <span style={{ color }}>{gravity} م/ث²</span></label>
          <input type="range" min="1" max="25" step="0.1" value={gravity}
            onChange={e => setGravity(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>

        <div className="readout-grid">
          <div className="readout"><span className="ro-label">الدورة الزمنية</span><span className="ro-val" style={{ color }}>{period} ث</span></div>
          <div className="readout"><span className="ro-label">الجاذبية</span><span className="ro-val" style={{ color }}>{gravity === 9.8 ? "الأرض 🌍" : gravity < 4 ? "القمر 🌙" : "المريخ 🔴"}</span></div>
        </div>

        <div className="btn-row">
          <button className="ctrl-btn primary" style={{ "--cc": color }} onClick={() => setRunning(r => !r)}>
            {running ? "⏸ إيقاف" : "▶ تشغيل"}
          </button>
          <button className="ctrl-btn secondary" onClick={reset}>🔄 إعادة</button>
        </div>

        <div className="fact-box">
          <div className="fact-title">💡 حقيقة علمية</div>
          <p>زمن دورة البندول يعتمد فقط على طوله وشدة الجاذبية — وليس على كتلة الثقل! اكتشف هذا غاليليو عام 1602.</p>
        </div>
      </aside>
    </div>
  );
}
