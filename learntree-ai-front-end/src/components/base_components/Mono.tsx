interface CodeProps {
    codeKey: number,
    code: string | undefined
}

export default function Mono(props: CodeProps) {
	const { codeKey, code } = props;

	return (
		<span className="font-mono font-bold whitespace-pre-wrap mx-2" key={codeKey}>
			{code?.trim()}
		</span>
	);
}