import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function Optics({ color }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [angle, setAngle] = useState(40);
  const [n1, setN1] = useState(1.0);
  const [n2, setN2] = useState(1.5);
  const [medium, setMedium] = useState("زجاج");
  const params = useRef({ angle: 40, n1: 1.0, n2: 1.5 });

  const mediums = {
    "زجاج": 1.5, "ماء": 1.33, "ألماس": 2.42, "هواء": 1.0, "زجاج مكثف": 1.9
  };

  useEffect(() => { params.current = { angle, n1, n2 }; }, [angle, n1, n2]);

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
      const cx = W / 2, cy = H / 2;
      const p = params.current;
      ctx.clearRect(0, 0, W, H);

      // Two mediums
      ctx.fillStyle = "rgba(0,100,200,0.06)";
      ctx.fillRect(0, cy, W, H - cy);
      ctx.fillStyle = "rgba(255,255,255,0.02)";
      ctx.fillRect(0, 0, W, cy);

      // Medium labels
      ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.font = "bold 13px Tajawal"; ctx.textAlign = "center";
      ctx.fillText(`وسط ١ — n = ${p.n1.toFixed(2)}`, cx, 30);
      ctx.fillText(`وسط ٢ — n = ${p.n2.toFixed(2)} (${medium})`, cx, H - 15);

      // Interface line
      ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 2; ctx.setLineDash([8, 4]);
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
      ctx.setLineDash([]);

      // Normal line
      ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx, cy - 120); ctx.lineTo(cx, cy + 120); ctx.stroke();
      ctx.setLineDash([]);

      // Incident angle (from normal)
      const incRad = (p.angle * Math.PI) / 180;
      const incLen = Math.min(cy - 30, 160);
      const incX = cx - Math.sin(incRad) * incLen;
      const incY = cy - Math.cos(incRad) * incLen;

      // Incident ray
      const incGrad = ctx.createLinearGradient(incX, incY, cx, cy);
      incGrad.addColorStop(0, "#ffffff00");
      incGrad.addColorStop(1, "#ffff00cc");
      ctx.beginPath(); ctx.moveTo(incX, incY); ctx.lineTo(cx, cy);
      ctx.strokeStyle = incGrad; ctx.lineWidth = 3; ctx.shadowBlur = 12; ctx.shadowColor = "#ffff00";
      ctx.stroke(); ctx.shadowBlur = 0;

      // Snell's law: n1*sin(i) = n2*sin(r)
      const sinR = (p.n1 * Math.sin(incRad)) / p.n2;
      const totalInternalReflection = Math.abs(sinR) > 1;

      if (totalInternalReflection) {
        // Total internal reflection
        const refLen = 160;
        const reflX = cx + Math.sin(incRad) * refLen;
        const reflY = cy - Math.cos(incRad) * refLen;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(reflX, reflY);
        ctx.strokeStyle = "#ff4d94cc"; ctx.lineWidth = 3; ctx.shadowBlur = 12; ctx.shadowColor = "#ff4d94";
        ctx.stroke(); ctx.shadowBlur = 0;

        ctx.fillStyle = "#ff4d94"; ctx.font = "bold 13px Tajawal"; ctx.textAlign = "center";
        ctx.fillText("⚠️ انعكاس كلي داخلي!", cx, cy + 50);
      } else {
        // Refracted ray
        const refrRad = Math.asin(sinR);
        const refrLen = Math.min(H - cy - 30, 160);
        const refrX = cx + Math.sin(refrRad) * refrLen;
        const refrY = cy + Math.cos(refrRad) * refrLen;

        const refrGrad = ctx.createLinearGradient(cx, cy, refrX, refrY);
        refrGrad.addColorStop(0, "#00f5ffcc");
        refrGrad.addColorStop(1, "#00f5ff00");
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(refrX, refrY);
        ctx.strokeStyle = refrGrad; ctx.lineWidth = 3; ctx.shadowBlur = 12; ctx.shadowColor = "#00f5ff";
        ctx.stroke(); ctx.shadowBlur = 0;

        // Angle arcs
        ctx.strokeStyle = "#ffff0060"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, 50, -Math.PI / 2, -Math.PI / 2 + incRad, false);
        ctx.stroke();

        ctx.strokeStyle = "#00f5ff60"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, 50, Math.PI / 2 - refrRad, Math.PI / 2, false);
        ctx.stroke();

        // Angle labels
        ctx.fillStyle = "#ffff00"; ctx.font = "bold 12px Tajawal"; ctx.textAlign = "right";
        ctx.fillText(`${p.angle}°`, cx - 55, cy - 20);
        ctx.fillStyle = "#00f5ff"; ctx.textAlign = "left";
        ctx.fillText(`${(refrRad * 180 / Math.PI).toFixed(1)}°`, cx + 55, cy + 30);
      }

      // Point of incidence
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.shadowBlur = 15; ctx.shadowColor = color;
      ctx.fill(); ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, [color, medium]);

  const snellAngle = () => {
    const sinR = (n1 * Math.sin(angle * Math.PI / 180)) / n2;
    if (Math.abs(sinR) > 1) return "انعكاس كلي!";
    return (Math.asin(sinR) * 180 / Math.PI).toFixed(1) + "°";
  };

  return (
    <div className="exp-layout">
      <div className="canvas-area">
        <canvas ref={canvasRef} className="sim-canvas" />
      </div>
      <aside className="controls-panel">
        <div className="panel-title">🎛️ التحكم في التجربة</div>

        <div className="control-group">
          <label className="ctrl-label">زاوية السقوط: <span style={{ color: "#ffff00" }}>{angle}°</span></label>
          <input type="range" min="1" max="89" value={angle} onChange={e => setAngle(+e.target.value)} className="slider" style={{ "--cc": "#ffff00" }} />
        </div>

        <div className="control-group">
          <label className="ctrl-label">الوسط الثاني:</label>
          <div className="medium-btns">
            {Object.keys(mediums).map(m => (
              <button key={m} className={`medium-btn ${medium === m ? "active" : ""}`}
                style={medium === m ? { borderColor: color, color } : {}}
                onClick={() => { setMedium(m); setN2(mediums[m]); }}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="readout-grid">
          <div className="readout"><span className="ro-label">زاوية السقوط</span><span className="ro-val" style={{ color: "#ffff00" }}>{angle}°</span></div>
          <div className="readout"><span className="ro-label">زاوية الانكسار</span><span className="ro-val" style={{ color }}>{snellAngle()}</span></div>
          <div className="readout"><span className="ro-label">n₁</span><span className="ro-val" style={{ color }}>{n1}</span></div>
          <div className="readout"><span className="ro-label">n₂</span><span className="ro-val" style={{ color }}>{n2}</span></div>
        </div>

        <div className="fact-box">
          <div className="fact-title">💡 قانون سنيل</div>
          <p>n₁ × sin(θ₁) = n₂ × sin(θ₂)</p>
          <p style={{ marginTop: 6 }}>عندما ينتقل الضوء من وسط أقل كثافة إلى أكثر كثافة، ينكسر نحو العمود العادي. هذا أساس عمل العدسات والألياف الضوئية!</p>
        </div>
      </aside>
    </div>
  );
}
