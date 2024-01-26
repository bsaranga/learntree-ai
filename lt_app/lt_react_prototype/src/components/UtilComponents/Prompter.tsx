import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Buttton from "../UtilComponents/Button";

export default function Prompter() {
	return (
		<>
			<div className="w-[900px] rounded-md relative overflow-clip">
				<div className="absolute right-4 h-16 flex flex-col justify-center">
					<Buttton type="text" icon={<PaperAirplaneIcon />}>
						Explore
					</Buttton>
				</div>
				<input
					className="border-2 py-2 px-4 rounded-md h-16 w-full focus:outline-none focus:border-slate-400 text-lg"
					placeholder="What do you want to learn?"
					type="text"
				/>
			</div>
		</>
	);
}
