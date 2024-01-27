export default function ConceptMapLink({topic, field, onClick}: {topic: string, field: string, onClick: () => void}) {
	return (
		<div onClick={onClick} className="select-none cursor-pointer w-fit bg-zinc-100 hover:bg-amber-100 hover:border-amber-300 transition-colors flex gap-[5px] px-4 py-2 rounded-md border-2 border-stone-300">
			<strong>{topic}</strong>
			<p>in the context of</p>
			<strong>{field}</strong>
		</div>
	);
}
