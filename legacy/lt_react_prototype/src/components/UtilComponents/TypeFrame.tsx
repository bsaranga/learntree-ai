export default function Typeframe({ className, text }: { className?: string; text?: string }) {

	function copyToClipboard() {
		if (className != null) {
			navigator.clipboard.writeText(className)
				.then(() => {
					console.log(`${className} copied to clipboard`)
				})
				.catch(err => {
					console.error('Unable to copy text to clipboard', err);
				});
		}
    }

	return (
		<div className="flex gap-4 mb-2">
			<button onClick={copyToClipboard} className="text-sm p-1 rounded-sm self-center bg-slate-800 text-white">Class: {className ? className : 'None'}</button>
			<div className={className}>
				{text ?? 'The quick brown fox jumps over the lazy dog.'}
			</div>
		</div>
	);
}
