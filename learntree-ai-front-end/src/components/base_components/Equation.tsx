import Latex from "react-latex-next";

interface EquationProps {
    eqnKey: number,
    latex: string | undefined
}

export default function Equation(props: EquationProps) {
	const { eqnKey, latex } = props;
	return (
		<div key={eqnKey} className="m-auto bg-white w-min px-6 py-2 rounded-md shadow-lg">
			<Latex key={eqnKey}>{latex}</Latex>
		</div>
	);
}