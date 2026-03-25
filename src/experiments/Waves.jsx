import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function Waves({ color }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const tRef = useRef(0);
  const [freq1, setFreq1] = useState(2);
  const [freq2, setFreq2] = useState(3);
  const [amp1, setAmp1] = useState(50);
  const [amp2, setAmp2] = useState(50);
  const [phase, setPhase] = useState(0);
  const [mode, setMode] = useState("interference"); // interference | separate

  const params = useRef({ freq1: 2, freq2: 3, amp1: 50, amp2: 50, phase: 0, mode: "interference" });

  useEffect(() => { params.current = { freq1, freq2, amp1, amp2, phase: phase * Math.PI / 180, mode }; }, [freq1, freq2, amp1, amp2, phase, mode]);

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

    const drawWave = (points, strokeColor, lineWidth = 2) => {
      ctx.beginPath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.shadowBlur = 8;
      ctx.shadowColor = strokeColor;
      points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const draw = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      tRef.current += 0.04;
      const t = tRef.current;
      const p = params.current;
      ctx.clearRect(0, 0, W, H);

      // Background grid
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const rows = p.mode === "interference" ? 3 : 3;
      const rowH = H / rows;

      const buildWave = (centerY, freq, amp, phaseOffset, col) => {
        const pts = [];
        for (let x = 0; x <= W; x += 2) {
          const y = centerY + amp * Math.sin((x / W) * freq * Math.PI * 2 - t + phaseOffset);
          pts.push({ x, y });
        }
        return pts;
      };

      if (p.mode === "interference") {
        // Wave 1
        const w1 = buildWave(rowH * 0.5, p.freq1, p.amp1, 0, "#00f5ff");
        drawWave(w1, "#00f5ff88", 2);

        // Wave 2
        const w2 = buildWave(rowH * 1.5, p.freq2, p.amp2, p.phase, "#ff4d94");
        drawWave(w2, "#ff4d9488", 2);

        // Combined
        const cPts = [];
        for (let x = 0; x <= W; x += 2) {
          const y1 = p.amp1 * Math.sin((x / W) * p.freq1 * Math.PI * 2 - t);
          const y2 = p.amp2 * Math.sin((x / W) * p.freq2 * Math.PI * 2 - t + p.phase);
          cPts.push({ x, y: rowH * 2.5 + y1 + y2 });
        }
        drawWave(cPts, color, 3);

        // Labels
        ctx.fillStyle = "#00f5ff88"; ctx.font = "bold 14px Tajawal"; ctx.textAlign = "right";
        ctx.fillText("الموجة الأولى", W - 12, rowH * 0.5 - p.amp1 - 10);
        ctx.fillStyle = "#ff4d9488";
        ctx.fillText("الموجة الثانية", W - 12, rowH * 1.5 - p.amp2 - 10);
        ctx.fillStyle = color;
        ctx.fillText("المحصلة (تداخل)", W - 12, rowH * 2.5 - Math.max(p.amp1, p.amp2) - 10);

        // Dividers
        ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.setLineDash([6, 4]);
        [rowH, rowH * 2].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
        ctx.setLineDash([]);

        // Center axes
        ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1;
        [rowH * 0.5, rowH * 1.5, rowH * 2.5].forEach(y => {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        });
      }
      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, [color]);

  return (
    <div className="exp-layout">
      <div className="canvas-area">
        <canvas ref={canvasRef} className="sim-canvas" />
      </div>
      <aside className="controls-panel">
        <div className="panel-title">🎛️ التحكم في التجربة</div>

        <div className="wave-legend">
          <span style={{ color: "#00f5ff" }}>■ الموجة الأولى</span>
          <span style={{ color: "#ff4d94" }}>■ الموجة الثانية</span>
          <span style={{ color }}>■ المحصلة</span>
        </div>

        <div className="control-group">
          <label className="ctrl-label">تردد الموجة ١: <span style={{ color: "#00f5ff" }}>{freq1} هرتز</span></label>
          <input type="range" min="1" max="8" step="0.5" value={freq1} onChange={e => setFreq1(+e.target.value)} className="slider" style={{ "--cc": "#00f5ff" }} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">سعة الموجة ١: <span style={{ color: "#00f5ff" }}>{amp1}</span></label>
          <input type="range" min="10" max="70" value={amp1} onChange={e => setAmp1(+e.target.value)} className="slider" style={{ "--cc": "#00f5ff" }} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">تردد الموجة ٢: <span style={{ color: "#ff4d94" }}>{freq2} هرتز</span></label>
          <input type="range" min="1" max="8" step="0.5" value={freq2} onChange={e => setFreq2(+e.target.value)} className="slider" style={{ "--cc": "#ff4d94" }} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">سعة الموجة ٢: <span style={{ color: "#ff4d94" }}>{amp2}</span></label>
          <input type="range" min="10" max="70" value={amp2} onChange={e => setAmp2(+e.target.value)} className="slider" style={{ "--cc": "#ff4d94" }} />
        </div>
        <div className="control-group">
          <label className="ctrl-label">فرق الطور: <span style={{ color }}>{phase}°</span></label>
          <input type="range" min="0" max="360" value={phase} onChange={e => setPhase(+e.target.value)} className="slider" style={{ "--cc": color }} />
        </div>

        <div className="readout-grid">
          <div className="readout"><span className="ro-label">نوع التداخل</span>
            <span className="ro-val" style={{ color }}>{phase === 0 ? "بناء 📈" : phase === 180 ? "هدام 📉" : "جزئي"}</span>
          </div>
          <div className="readout"><span className="ro-label">فرق التردد</span>
            <span className="ro-val" style={{ color }}>{Math.abs(freq1 - freq2)} هرتز</span>
          </div>
        </div>

        <div className="fact-box">
          <div className="fact-title">💡 حقيقة علمية</div>
          <p>عندما يكون فرق الطور = 0° يحدث تداخل بناء (مجموع). وعندما = 180° يحدث تداخل هدام (إلغاء). هذا أساس عمل سماعات إلغاء الضوضاء!</p>
        </div>
      </aside>
    </div>
  );
}
