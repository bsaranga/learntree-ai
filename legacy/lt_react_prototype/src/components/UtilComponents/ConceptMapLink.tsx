import { CheckCircleIcon } from "@heroicons/react/24/outline";

export default function ConceptMapLink({topic, field, explored }: {topic: string, field: string, explored: boolean}) {
	return (
		<div className="relative select-none cursor-pointer w-fit bg-zinc-100 hover:bg-amber-100 hover:border-amber-300 transition-colors gap-[5px] px-4 py-3 rounded-md border-2 border-stone-300 flex items-center">
			{ explored && <CheckCircleIcon className="absolute -top-1 -right-1 bg-white rounded-full" height={16} color="rgba(31,179,106)" strokeWidth={3}/> }
			<div className="flex flex-col">
				<div className="text-sm text-slate-400">#{field}</div>
				<strong>{topic}</strong>
			</div>
		</div>
	);
}
