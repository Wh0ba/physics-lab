import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function Gravity({ color }) {
	const canvasRef = useRef(null);
	const animRef = useRef(null);
	const stateRef = useRef({
		bodies: [
			{
				x: 80,
				y: 0,
				vx: 0,
				vy: 39.7,
				mass: 0.5,
				color: "#00f5ff",
				trail: [],
				name: "الكوكب الأول",
			},
			{
				x: 160,
				y: 0,
				vx: 0,
				vy: 28.1,
				mass: 0.3,
				color: "#ff4d94",
				trail: [],
				name: "الكوكب الثاني",
			},
		],
		star: { x: 0, y: 0, mass: 1000 },
		running: true,
	});
	const [mass1, setMass1] = useState(0.5);
	const [mass2, setMass2] = useState(0.3);
	const [G, setG] = useState(1000);
	const [running, setRunning] = useState(true);
	const [showForces, setShowForces] = useState(true);

	useEffect(() => {
		const s = stateRef.current;
		s.bodies[0].mass = mass1;
		s.bodies[1].mass = mass2;
	}, [mass1, mass2]);

	useEffect(() => {
		stateRef.current.running = running;
	}, [running]);

	const reset = () => {
		const G_val = G;
		const M = 1000;
		const v1 = Math.sqrt((G_val * M) / 80);
		const v2 = Math.sqrt((G_val * M) / 160);
		stateRef.current.bodies = [
			{
				x: 80,
				y: 0,
				vx: 0,
				vy: v1,
				mass: mass1,
				color: "#00f5ff",
				trail: [],
				name: "الكوكب الأول",
			},
			{
				x: 160,
				y: 0,
				vx: 0,
				vy: v2,
				mass: mass2,
				color: "#ff4d94",
				trail: [],
				name: "الكوكب الثاني",
			},
		];
	};

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext("2d");
		const gRef = { val: G };
		const resize = () => {
			canvas.width = canvas.offsetWidth * devicePixelRatio;
			canvas.height = canvas.offsetHeight * devicePixelRatio;
			ctx.scale(devicePixelRatio, devicePixelRatio);
		};
		resize();
		window.addEventListener("resize", resize);

		const draw = () => {
			const s = stateRef.current;
			const W = canvas.offsetWidth,
				H = canvas.offsetHeight;
			const cx = W / 2,
				cy = H / 2;
			gRef.val = G;

			ctx.clearRect(0, 0, W, H);

			// Grid
			ctx.strokeStyle = "rgba(255,255,255,0.04)";
			ctx.lineWidth = 1;
			for (let x = cx % 40; x < W; x += 40) {
				ctx.beginPath();
				ctx.moveTo(x, 0);
				ctx.lineTo(x, H);
				ctx.stroke();
			}
			for (let y = cy % 40; y < H; y += 40) {
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.lineTo(W, y);
				ctx.stroke();
			}

			// Star (central body)
			const starR = 22;
			const starGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, starR);
			starGrad.addColorStop(0, "#fffacd");
			starGrad.addColorStop(0.5, "#ffd700");
			starGrad.addColorStop(1, "#ff8c00");
			ctx.beginPath();
			ctx.arc(cx, cy, starR, 0, Math.PI * 2);
			ctx.fillStyle = starGrad;
			ctx.shadowBlur = 40;
			ctx.shadowColor = "#ffd700";
			ctx.fill();
			ctx.shadowBlur = 0;

			// Physics update - Velocity Verlet Integration for stability
			if (s.running) {
				const dt = 0.008;
				const bodies = s.bodies;
				const STAR_MASS = s.star.mass;

				bodies.forEach((b) => {
					// Initial acceleration calculation
					const dx = -b.x,
						dy = -b.y;
					const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
					const force =
						(gRef.val * STAR_MASS * b.mass) / (dist * dist);
					const ax = (force / b.mass) * (dx / dist);
					const ay = (force / b.mass) * (dy / dist);

					// Half-step velocity update
					b.vx += ax * (dt * 0.5);
					b.vy += ay * (dt * 0.5);

					// Position update
					b.x += b.vx * dt;
					b.y += b.vy * dt;

					// Recalculate acceleration at new position
					const dx2 = -b.x,
						dy2 = -b.y;
					const dist2 = Math.max(Math.sqrt(dx2 * dx2 + dy2 * dy2), 1);
					const force2 =
						(gRef.val * STAR_MASS * b.mass) / (dist2 * dist2);
					const ax2 = (force2 / b.mass) * (dx2 / dist2);
					const ay2 = (force2 / b.mass) * (dy2 / dist2);

					// Final half-step velocity update
					b.vx += ax2 * (dt * 0.5);
					b.vy += ay2 * (dt * 0.5);

					b.trail.push({ x: b.x, y: b.y });
					if (b.trail.length > 300) b.trail.shift();
				});
			}

			// Draw bodies
			s.bodies.forEach((b) => {
				// Trail
				ctx.beginPath();
				b.trail.forEach((pt, i) => {
					const sx = cx + pt.x,
						sy = cy + pt.y;
					i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
				});
				ctx.strokeStyle = b.color + "40";
				ctx.lineWidth = 1.5;
				ctx.stroke();

				const bx = cx + b.x,
					by = cy + b.y;
				const r = Math.max(8, Math.sqrt(b.mass) * 1.5);

				// Force arrow to star
				if (showForces) {
					const dx = cx - bx,
						dy = cy - by;
					const dist = Math.sqrt(dx * dx + dy * dy);
					const arrowLen = Math.min(40, 2000 / dist);
					ctx.beginPath();
					ctx.moveTo(bx, by);
					ctx.lineTo(
						bx + (dx / dist) * arrowLen,
						by + (dy / dist) * arrowLen,
					);
					ctx.strokeStyle = b.color + "80";
					ctx.lineWidth = 2;
					ctx.stroke();
				}

				const g = ctx.createRadialGradient(
					bx - r * 0.3,
					by - r * 0.3,
					1,
					bx,
					by,
					r,
				);
				g.addColorStop(0, "#fff");
				g.addColorStop(0.4, b.color);
				g.addColorStop(1, b.color + "44");
				ctx.beginPath();
				ctx.arc(bx, by, r, 0, Math.PI * 2);
				ctx.fillStyle = g;
				ctx.shadowBlur = 20;
				ctx.shadowColor = b.color;
				ctx.fill();
				ctx.shadowBlur = 0;

				ctx.fillStyle = "rgba(255,255,255,0.7)";
				ctx.font = "bold 11px Tajawal";
				ctx.textAlign = "center";
				ctx.fillText(b.name, bx, by - r - 6);
			});

			animRef.current = requestAnimationFrame(draw);
		};
		animRef.current = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(animRef.current);
			window.removeEventListener("resize", resize);
		};
	}, [color, showForces, G]);

	return (
		<div className='exp-layout'>
			<div className='canvas-area'>
				<canvas ref={canvasRef} className='sim-canvas' />
			</div>
			<aside className='controls-panel'>
				<div className='panel-title'>🎛️ التحكم في التجربة</div>

				<div className='control-group'>
					<label className='ctrl-label'>
						كتلة الكوكب ١{" "}
						<span style={{ color: "#00f5ff" }}>({mass1})</span>
					</label>
					<input
						type='range'
						min='0.1'
						max='2'
						step='0.1'
						value={mass1}
						onChange={(e) => setMass1(+e.target.value)}
						className='slider'
						style={{ "--cc": "#00f5ff" }}
					/>
				</div>
				<div className='control-group'>
					<label className='ctrl-label'>
						كتلة الكوكب ٢{" "}
						<span style={{ color: "#ff4d94" }}>({mass2})</span>
					</label>
					<input
						type='range'
						min='0.1'
						max='2'
						step='0.1'
						value={mass2}
						onChange={(e) => setMass2(+e.target.value)}
						className='slider'
						style={{ "--cc": "#ff4d94" }}
					/>
				</div>
				<div className='control-group'>
					<label className='ctrl-label'>
						ثابت الجاذبية G: <span style={{ color }}>{G}</span>
					</label>
					<input
						type='range'
						min='500'
						max='2000'
						step='100'
						value={G}
						onChange={(e) => setG(+e.target.value)}
						className='slider'
						style={{ "--cc": color }}
					/>
				</div>

				<div className='toggle-row'>
					<label className='toggle-label'>إظهار قوى الجاذبية</label>
					<button
						className={`toggle-btn ${showForces ? "on" : ""}`}
						style={{ "--cc": color }}
						onClick={() => setShowForces((v) => !v)}>
						{showForces ? "✓ مفعّل" : "○ معطّل"}
					</button>
				</div>

				<div className='btn-row'>
					<button
						className='ctrl-btn primary'
						style={{ "--cc": color }}
						onClick={() => setRunning((r) => !r)}>
						{running ? "⏸ إيقاف" : "▶ تشغيل"}
					</button>
					<button className='ctrl-btn secondary' onClick={reset}>
						🔄 إعادة
					</button>
				</div>

				<div className='fact-box'>
					<div className='fact-title'>💡 حقيقة علمية</div>
					<p>
						قانون نيوتن للجاذبية: القوة تتناسب طردياً مع حاصل ضرب
						الكتلتين وعكسياً مع مربع المسافة بينهما!
					</p>
				</div>
			</aside>
		</div>
	);
}
