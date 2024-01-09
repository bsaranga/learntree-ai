import { useRef, useState } from "react";
import useStore from "../../store";
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from "react-resizable-panels";
import GraphSubject from "../../GraphSubject";
import Graph from "./sub/Graph";
import Buttton from "../../components/UtilComponents/Button";
import { RocketLaunchIcon } from "@heroicons/react/24/outline";
import Spinner from "../../components/UtilComponents/Spinner";
import validateInput from "./Utils/Validator";
import toast from "react-hot-toast";
import Toast from "../../components/UtilComponents/Toast";

export default function Explore() {
	const ref = useRef<ImperativePanelHandle>(null);
	const topic = useStore(({ topic }) => topic);
	const field = useStore(({ field }) => field);
	const showSpinner = useStore(({ showSpinner }) => showSpinner);

	const setTopic = useStore(({ setTopic }) => setTopic);
	const setField = useStore(({ setField }) => setField);

	const [explored, setExplored] = useState<boolean>(false);
	const [busy, setBusy] = useState(false);

	function collapseHandler() {
		const panel = ref.current;
		if (panel?.isCollapsed()) panel.expand();
		else {
			console.log("got here");
			panel?.collapse();
		}
	}

	async function handleExplore() {
		setBusy(() => {
			const to = setTimeout(() => {
				toast.custom(t => {
					return <Toast visible={t.visible} 
								onClose={() => toast.dismiss(t.id)} 
								type="info">
									<p>We take intricate measures to keep this platform safe for everyone. Please hold.</p>
							</Toast>
				}, { duration: 3000, position: "top-right" });
				clearTimeout(to);
			}, 1200);
			return true;
		});

		await validateInput(topic, field, async () => {
			setBusy(false);
			setExplored(true);
			await GraphSubject.notify();
		});
		setBusy(false);
	}

	return (
		<div id="viewRoot" className="border-2 p-2 flex flex-col h-screen">
			<div className="flex gap-2">
				<input
					value={topic}
					disabled={explored}
					onChange={(e) => setTopic(e.target.value)}
					className="border-2 h-7 rounded-md"
					placeholder="topic"
				/>
				<input
					value={field}
					disabled={explored}
					onChange={(e) => setField(e.target.value)}
					className="border-2 h-7 rounded-md"
					placeholder="field"
				/>
				<Buttton
					busy={busy}
					busyText="Validating..."
					disabled={explored}
					icon={<RocketLaunchIcon />}
					onClick={handleExplore}
				>
					Explore
				</Buttton>
			</div>
			<PanelGroup direction="horizontal" className="flex-1">
				<Panel
					id="graphContainer"
					className="__graphContainer relative bg-slate-500"
				>
					{ showSpinner && <div id="graphBlocker" className="absolute inset-0 z-50"></div> }
					{explored && (
						<div className="absolute top-0 z-10">
							<div className="flex flex-col ml-2">
								<div className="big-title">{topic}</div>
								<div className="small-subtitle -mt-3">
									in the context of{" "}
									<span className="text-folly-base font-semibold">
										{field}
									</span>
								</div>
							</div>
						</div>
					)}
					{
						showSpinner &&
						<div className="absolute bottom-2 right-2 z-10">
							<Spinner size="small" />
						</div>
					}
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
