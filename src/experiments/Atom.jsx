import { useEffect, useRef, useState } from "react";
import "./Atom.css";
import "./Experiment.css";

// ─────────────────────────────────────────────
//  ELEMENT DATA
//  shells: electron count per shell (K, L, M, N, O, P, Q)
// ─────────────────────────────────────────────
const ELEMENTS = [
	{
		z: 1,
		symbol: "H",
		name: "الهيدروجين",
		nameEn: "Hydrogen",
		mass: 1.008,
		shells: [1],
		color: "#ffffff",
		category: "لافلز",
	},
	{
		z: 2,
		symbol: "He",
		name: "الهيليوم",
		nameEn: "Helium",
		mass: 4.003,
		shells: [2],
		color: "#d9ffff",
		category: "غاز نبيل",
	},
	{
		z: 3,
		symbol: "Li",
		name: "الليثيوم",
		nameEn: "Lithium",
		mass: 6.941,
		shells: [2, 1],
		color: "#cc80ff",
		category: "فلز قلوي",
	},
	{
		z: 4,
		symbol: "Be",
		name: "البيريليوم",
		nameEn: "Beryllium",
		mass: 9.012,
		shells: [2, 2],
		color: "#c2ff00",
		category: "فلز قلوي ترابي",
	},
	{
		z: 5,
		symbol: "B",
		name: "البورون",
		nameEn: "Boron",
		mass: 10.811,
		shells: [2, 3],
		color: "#ffb5b5",
		category: "شبه فلز",
	},
	{
		z: 6,
		symbol: "C",
		name: "الكربون",
		nameEn: "Carbon",
		mass: 12.011,
		shells: [2, 4],
		color: "#909090",
		category: "لافلز",
	},
	{
		z: 7,
		symbol: "N",
		name: "النيتروجين",
		nameEn: "Nitrogen",
		mass: 14.007,
		shells: [2, 5],
		color: "#3050f8",
		category: "لافلز",
	},
	{
		z: 8,
		symbol: "O",
		name: "الأكسجين",
		nameEn: "Oxygen",
		mass: 15.999,
		shells: [2, 6],
		color: "#ff0d0d",
		category: "لافلز",
	},
	{
		z: 9,
		symbol: "F",
		name: "الفلور",
		nameEn: "Fluorine",
		mass: 18.998,
		shells: [2, 7],
		color: "#90e050",
		category: "هالوجين",
	},
	{
		z: 10,
		symbol: "Ne",
		name: "النيون",
		nameEn: "Neon",
		mass: 20.18,
		shells: [2, 8],
		color: "#b3e3f5",
		category: "غاز نبيل",
	},
	{
		z: 11,
		symbol: "Na",
		name: "الصوديوم",
		nameEn: "Sodium",
		mass: 22.99,
		shells: [2, 8, 1],
		color: "#ab5cf2",
		category: "فلز قلوي",
	},
	{
		z: 12,
		symbol: "Mg",
		name: "المغنيسيوم",
		nameEn: "Magnesium",
		mass: 24.305,
		shells: [2, 8, 2],
		color: "#8aff00",
		category: "فلز قلوي ترابي",
	},
	{
		z: 13,
		symbol: "Al",
		name: "الألومنيوم",
		nameEn: "Aluminum",
		mass: 26.982,
		shells: [2, 8, 3],
		color: "#bfa6a6",
		category: "فلز ما بعد الانتقال",
	},
	{
		z: 14,
		symbol: "Si",
		name: "السيليكون",
		nameEn: "Silicon",
		mass: 28.086,
		shells: [2, 8, 4],
		color: "#f0c8a0",
		category: "شبه فلز",
	},
	{
		z: 15,
		symbol: "P",
		name: "الفوسفور",
		nameEn: "Phosphorus",
		mass: 30.974,
		shells: [2, 8, 5],
		color: "#ff8000",
		category: "لافلز",
	},
	{
		z: 16,
		symbol: "S",
		name: "الكبريت",
		nameEn: "Sulfur",
		mass: 32.065,
		shells: [2, 8, 6],
		color: "#ffff30",
		category: "لافلز",
	},
	{
		z: 17,
		symbol: "Cl",
		name: "الكلور",
		nameEn: "Chlorine",
		mass: 35.453,
		shells: [2, 8, 7],
		color: "#1ff01f",
		category: "هالوجين",
	},
	{
		z: 18,
		symbol: "Ar",
		name: "الأرغون",
		nameEn: "Argon",
		mass: 39.948,
		shells: [2, 8, 8],
		color: "#80d1e3",
		category: "غاز نبيل",
	},
	{
		z: 19,
		symbol: "K",
		name: "البوتاسيوم",
		nameEn: "Potassium",
		mass: 39.098,
		shells: [2, 8, 8, 1],
		color: "#8f40d4",
		category: "فلز قلوي",
	},
	{
		z: 20,
		symbol: "Ca",
		name: "الكالسيوم",
		nameEn: "Calcium",
		mass: 40.078,
		shells: [2, 8, 8, 2],
		color: "#3dff00",
		category: "فلز قلوي ترابي",
	},
	{
		z: 26,
		symbol: "Fe",
		name: "الحديد",
		nameEn: "Iron",
		mass: 55.845,
		shells: [2, 8, 14, 2],
		color: "#e06633",
		category: "فلز انتقالي",
	},
	{
		z: 29,
		symbol: "Cu",
		name: "النحاس",
		nameEn: "Copper",
		mass: 63.546,
		shells: [2, 8, 18, 1],
		color: "#c88033",
		category: "فلز انتقالي",
	},
	{
		z: 30,
		symbol: "Zn",
		name: "الزنك",
		nameEn: "Zinc",
		mass: 65.38,
		shells: [2, 8, 18, 2],
		color: "#7d80b0",
		category: "فلز انتقالي",
	},
	{
		z: 47,
		symbol: "Ag",
		name: "الفضة",
		nameEn: "Silver",
		mass: 107.868,
		shells: [2, 8, 18, 18, 1],
		color: "#c0c0c0",
		category: "فلز انتقالي",
	},
	{
		z: 79,
		symbol: "Au",
		name: "الذهب",
		nameEn: "Gold",
		mass: 196.967,
		shells: [2, 8, 18, 32, 18, 1],
		color: "#ffd700",
		category: "فلز انتقالي",
	},
	{
		z: 82,
		symbol: "Pb",
		name: "الرصاص",
		nameEn: "Lead",
		mass: 207.2,
		shells: [2, 8, 18, 32, 18, 4],
		color: "#575961",
		category: "فلز ما بعد الانتقال",
	},
	{
		z: 92,
		symbol: "U",
		name: "اليورانيوم",
		nameEn: "Uranium",
		mass: 238.029,
		shells: [2, 8, 18, 32, 21, 9, 2],
		color: "#008fff",
		category: "أكتينيد",
	},
];

