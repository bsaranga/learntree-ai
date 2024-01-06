export default function Typeframe({ className, text }: { className: string; text?: string }) {
	return (
		<div className="flex gap-4 mb-2">
			<div className="border-b-2 border-l-2 font-semibold px-2 rounded-md flex flex-col justify-center">Class: {className}</div>
			<div className={className}>
				{text ?? 'The quick brown fox jumps over the lazy dog.'}
			</div>
		</div>
	);
}
