import { useEffect, useRef, useState } from "react";
import useStore from "../../stores/store";
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from "react-resizable-panels";
import Graph from "./sub_components/Graph";
import Spinner from "../../components/UtilComponents/Spinner";
import { useParams } from "react-router-dom";
import GraphSaver from "./sub_components/GraphSaver";
import DescriptionPanel from "./sub_components/DescriptionPanel";
import { GetConceptMapMetaData } from "../../services/ConceptMapService";
import { subscribe } from "../../events/PubSub";
import useShellStore from "../../stores/shellStore";

export default function Explore() {
	document.title = 'LearnTree | Explore';

	const { cmapId } = useParams();

	const ref = useRef<ImperativePanelHandle>(null);
	const topic = useStore(({ topic }) => topic);
	const field = useStore(({ field }) => field);
	const graphBusy = useStore(({ graphBusy }) => graphBusy);
	const [dataAvailable, setDataAvailable] = useState(true);
	const setWorkingAreaSize = useShellStore(state => state.setWorkingAreaSize);
	const workingAreaHeight = useShellStore(state => state.workingAreaHeight);

	function collapseHandler() {
		const panel = ref.current;
		if (panel?.isCollapsed()) panel.expand();
		else {
			console.log("got here");
			panel?.collapse();
		}
	}

	useEffect(() => {
		if (cmapId != null || cmapId != '') {
			GetConceptMapMetaData(cmapId!).then((data) => {
				if (data != null) {
					if (topic === '') 
						useStore.getState().setTopic(data.topic);

					if (field === '') 
						useStore.getState().setField(data.field);
				} else {
					setDataAvailable(false);
				}
			})
		}
	}, [cmapId, field, topic])

	useEffect(() => { 
		ref.current?.collapse();

		// Panel/Device Resize Handlers
		function resizeHandler(payload: CustomEvent) {
			const { detail } = payload;
			setWorkingAreaSize(detail.width, detail.height);
		}

		// Custom event subscriptions
		const graphContainerResizeSub = subscribe("graphContainerResize", resizeHandler);
		const graphContainerDeviceResizeSub = subscribe("graphContainerDeviceResize", resizeHandler);

		return () => {
			graphContainerResizeSub.unsubscribe();
			graphContainerDeviceResizeSub.unsubscribe();
		}
	}, [setWorkingAreaSize])

	return (
		<div id="viewRoot" className="px-2 flex flex-col h-screen">
			<PanelGroup direction="horizontal" className="flex-1">
				<Panel
					id="graphContainer"
					className="__graphContainer relative bg-slate-500"
				>
					{ graphBusy && <div id="graphBlocker" className="absolute inset-0 z-50"></div> }
					{ 
						(topic !== '' && field !== '') &&
						<div className="absolute top-0 z-10">
							<div className="flex flex-col ml-2 select-none">
								<div className="big-title">{topic}</div>
								<div className="small-subtitle -mt-3">
									in the context of{" "}
									<span className="text-folly-base font-semibold">
										{field}
									</span>
								</div>
							</div>
						</div>
					}
					{
						(graphBusy) &&
						<div className="absolute bottom-2 right-2 z-10 flex gap-2 items-center">
							<Spinner size="small" />
							<div>Thinking</div>
						</div>
					}
					{ (cmapId != null && dataAvailable) && <Graph conceptMapId={cmapId} /> }
					{ (!dataAvailable) && <div className="flex justify-center items-center h-full text-white select-none">Concept map not found. Maybe it doesn't exist or you don't have access.</div> }
					<div className="absolute top-5 right-5">
						<GraphSaver autoSaveThreshold={10}/>
					</div>
				</Panel>
				{
					dataAvailable &&
					<>
						<PanelResizeHandle
						onDoubleClick={collapseHandler}
						className="flex flex-col justify-center w-[5px] bg-slate-200 hover:bg-slate-500"
						/>
						<Panel
							ref={ref}
							collapsible={true}
							minSize={20}
							defaultSize={30}
							style={{height: workingAreaHeight + 'px'}}
							className='flex flex-col'
						>
							<DescriptionPanel panelRef={ref} />
						</Panel>
					</>	
				}
				
			</PanelGroup>
		</div>
	);
}
