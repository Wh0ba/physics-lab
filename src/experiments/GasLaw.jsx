import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function GasLaw({ color }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [pressure, setPressure] = useState(1);
  const [volume, setVolume] = useState(200);
  const [temp, setTemp] = useState(300);
  const [mode, setMode] = useState("boyle"); // boyle | charles
  const [particles, setParticles] = useState([]);
  const particlesRef = useRef([]);
  const params = useRef({ pressure: 1, volume: 200, temp: 300 });

  useEffect(() => { params.current = { pressure, volume, temp }; }, [pressure, volume, temp]);

  // Init particles
  useEffect(() => {
    const count = Math.floor(volume / 6);
    const ps = Array.from({ length: Math.min(count, 50) }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
    }));
    particlesRef.current = ps;
  }, []);

  // Update particle count with volume
  useEffect(() => {
    const count = Math.max(5, Math.min(60, Math.floor(volume / 5)));
    while (particlesRef.current.length < count) {
      particlesRef.current.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 });
    }
    while (particlesRef.current.length > count) particlesRef.current.pop();
  }, [volume]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = canvas.offsetWidth * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      const p = params.current;
      ctx.clearRect(0, 0, W, H);

      // Container
      const maxW = Math.min(W * 0.6, 320);
      const maxH = H * 0.65;
      const containerW = maxW * (p.volume / 300);
      const containerH = maxH;
      const cx = W / 2, cy = H * 0.55;
      const left = cx - containerW / 2, top = cy - containerH / 2;

      // Temp color
      const t = p.temp;
      const r = Math.min(255, Math.floor((t - 100) * 0.6));
      const b = Math.max(0, Math.floor(255 - (t - 100) * 0.6));
      const gasColor = `rgba(${r}, 80, ${b}, 0.15)`;

      // Gas fill
      ctx.fillStyle = gasColor;
      ctx.fillRect(left, top, containerW, containerH);

      // Container walls
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowBlur = 10; ctx.shadowColor = color;
      ctx.strokeRect(left, top, containerW, containerH);
      ctx.shadowBlur = 0;

      // Pressure pistons (arrows on top and bottom)
      const arrowLen = Math.min(40, (p.pressure - 0.5) * 20);
      ctx.fillStyle = color + "cc";
      // Top arrow
      if (arrowLen > 2) {
        ctx.beginPath(); ctx.moveTo(cx, top - 10); ctx.lineTo(cx - 8, top - 10 - arrowLen); ctx.lineTo(cx + 8, top - 10 - arrowLen); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx, top - 10); ctx.lineTo(cx, top + arrowLen); ctx.strokeStyle = color + "60"; ctx.lineWidth = 2; ctx.stroke();
      }

      // Particles
      const ps = particlesRef.current;
      const speed = Math.sqrt(p.temp / 300) * 1.8;
      ps.forEach(part => {
        part.x += part.vx * 0.016 * speed;
        part.y += part.vy * 0.016 * speed;
        if (part.x < 0.02 || part.x > 0.98) part.vx *= -1;
        if (part.y < 0.02 || part.y > 0.98) part.vy *= -1;
        part.x = Math.max(0.02, Math.min(0.98, part.x));
        part.y = Math.max(0.02, Math.min(0.98, part.y));

        const px = left + part.x * containerW;
        const py = top + part.y * containerH;
        const partR = 4;

        const g = ctx.createRadialGradient(px, py, 0, px, py, partR);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, `rgb(${r},80,${b})`);
        ctx.beginPath(); ctx.arc(px, py, partR, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.shadowBlur = 6; ctx.shadowColor = `rgb(${r},80,${b})`;
        ctx.fill(); ctx.shadowBlur = 0;
      });

      // Labels
      ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.font = "bold 12px Tajawal"; ctx.textAlign = "center";
      ctx.fillText(`P = ${p.pressure.toFixed(1)} atm`, cx, top - 15);
      ctx.fillText(`V = ${p.volume} cm³`, cx, top + containerH + 20);
      ctx.fillText(`T = ${p.temp} K`, cx, top + containerH + 38);

      // PV label
      const pv = (p.pressure * p.volume).toFixed(0);
      ctx.fillStyle = color; ctx.font = "bold 14px Orbitron, monospace";
      ctx.fillText(`PV = ${pv}`, cx, H - 20);

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, [color]);

  // Boyle's law: P₁V₁ = P₂V₂ → adjust V when P changes
  const handlePressure = (val) => {
    if (mode === "boyle") {
      const newV = Math.round((1 * 200) / val);
      setPressure(val);
      setVolume(Math.max(40, Math.min(350, newV)));
    } else {
      setPressure(val);
    }
  };

  // Charles's law: V/T = const → adjust V when T changes
  const handleTemp = (val) => {
    if (mode === "charles") {
      const newV = Math.round((200 / 300) * val);
      setTemp(val);
      setVolume(Math.max(40, Math.min(350, newV)));
    } else {
      setTemp(val);
    }
  };

  return (
    <div className="exp-layout">
      <div className="canvas-area">
        <canvas ref={canvasRef} className="sim-canvas" />
      </div>
      <aside className="controls-panel">
        <div className="panel-title">🎛️ التحكم في التجربة</div>

        <div className="mode-switcher">
          <button className={`mode-btn ${mode === "boyle" ? "active" : ""}`} style={mode === "boyle" ? { "--cc": color } : {}} onClick={() => setMode("boyle")}>
            قانون بويل
          </button>
          <button className={`mode-btn ${mode === "charles" ? "active" : ""}`} style={mode === "charles" ? { "--cc": color } : {}} onClick={() => setMode("charles")}>
            قانون شارل
          </button>
        </div>

        <div className="control-group">
          <label className="ctrl-label">الضغط: <span style={{ color }}>{pressure.toFixed(1)} atm</span></label>
          <input type="range" min="0.3" max="5" step="0.1" value={pressure} onChange={e => handlePressure(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">الحجم: <span style={{ color }}>{volume} cm³</span></label>
          <input type="range" min="40" max="350" value={volume} onChange={e => setVolume(+e.target.value)} className="slider" style={{ "--cc": color }} disabled={mode !== "manual"} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">درجة الحرارة: <span style={{ color: temp > 400 ? "#ff4d4d" : temp < 200 ? "#4d9fff" : color }}>{temp} K ({temp - 273}°C)</span></label>
          <input type="range" min="100" max="600" value={temp} onChange={e => handleTemp(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>

        <div className="readout-grid">
          <div className="readout"><span className="ro-label">P × V</span><span className="ro-val" style={{ color }}>{(pressure * volume).toFixed(0)}</span></div>
          <div className="readout"><span className="ro-label">V / T</span><span className="ro-val" style={{ color }}>{(volume / temp).toFixed(2)}</span></div>
          <div className="readout"><span className="ro-label">الحالة</span><span className="ro-val" style={{ color }}>{temp > 373 ? "بخار 💨" : temp < 273 ? "صلب ❄️" : "سائل 💧"}</span></div>
        </div>

        <div className="fact-box">
          <div className="fact-title">💡 {mode === "boyle" ? "قانون بويل" : "قانون شارل"}</div>
          {mode === "boyle"
            ? <p>عند ثبات الحرارة: P × V = ثابت. أي إذا ضاعف الضغط نقص الحجم للنصف!</p>
            : <p>عند ثبات الضغط: V / T = ثابت. أي كلما ارتفعت الحرارة ازداد حجم الغاز!</p>}
        </div>
      </aside>
    </div>
  );
}