const SHELL_NAMES = ["K", "L", "M", "N", "O", "P", "Q"];

const CATEGORY_COLORS = {
	لافلز: "#39ff88",
	"غاز نبيل": "#00f5ff",
	"فلز قلوي": "#cc80ff",
	"فلز قلوي ترابي": "#c2ff00",
	"شبه فلز": "#ffb5b5",
	هالوجين: "#90e050",
	"فلز ما بعد الانتقال": "#bfa6a6",
	"فلز انتقالي": "#ffa500",
	أكتينيد: "#ff6b6b",
};

// ─────────────────────────────────────────────
//  COMPONENT
// ─────────────────────────────────────────────
export default function Atom({ color = "#00f5ff" }) {
	const canvasRef = useRef(null);
	const animRef = useRef(null);
	const selectedRef = useRef(ELEMENTS[5]); // Carbon default
	const speedRef = useRef(1);
	const trailsRef = useRef(true);
	const [selected, setSelected] = useState(ELEMENTS[5]);
	const [speed, setSpeed] = useState(1);
	const [showTrails, setShowTrails] = useState(true);
	const [search, setSearch] = useState("");

	// Keep refs in sync
	useEffect(() => {
		selectedRef.current = selected;
	}, [selected]);
	useEffect(() => {
		speedRef.current = speed;
	}, [speed]);
	useEffect(() => {
		trailsRef.current = showTrails;
	}, [showTrails]);

	// ── Canvas animation ──────────────────────────────────────
	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext("2d");

		// Per-electron phase offsets (stable between renders)
		const phaseMap = {};
		const getPhase = (shellIdx, eIdx) => {
			const key = `${shellIdx}-${eIdx}`;
			if (phaseMap[key] === undefined)
				phaseMap[key] = Math.random() * Math.PI * 2;
			return phaseMap[key];
		};

		// Electron trail history
		const trailMap = {};

		let t = 0;

		const resize = () => {
			canvas.width = canvas.offsetWidth * devicePixelRatio;
			canvas.height = canvas.offsetHeight * devicePixelRatio;
			ctx.scale(devicePixelRatio, devicePixelRatio);
		};
		resize();
		window.addEventListener("resize", resize);

		const draw = () => {
			const el = selectedRef.current;
			const spd = speedRef.current;
			const W = canvas.offsetWidth;
			const H = canvas.offsetHeight;
			const cx = W / 2;
			const cy = H / 2;
			const maxR = Math.min(cx, cy) * 0.88;

			t += 0.012 * spd;

			ctx.clearRect(0, 0, W, H);

			// ── Radial glow behind nucleus ──
			const nGlow = ctx.createRadialGradient(
				cx,
				cy,
				0,
				cx,
				cy,
				maxR * 0.55,
			);
			nGlow.addColorStop(0, `${el.color}18`);
			nGlow.addColorStop(0.5, `${el.color}08`);
			nGlow.addColorStop(1, "transparent");
			ctx.fillStyle = nGlow;
			ctx.fillRect(0, 0, W, H);

			const numShells = el.shells.length;
			// Space shells evenly; first shell gets a bit more room
			const shellRadii = el.shells.map((_, i) => {
				const fraction = (i + 1) / numShells;
				return maxR * (0.22 + fraction * 0.78);
			});

			// ── Orbital rings ──
			el.shells.forEach((_, si) => {
				const r = shellRadii[si];
				ctx.beginPath();
				ctx.arc(cx, cy, r, 0, Math.PI * 2);
				ctx.strokeStyle = `rgba(255,255,255,0.06)`;
				ctx.lineWidth = 1;
				ctx.stroke();

				// Shell label (K, L, M…)
				ctx.fillStyle = "rgba(255,255,255,0.18)";
				ctx.font = `bold ${Math.max(10, 12 - si)}px Orbitron, monospace`;
				ctx.textAlign = "left";
				ctx.fillText(SHELL_NAMES[si], cx + r + 6, cy + 4);
			});

			// ── Electrons ──
			el.shells.forEach((count, si) => {
				const r = shellRadii[si];
				// Speed decreases for outer shells (like real atoms roughly)
				const angSpeed = (1 / (si + 1)) * 0.7;

				for (let ei = 0; ei < count; ei++) {
					const phase = getPhase(si, ei);
					const base = (2 * Math.PI * ei) / count;
					const angle = t * angSpeed + base + phase;
					const ex = cx + Math.cos(angle) * r;
					const ey = cy + Math.sin(angle) * r;

					// Trail
					const tKey = `${si}-${ei}`;
					if (!trailMap[tKey]) trailMap[tKey] = [];
					trailMap[tKey].push({ x: ex, y: ey });
					const MAX_TRAIL = 35;
					if (trailMap[tKey].length > MAX_TRAIL)
						trailMap[tKey].shift();

					if (trailsRef.current && trailMap[tKey].length > 1) {
						const trail = trailMap[tKey];
						for (let k = 1; k < trail.length; k++) {
							const alpha = k / trail.length;
							ctx.beginPath();
							ctx.arc(
								trail[k].x,
								trail[k].y,
								2 * alpha,
								0,
								Math.PI * 2,
							);
							ctx.fillStyle = `${el.color}${Math.floor(alpha * 90)
								.toString(16)
								.padStart(2, "0")}`;
							ctx.fill();
						}
					}

					// Electron body
					const eR = Math.max(3.5, 5 - si * 0.5);
					const eGrad = ctx.createRadialGradient(
						ex - eR * 0.3,
						ey - eR * 0.3,
						0.5,
						ex,
						ey,
						eR * 1.6,
					);
					eGrad.addColorStop(0, "#ffffff");
					eGrad.addColorStop(0.4, el.color);
					eGrad.addColorStop(1, el.color + "00");
					ctx.beginPath();
					ctx.arc(ex, ey, eR, 0, Math.PI * 2);
					ctx.fillStyle = eGrad;
					ctx.shadowBlur = 12;
					ctx.shadowColor = el.color;
					ctx.fill();
					ctx.shadowBlur = 0;
				}
			});

			// ── Nucleus ──
			const nucR = Math.max(18, Math.min(42, 10 + el.z * 0.28));

			// Outer glow
			const outerGlow = ctx.createRadialGradient(
				cx,
				cy,
				nucR * 0.5,
				cx,
				cy,
				nucR * 2.5,
			);
			outerGlow.addColorStop(0, el.color + "55");
			outerGlow.addColorStop(1, "transparent");
			ctx.beginPath();
			ctx.arc(cx, cy, nucR * 2.5, 0, Math.PI * 2);
			ctx.fillStyle = outerGlow;
			ctx.fill();

			// Core
			const nucGrad = ctx.createRadialGradient(
				cx - nucR * 0.3,
				cy - nucR * 0.3,
				1,
				cx,
				cy,
				nucR,
			);
			nucGrad.addColorStop(0, "#ffffff");
			nucGrad.addColorStop(0.35, el.color);
			nucGrad.addColorStop(1, el.color + "bb");
			ctx.beginPath();
			ctx.arc(cx, cy, nucR, 0, Math.PI * 2);
			ctx.fillStyle = nucGrad;
			ctx.shadowBlur = 30;
			ctx.shadowColor = el.color;
			ctx.fill();
			ctx.shadowBlur = 0;

			// Symbol in nucleus
			ctx.fillStyle = "#000000cc";
			ctx.font = `900 ${Math.max(10, nucR * 0.9)}px Orbitron, monospace`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(el.symbol, cx, cy);
			ctx.textBaseline = "alphabetic";

			animRef.current = requestAnimationFrame(draw);
		};

		animRef.current = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(animRef.current);
			window.removeEventListener("resize", resize);
		};
	}, []);

	// ── Filtered element list ──────────────────────────────────
	const filtered = ELEMENTS.filter(
		(el) =>
			el.name.includes(search) ||
			el.nameEn.toLowerCase().includes(search.toLowerCase()) ||
			el.symbol.toLowerCase().includes(search.toLowerCase()),
	);

	const catColor = CATEGORY_COLORS[selected.category] || color;

	return (
		<div className='exp-layout atom-layout'>
			{/* ── Canvas ── */}
			<div className='canvas-area'>
				<canvas ref={canvasRef} className='sim-canvas' />

				{/* Overlay chips */}
				<div className='canvas-overlay-info'>
					<div
						className='info-chip'
						style={{ borderColor: catColor, color: catColor }}>
						{selected.symbol} — {selected.name}
					</div>
					<div
						className='info-chip'
						style={{
							borderColor: "#ffffff30",
							color: "#ffffffaa",
						}}>
						Z = {selected.z}
					</div>
				</div>

				{/* Bottom overlay: electron config */}
				<div className='atom-config-bar'>
					{selected.shells.map((count, i) => (
						<div key={i} className='shell-pill'>
							<span className='shell-pill-name'>
								{SHELL_NAMES[i]}
							</span>
							<span
								className='shell-pill-count'
								style={{ color: catColor }}>
								{count}
							</span>
						</div>
					))}
				</div>
			</div>

			{/* ── Controls ── */}
			<aside className='controls-panel'>
				<div className='panel-title'>⚛️ اختر العنصر</div>

				{/* Search */}
				<input
					className='atom-search'
					placeholder='🔍 ابحث بالاسم أو الرمز...'
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>

				{/* Element list */}
				<div className='element-list'>
					{filtered.map((el) => (
						<button
							key={el.z}
							className={`element-row ${selected.z === el.z ? "active" : ""}`}
							style={
								selected.z === el.z
									? {
											"--ec": el.color,
											borderColor: el.color,
										}
									: { "--ec": el.color }
							}
							onClick={() => {
								setSelected(el);
								setSearch("");
							}}>
							<span className='el-z'>{el.z}</span>
							<span
								className='el-symbol'
								style={{ color: el.color }}>
								{el.symbol}
							</span>
							<span className='el-name'>{el.name}</span>
							<span
								className='el-cat'
								style={{
									color:
										CATEGORY_COLORS[el.category] || "#888",
								}}>
								{el.category}
							</span>
						</button>
					))}
					{filtered.length === 0 && (
						<p className='no-results'>لا توجد نتائج 🔍</p>
					)}
				</div>

				{/* Info card */}
				<div
					className='atom-info-card'
					style={{ borderColor: catColor + "55" }}>
					<div
						className='aic-header'
						style={{ background: catColor + "18" }}>
						<span
							className='aic-symbol'
							style={{ color: catColor }}>
							{selected.symbol}
						</span>
						<div>
							<div className='aic-name'>{selected.name}</div>
							<div className='aic-name-en'>{selected.nameEn}</div>
						</div>
					</div>
					<div className='aic-grid'>
						<div className='aic-row'>
							<span>العدد الذري</span>
							<span style={{ color: catColor }}>
								{selected.z}
							</span>
						</div>
						<div className='aic-row'>
							<span>الكتلة الذرية</span>
							<span style={{ color: catColor }}>
								{selected.mass}
							</span>
						</div>
						<div className='aic-row'>
							<span>عدد الإلكترونات</span>
							<span style={{ color: catColor }}>
								{selected.z}
							</span>
						</div>
						<div className='aic-row'>
							<span>عدد البروتونات</span>
							<span style={{ color: catColor }}>
								{selected.z}
							</span>
						</div>
						<div className='aic-row'>
							<span>عدد المدارات</span>
							<span style={{ color: catColor }}>
								{selected.shells.length}
							</span>
						</div>
						<div className='aic-row'>
							<span>التصنيف</span>
							<span style={{ color: catColor }}>
								{selected.category}
							</span>
						</div>
						<div className='aic-row full'>
							<span>توزيع الإلكترونات</span>
							<span style={{ color: catColor }}>
								{selected.shells.join(" - ")}
							</span>
						</div>
					</div>
				</div>

				{/* Speed + Trail controls */}
				<div className='control-group'>
					<label className='ctrl-label'>
						سرعة الإلكترونات:{" "}
						<span style={{ color: catColor }}>{speed}×</span>
					</label>
					<input
						type='range'
						min='0.2'
						max='5'
						step='0.1'
						value={speed}
						onChange={(e) => setSpeed(+e.target.value)}
						className='slider'
						style={{ "--cc": catColor }}
					/>
				</div>

				<div className='toggle-row'>
					<label className='toggle-label'>
						إظهار مسارات الإلكترونات
					</label>
					<button
						className={`toggle-btn ${showTrails ? "on" : ""}`}
						style={{ "--cc": catColor }}
						onClick={() => setShowTrails((v) => !v)}>
						{showTrails ? "✓ مفعّل" : "○ معطّل"}
					</button>
				</div>

				<div className='fact-box'>
					<div className='fact-title'>💡 حقيقة علمية</div>
					<p>
						المدار الأول (K) يتسع لـ 2 إلكترون، والثاني (L) لـ 8،
						والثالث (M) لـ 18. الإلكترونات في المدار الخارجي هي التي
						تحدد خصائص العنصر الكيميائية!
					</p>
				</div>
			</aside>
		</div>
	);
}
