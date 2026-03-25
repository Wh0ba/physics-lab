import Atom from "../experiments/Atom";
import GasLaw from "../experiments/GasLaw";
import Gravity from "../experiments/Gravity";
import Optics from "../experiments/Optics";
import Pendulum from "../experiments/Pendulum";
import Projectile from "../experiments/Projectile";
import Waves from "../experiments/Waves";
import "./ExperimentShell.css";

const MAP = {
	pendulum: Pendulum,
	projectile: Projectile,
	atom: Atom,
	waves: Waves,
	gravity: Gravity,
	optics: Optics,
	gas: GasLaw,
};

export default function ExperimentShell({ exp, onBack }) {
	const ExpComponent = MAP[exp.id];
	return (
		<div className='shell'>
			<header className='shell-header' style={{ "--c": exp.color }}>
				<button className='shell-back' onClick={onBack}>
					<span>◄</span>
					<span>العودة</span>
				</button>
				<div className='shell-title-wrap'>
					<span className='shell-icon'>{exp.icon}</span>
					<div>
						<h1 className='shell-title'>{exp.title}</h1>
						<p className='shell-sub'>{exp.subtitle}</p>
					</div>
				</div>
				<div
					className='shell-badge'
					style={{ color: exp.color, borderColor: exp.color }}>
					تجربة تفاعلية
				</div>
			</header>
			<main className='shell-main'>
				{ExpComponent ? (
					<ExpComponent color={exp.color} />
				) : (
					<p>قريباً...</p>
				)}
			</main>
		</div>
	);
}
