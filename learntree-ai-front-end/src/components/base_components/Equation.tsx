import Latex from "react-latex-next";

interface EquationProps {
    key: number,
    latex: string | undefined
}

export default function Equation(props: EquationProps) {
	const { key, latex } = props;
	return (
		<div key={key} className="m-auto bg-white w-min px-6 py-2 rounded-md shadow-lg">
			<Latex key={key}>{latex}</Latex>
		</div>
	);
}