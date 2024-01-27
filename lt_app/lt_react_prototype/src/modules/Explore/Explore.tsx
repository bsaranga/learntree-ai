import { useEffect, useRef, useState } from "react";
import useStore from "../../stores/store";
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from "react-resizable-panels";
import GraphSubject from "../../events/GraphSubject";
import Graph from "./sub/Graph";
import Buttton from "../../components/UtilComponents/Button";
import { RocketLaunchIcon } from "@heroicons/react/24/outline";
import Spinner from "../../components/UtilComponents/Spinner";
import validateInput, { showSafetyToast } from "./Utils/Validator";
import { Input } from "../../components/UtilComponents/Input";
import { useLocation } from "react-router-dom";

export default function Explore() {
	const ref = useRef<ImperativePanelHandle>(null);
	const topic = useStore(({ topic }) => topic);
	const field = useStore(({ field }) => field);
	const graphBusy = useStore(({ graphBusy }) => graphBusy);

	const { state } = useLocation();

	const setTopic = useStore(({ setTopic }) => setTopic);
	const setField = useStore(({ setField }) => setField);

	const [explored, setExplored] = useState<boolean>(false);
	const [isValidating, setIsValidating] = useState(false);

	function collapseHandler() {
		const panel = ref.current;
		if (panel?.isCollapsed()) panel.expand();
		else {
			console.log("got here");
			panel?.collapse();
		}
	}

	useEffect(() => {
		console.log('collapsing')
		ref.current?.collapse();
	}, [])

	async function handleExplore() {
		setIsValidating(() => {
			showSafetyToast();
			return true;
		});

		await validateInput(topic, field, async () => {
			setIsValidating(false);
			setExplored(true);
			await GraphSubject.notify();
		});
		setIsValidating(false);
	}

	return (
		<div id="viewRoot" className="px-2 flex flex-col h-screen">
			<div className="flex gap-2 items-center">
				<Input defaultText={state.topic} size="large" disabled={explored} placeholder="Topic" onChange={txt => setTopic(txt)} />
				<div className="text-lg pt-1 px-1">in the context of</div>
				<Input defaultText={state.field} size="large" disabled={explored} placeholder="Field" onChange={txt => setField(txt)} />
				<div className="px-1"></div>
				<Buttton
					busy={isValidating}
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
					{ graphBusy && <div id="graphBlocker" className="absolute inset-0 z-50"></div> }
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
						(graphBusy) &&
						<div className="absolute bottom-2 right-2 z-10 flex gap-2 items-center">
							<Spinner size="small" />
							<div>Thinking</div>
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
					<div>Description area</div>
				</Panel>
			</PanelGroup>
		</div>
	);
}
