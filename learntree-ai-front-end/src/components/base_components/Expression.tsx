import Latex from "react-latex-next";

interface ExpressionProps {
    eqnKey: number,
    latex: string | undefined
}

export default function Expression(props: ExpressionProps) {
	const { eqnKey, latex } = props;
	return (
		<span key={eqnKey} className="mx-2">
			<Latex key={eqnKey}>{latex}</Latex>
		</span>
	);
}