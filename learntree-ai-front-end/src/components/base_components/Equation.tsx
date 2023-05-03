import Latex from "react-latex-next";

interface EquationProps {
    eqnKey: number,
    latex: string | undefined
}

export default function Equation(props: EquationProps) {
	const { eqnKey, latex } = props;
	return (
		<div key={eqnKey} className="cursor-pointer select-none m-auto bg-white w-min px-6 py-2 rounded-md shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200">
			<Latex key={eqnKey}>{latex}</Latex>
		</div>
	);
}