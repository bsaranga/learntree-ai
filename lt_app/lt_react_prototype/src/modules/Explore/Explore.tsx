import { useRef } from "react";
import useStore from "../../store";
import { ImperativePanelHandle, Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import GraphSubject from "../../GraphSubject";
import Graph from "./sub/Graph";
import Buttton from "../../components/UtilComponents/Button";
import { RocketLaunchIcon } from "@heroicons/react/24/outline";

export default function Explore() {
	const ref = useRef<ImperativePanelHandle>(null);
	const topic = useStore(({ topic }) => topic);
	const field = useStore(({ field }) => field);
	const setTopic = useStore(({ setTopic }) => setTopic);
	const setField = useStore(({ setField }) => setField);

	function collapseHandler() {
		const panel = ref.current;
		if (panel?.isCollapsed()) panel.expand();
		else {
			console.log("got here");
			panel?.collapse();
		}
	}

	return (
		<div id="viewRoot" className="border-2 p-2 flex flex-col h-screen">
			<div className="flex gap-2">
				<input
					value={topic}
					onChange={(e) => setTopic(e.target.value)}
					className="border-2 h-7 rounded-md"
					placeholder="topic"
				/>
				<input
					value={field}
					onChange={(e) => setField(e.target.value)}
					className="border-2 h-7 rounded-md"
					placeholder="field"
				/>
				<Buttton
					icon={<RocketLaunchIcon/>}
					onClick={() => GraphSubject.notify()}
				>
					Explore
				</Buttton>
			</div>
			<PanelGroup direction="horizontal" className="flex-1">
				<Panel
					id="graphContainer"
					className="__graphContainer bg-slate-500"
				>
					<Graph />
				</Panel>
				<PanelResizeHandle
					onDoubleClick={collapseHandler}
					className="flex flex-col justify-center w-[5px] bg-slate-200 hover:bg-slate-500"
				/>
				<Panel
					ref={ref}
					collapsible={true}
					minSize={20}
					defaultSize={30}
				>
					<div className="bg-slate-500"></div>
				</Panel>
			</PanelGroup>
		</div>
	);
}
