import Latex from "react-latex-next";

interface EquationProps {
    eqnKey: number,
    latex: string | undefined
}

export default function Equation(props: EquationProps) {
	const { eqnKey, latex } = props;
	return (
		<div key={eqnKey} className="cursor-pointer select-none mx-auto bg-white w-min px-6 py-2 my-8 rounded-md shadow-lg h-auto">
			<Latex key={eqnKey}>{latex}</Latex>
		</div>
	);
}