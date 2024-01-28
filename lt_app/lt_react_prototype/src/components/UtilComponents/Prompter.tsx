import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { createCustomEvent, publishEvent } from "../../events/PubSub";
import Buttton from "../UtilComponents/Button";
import { useState } from "react";

export default function Prompter() {
	const [prompt, setPrompt] = useState("");

	function handleExplore() {
		if (prompt != '') {
			const exploreEvent = createCustomEvent('explore', { prompt: prompt });
			publishEvent(exploreEvent);
			setPrompt('');
		}
	}

	return (
		<>
			<div className="w-[800px] rounded-md relative overflow-clip">
				<div className="absolute right-4 h-16 flex flex-col justify-center">
					<Buttton type="text" icon={<PaperAirplaneIcon />} disabled={prompt === ''} onClick={handleExplore}>
						Explore
					</Buttton>
				</div>
				<input
					value={prompt}
					onChange={(e) => setPrompt(e.target.value)}
					className="border-2 py-2 pl-4 pr-36 rounded-md h-16 w-full focus:outline-none focus:border-slate-400 text-lg"
					placeholder="What do you want to learn?"
					type="text"
					onKeyUp={(e) => {
						if (e.key === 'Enter' && prompt != '') 
							handleExplore()
					}}
				/>
			</div>
		</>
	);
}
