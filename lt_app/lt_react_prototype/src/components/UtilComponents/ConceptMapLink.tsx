export default function ConceptMapLink({topic, field}: {topic: string, field: string}) {
	return (
		<div className="select-none cursor-pointer w-fit bg-zinc-100 hover:bg-amber-100 hover:border-amber-300 transition-colors flex flex-col gap-[5px] px-4 py-2 rounded-md border-2 border-stone-300">
			<div className="text-sm text-slate-400">#{field}</div>
			<strong>{topic}</strong>
		</div>
	);
}
