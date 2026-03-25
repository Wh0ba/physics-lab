import "./HomePage.css";

const experiments = [
	{
		id: "pendulum",
		icon: "🕰️",
		title: "البندول البسيط",
		subtitle: "قانون الجاذبية والتأرجح",
		desc: "غيّر الطول والزاوية وشاهد كيف تتغير دورة البندول",
		color: "#00f5ff",
		glow: "rgba(0,245,255,0.3)",
		difficulty: "سهل",
		tags: ["جاذبية", "حركة دورية"],
	},
	{
		id: "projectile",
		icon: "🚀",
		title: "الحركة المقذوفة",
		subtitle: "قوانين نيوتن والمقذوفات",
		desc: "أطلق قذيفة واضبط الزاوية والسرعة وشاهد المسار",
		color: "#ff7c38",
		glow: "rgba(255,124,56,0.3)",
		difficulty: "متوسط",
		tags: ["ميكانيك", "مسار"],
	},
	{
		id: "atom",
		icon: "⚛️",
		title: "بنية الذرة",
		subtitle: "الجدول الدوري والإلكترونات",
		desc: "اختر عنصراً وشاهد إلكتروناته تدور حول النواة",
		color: "#00f5ff",
		glow: "rgba(0,245,255,0.3)",
		difficulty: "سهل",
		tags: ["ذرة", "إلكترونات", "جدول دوري"],
	},
	{
		id: "waves",
		icon: "💻",
		title: "الموجات والتداخل",
		subtitle: "فيزياء الموجات",
		desc: "شاهد كيف تتداخل موجتان وتنشئان أنماطاً رائعة",
		color: "#ffe44d",
		glow: "rgba(255,228,77,0.3)",
		difficulty: "متوسط",
		tags: ["موجات", "تداخل"],
	},
	{
		id: "optics",
		icon: "🔦",
		title: "انكسار الضوء",
		subtitle: "البصريات وقانون سنيل",
		desc: "وجّه شعاع الضوء وشاهد كيف ينكسر عند المرور بين وسطين",
		color: "#ff4d94",
		glow: "rgba(255,77,148,0.3)",
		difficulty: "سهل",
		tags: ["ضوء", "بصريات"],
	},
	{
		id: "gas",
		icon: "💨",
		title: "قوانين الغازات",
		subtitle: "قانون بويل وشارل",
		desc: "غيّر الضغط والحجم والحرارة وشاهد تأثير كل منها على الغاز",
		color: "#b47eff",
		glow: "rgba(180,126,255,0.3)",
		difficulty: "متوسط",
		tags: ["غازات", "حرارة"],
	},
];

const diffColor = { سهل: "#39ff88", متوسط: "#ffe44d", متقدم: "#ff4d94" };

export default function HomePage({ onSelect }) {
	return (
		<div className='home'>
			{/* Ambient orbs */}
			<div className='orb orb1' />
			<div className='orb orb2' />
			<div className='orb orb3' />

			{/* Header */}
			<header className='lab-header'>
				<div className='lab-logo'>
					<span className='logo-icon'>🥼</span>
					<div className='logo-text'>
						<span className='logo-en'>SMART LAB</span>
						<span className='logo-ar'>المختبر الذكي</span>
					</div>
				</div>
				<p className='lab-tagline'>إعداد الست: بان امين سليمان</p>
				<div className='header-stats'>
					<div className='stat'>
						<span className='stat-n'>6</span>
						<span className='stat-l'>تجارب</span>
					</div>
					<div className='stat-div' />
					<div className='stat'>
						<span className='stat-n'>تعلم</span>
						<span className='stat-l'>بلا حدود</span>
					</div>
					<div className='stat-div' />
					<div className='stat'>
						<span className='stat-n'>بيجي</span>
						<span className='stat-l'>مديرية تربية</span>
					</div>
				</div>
			</header>

			{/* Grid */}
			<main className='exp-grid'>
				{experiments.map((exp, i) => (
					<button
						key={exp.id}
						className='exp-card'
						style={{
							"--c": exp.color,
							"--glow": exp.glow,
							animationDelay: `${i * 0.09}s`,
						}}
						onClick={() => onSelect(exp)}>
						{/* Scan line effect */}
						<div className='card-scan' />
						{/* Corner accents */}
						<div className='corner tl' />
						<div className='corner tr' />
						<div className='corner bl' />
						<div className='corner br' />

						<div className='card-top'>
							<div className='exp-icon-wrap'>
								<span className='exp-icon'>{exp.icon}</span>
							</div>
							<span
								className='diff-badge'
								style={{
									color: diffColor[exp.difficulty],
									borderColor: diffColor[exp.difficulty],
								}}>
								{exp.difficulty}
							</span>
						</div>

						<h3 className='exp-title'>{exp.title}</h3>
						<p className='exp-subtitle'>{exp.subtitle}</p>
						<p className='exp-desc'>{exp.desc}</p>

						<div className='exp-tags'>
							{exp.tags.map((t) => (
								<span key={t} className='tag'>
									{t}
								</span>
							))}
						</div>

						<div className='exp-cta'>
							<span>ابدأ التجربة</span>
							<span className='cta-arrow'>←</span>
						</div>
					</button>
				))}
			</main>

			<footer className='lab-footer'>
				<span>⚗️ المختبر الذكي</span>
				<span>جميع الحقوق محفوظة © بان امين سليمان 2026 </span>
			</footer>
		</div>
	);
}
