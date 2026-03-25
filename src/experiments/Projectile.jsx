import { useEffect, useRef, useState } from "react";
import "./Experiment.css";

export default function Projectile({ color }) {
	const canvasRef = useRef(null);
	const stateRef = useRef({ projectiles: [], running: false });
	const animRef = useRef(null);
	const [angle, setAngle] = useState(45);
	const [speed, setSpeed] = useState(60);
	const [gravity, setGravity] = useState(9.8);
	const [stats, setStats] = useState({ range: 0, maxH: 0, time: 0 });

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
			const s = stateRef.current;
			const W = canvas.offsetWidth,
				H = canvas.offsetHeight;
			const SCALE = W / 300;
			const groundY = H - 50;

			ctx.clearRect(0, 0, W, H);

			// Ground
			const gGrad = ctx.createLinearGradient(0, groundY, 0, H);
			gGrad.addColorStop(0, "rgba(57,255,136,0.3)");
			gGrad.addColorStop(1, "transparent");
			ctx.fillStyle = gGrad;
			ctx.fillRect(0, groundY, W, H - groundY);
			ctx.strokeStyle = "rgba(57,255,136,0.6)";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(0, groundY);
			ctx.lineTo(W, groundY);
			ctx.stroke();

			// Grid lines
			ctx.strokeStyle = "rgba(255,255,255,0.04)";
			ctx.lineWidth = 1;
			for (let x = 0; x < W; x += 40) {
				ctx.beginPath();
				ctx.moveTo(x, 0);
				ctx.lineTo(x, H);
				ctx.stroke();
			}
			for (let y = 0; y < H; y += 40) {
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.lineTo(W, y);
				ctx.stroke();
			}

			// Cannon
			const cx = 40,
				cy = groundY;
			const rad = (angle * Math.PI) / 180;
			ctx.save();
			ctx.translate(cx, cy);
			ctx.rotate(-rad);
			ctx.fillStyle = "#aaa";
			ctx.shadowBlur = 10;
			ctx.shadowColor = color;
			ctx.fillRect(0, -8, 50, 16);
			ctx.shadowBlur = 0;
			ctx.restore();
			ctx.beginPath();
			ctx.arc(cx, cy, 14, 0, Math.PI * 2);
			ctx.fillStyle = "#666";
			ctx.fill();

			// Angle indicator
			ctx.strokeStyle = `${color}40`;
			ctx.lineWidth = 1.5;
			ctx.setLineDash([4, 4]);
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			ctx.lineTo(cx + Math.cos(-rad) * 80, cy + Math.sin(-rad) * 80);
			ctx.stroke();
			ctx.setLineDash([]);

			// Update and draw projectiles
			s.projectiles.forEach((p) => {
				if (p.landed) return;
				p.t += 0.025;
				p.x = p.x0 + p.vx * p.t;
				p.y = p.y0 + p.vy * p.t - 0.5 * gravity * p.t * p.t;
				if (p.y <= 0) {
					p.landed = true;
					p.y = 0;
				}
				p.trail.push({ x: p.x, y: p.y });
				if (p.trail.length > 120) p.trail.shift();

				// Trail
				for (let i = 1; i < p.trail.length; i++) {
					const alpha = i / p.trail.length;
					ctx.beginPath();
					ctx.arc(
						cx + p.trail[i].x * SCALE,
						groundY - p.trail[i].y * SCALE,
						2.5 * alpha,
						0,
						Math.PI * 2,
					);
					ctx.fillStyle = `${color}${Math.floor(alpha * 160)
						.toString(16)
						.padStart(2, "0")}`;
					ctx.fill();
				}

				// Ball
				if (!p.landed) {
					const bx2 = cx + p.x * SCALE,
						by2 = groundY - p.y * SCALE;
					const g2 = ctx.createRadialGradient(
						bx2 - 3,
						by2 - 3,
						1,
						bx2,
						by2,
						10,
					);
					g2.addColorStop(0, "#fff");
					g2.addColorStop(0.4, color);
					g2.addColorStop(1, color + "44");
					ctx.beginPath();
					ctx.arc(bx2, by2, 10, 0, Math.PI * 2);
					ctx.fillStyle = g2;
					ctx.shadowBlur = 20;
					ctx.shadowColor = color;
					ctx.fill();
					ctx.shadowBlur = 0;

					// Landing x marker
					const maxR = (p.vx * 2 * p.vy) / gravity;
					ctx.strokeStyle = `${color}30`;
					ctx.lineWidth = 1;
					ctx.setLineDash([3, 3]);
					ctx.beginPath();
					ctx.moveTo(cx + maxR * SCALE, groundY);
					ctx.lineTo(cx + maxR * SCALE, groundY - 20);
					ctx.stroke();
					ctx.setLineDash([]);
				}
			});

			animRef.current = requestAnimationFrame(draw);
		};

		animRef.current = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(animRef.current);
			window.removeEventListener("resize", resize);
		};
	}, [color, gravity, angle]);

	const launch = () => {
		const rad = (angle * Math.PI) / 180;
		const vx = speed * Math.cos(rad);
		const vy = speed * Math.sin(rad);
		const range = (vx * 2 * vy) / gravity;
		const maxH = (vy * vy) / (2 * gravity);
		const time = (2 * vy) / gravity;
		setStats({
			range: range.toFixed(1),
			maxH: maxH.toFixed(1),
			time: time.toFixed(2),
		});
		stateRef.current.projectiles.push({
			x0: 0,
			y0: 0,
			x: 0,
			y: 0,
			vx,
			vy,
			t: 0,
			landed: false,
			trail: [],
		});
		if (stateRef.current.projectiles.length > 4)
			stateRef.current.projectiles.shift();
	};

	const clear = () => {
		stateRef.current.projectiles = [];
		setStats({ range: 0, maxH: 0, time: 0 });
	};

	return (
		<div className='exp-layout'>
			<div className='canvas-area'>
				<canvas ref={canvasRef} className='sim-canvas' />
			</div>
			<aside className='controls-panel'>
				<div className='panel-title'>🎛️ التحكم في التجربة</div>

				<div className='control-group'>
					<label className='ctrl-label'>
						زاوية الإطلاق: <span style={{ color }}>{angle}°</span>
					</label>
					<input
						type='range'
						min='5'
						max='85'
						value={angle}
						onChange={(e) => setAngle(+e.target.value)}
						className='slider'
						style={{ "--cc": color }}
					/>
				</div>
				<div className='control-group'>
					<label className='ctrl-label'>
						السرعة الابتدائية:{" "}
						<span style={{ color }}>{speed} م/ث</span>
					</label>
					<input
						type='range'
						min='10'
						max='100'
						value={speed}
						onChange={(e) => setSpeed(+e.target.value)}
						className='slider'
						style={{ "--cc": color }}
					/>
				</div>
				<div className='control-group'>
					<label className='ctrl-label'>
						الجاذبية: <span style={{ color }}>{gravity} م/ث²</span>
					</label>
					<input
						type='range'
						min='1'
						max='25'
						step='0.5'
						value={gravity}
						onChange={(e) => setGravity(+e.target.value)}
						className='slider'
						style={{ "--cc": color }}
					/>
				</div>

				<div className='readout-grid'>
					<div className='readout'>
						<span className='ro-label'>المدى الأفقي</span>
						<span className='ro-val' style={{ color }}>
							{stats.range} م
						</span>
					</div>
					<div className='readout'>
						<span className='ro-label'>أقصى ارتفاع</span>
						<span className='ro-val' style={{ color }}>
							{stats.maxH} م
						</span>
					</div>
					<div className='readout'>
						<span className='ro-label'>زمن الطيران</span>
						<span className='ro-val' style={{ color }}>
							{stats.time} ث
						</span>
					</div>
					<div className='readout'>
						<span className='ro-label'>أفضل زاوية</span>
						<span className='ro-val' style={{ color }}>
							45°
						</span>
					</div>
				</div>

				<div className='btn-row'>
					<button
						className='ctrl-btn primary'
						style={{ "--cc": color }}
						onClick={launch}>
						🚀 أطلق!
					</button>
					<button className='ctrl-btn secondary' onClick={clear}>
						🗑️ مسح
					</button>
				</div>

				<div className='fact-box'>
					<div className='fact-title'>💡 حقيقة علمية</div>
					<p>
						أقصى مدى للمقذوف يتحقق عند زاوية 45° — لأنها أفضل توازن
						بين الحركة الأفقية والعمودية!
					</p>
				</div>
			</aside>
		</div>
	);
}
