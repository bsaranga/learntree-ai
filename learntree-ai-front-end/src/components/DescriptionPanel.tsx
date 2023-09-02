import GraphNode from "../models/graphModels/graphNode";
import "katex/dist/katex.min.css";
import { useContext, useEffect, useLayoutEffect, useRef } from "react";
import { HubConnection, HubConnectionState } from "@microsoft/signalr";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addDescription, addKatex } from "../store/slices/descriptionSlice";
import { removeCorrelation, setCorrelatedProcess } from "../store/slices/processCorrelationSlice";
import HubPoolContext from "../contexts/SignalRHubContext";
import splitAtDelimiters from "../utilities/splitAtDelimiters";
import Equation from "./base_components/Equation";
import Expression from "./base_components/Expression";
import Code from "./base_components/Code";
import Mono from "./base_components/Mono";

interface IDescriptionPanelProps {
	connection: HubConnection,
	connectionState: HubConnectionState,
    activeNode: GraphNode,
}

export default function DescriptionPanel(props: IDescriptionPanelProps) {

	const dispatch = useAppDispatch();
	const description = useAppSelector(s => s.description.description);
	const katexData = useAppSelector(s => s.description.katex);
	const descriptionType = useAppSelector(s => s.description.descriptionType);
	const correlatedProcesses = useAppSelector(s => s.processCorrelation.correlations);

	const Connection = props.connection;
	const { connectionState } = props;
	const { activeNode } = props;
	
	const SecondaryConnection = useContext(HubPoolContext)?.connectionPool.find(c => c.name == "secondaryHubConnection")?.connection as HubConnection;

	useEffect(() => {
		if (connectionState == HubConnectionState.Connected) {
			console.log("Initializing Secondary Connection");
			if (SecondaryConnection.state == HubConnectionState.Disconnected) {
				SecondaryConnection.start()
					.then(() => {
						console.log("Secondary Connection Started");
					})
					.catch(() => {
						console.error("Secondary Connection Error");
					});
			}
		}
	}, [connectionState, SecondaryConnection.state]);

	const descriptionRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const katexBuffer = splitAtDelimiters(description, [
			{ left: "$$", right: "$$", display: true },
			{ left: "\\(", right: "\\)", display: false },
			{ left: "$", right: "$", display: false },
			{ left: "\\[", right: "\\]", display: true },
			{ left: "```", right: "```", display: true },
			{ left: "`", right: "`", display: true },
		]);
		
		dispatch(addKatex(katexBuffer));
	}, [description]);

	useLayoutEffect(() => {
		(descriptionRef.current as HTMLDivElement).scrollTop = Math.round((descriptionRef.current as HTMLDivElement).scrollHeight);

	}, [(descriptionRef.current as HTMLDivElement)?.scrollHeight]);

	useEffect(() => {
		attachDescriptionListener();
		attachCorrelationListener();

		return () => {
			detachDescriptionListener();
			detachCorrelationListener();
		};
	}, [connectionState]);

	function attachDescriptionListener() {
		Connection.on("captureDescription", (arg) => {
			if (arg != null) {
				dispatch(addDescription(arg));
			}
		});
	}

	function attachCorrelationListener() {
		Connection.on("processCorrelation", (correlationId: string) => {
			if (correlationId.startsWith("REMOVE")) {
				const id = correlationId.split(":")[1];
				dispatch(removeCorrelation(id));
			} else {
				dispatch(setCorrelatedProcess({
					correlationId: correlationId,
					processName: "DescriptionListener"
				}));
			}
		});
	}

	function stopCorrelatedProcess() {
		const correlationId = correlatedProcesses.filter(p => p.processName == "DescriptionListener")[0].correlationId;
		SecondaryConnection.send("stopCorrelatedProcess", correlationId)
			.then(() => dispatch(removeCorrelation(correlationId)))
			.catch(err => console.error(err == undefined ? "Connection Error" : err));
	}

	function detachDescriptionListener() {
		Connection.off("captureDescription");
	}

	function detachCorrelationListener() {
		Connection.off("processCorrelation");
	}

	return (
		<div ref={descriptionRef} className="bg-slate-200 px-12 py-6 h-full overflow-x-hidden overflow-y-scroll scroll-smooth w-full">
			<div className="flex items-start gap-1 mb-5">
				<div className="text-2xl">{activeNode?.name}</div>
				<div className="italic text-xs text-blue-800">({descriptionType})</div>
				<button onClick={stopCorrelatedProcess} className="text-sm bg-red-500 text-white rounded-sm px-1">Cancel</button>
			</div>
			<div>
				{katexData.map((db, i) => {
					if (db.type == "text")
						return <span className="whitespace-pre-wrap" key={i}>{db.data.trim()}</span>;
					if (db.type == "math") {
						if (db.display && db.rawData?.includes("=")) {
							return <Equation key={i} eqnKey={i} latex={db.rawData}/>;
						}
						return <Expression key={i} eqnKey={i} latex={db.rawData}/>;
					}
					if (db.type == "code") {
						return <Code key={i} codeKey={i} code={db.data} />;
					}
					if (db.type == "mono") {
						return <Mono key={i} codeKey={i} code={db.data} />;
					}
				})}
			</div>
		</div>
	);
}