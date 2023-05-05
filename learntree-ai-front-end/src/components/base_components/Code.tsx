import { useEffect } from "react";
import escape from "../../utilities/escape";

interface CodeProps {
    codeKey: number,
    code: string | undefined
}

export default function Code(props: CodeProps) {
	const { codeKey, code } = props;
	
	useEffect(() => {
		(window as any).chl.highlightAll();
	}, []);

	return (
		<pre key={codeKey}>
			<code className="whitespace-pre-wrap rounded-md my-6" key={codeKey}>
				{escape(code?.trim() as string)}
			</code>
		</pre>
	);
}