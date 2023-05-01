import GraphNode from "../models/graphModels/graphNode";
import "katex/dist/katex.min.css";
import { useContext, useEffect, useRef, useState } from "react";
import Latex from "react-latex-next";
import configuration from "../assets/config.json";
import { HubConnection, HubConnectionState } from "@microsoft/signalr";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addDescription, addKatex } from "../store/slices/descriptionSlice";
import { removeCorrelation, setCorrelatedProcess } from "../store/slices/processCorrelationSlice";
import HubPoolContext from "../contexts/SignalRHubContext";
import splitAtDelimiters, { KatexData } from "../utilities/splitAtDelimiters";

interface IDescriptionPanelProps {
	connection: HubConnection,
	connectionState: HubConnectionState,
    activeNode: GraphNode,
	height: number
}

export default function DescriptionPanel(props: IDescriptionPanelProps) {

	const dispatch = useAppDispatch();
	const description = useAppSelector(s => s.description.description);
	const katexData = useAppSelector(s => s.description.katex);
	const descriptionType = useAppSelector(s => s.description.descriptionType);
	const correlatedProcesses = useAppSelector(s => s.processCorrelation.correlations);

	const Connection = props.connection;
	const SecondaryConnection = useContext(HubPoolContext)?.connectionPool.find(c => c.name == "secondaryHubConnection")?.connection as HubConnection;

	useEffect(() => {
		console.log("Initializing Secondary Connection");
		if (SecondaryConnection.state == HubConnectionState.Disconnected) {
			SecondaryConnection.start()
				.then(() => {
					console.log("Secondary Connection Started");
				})
				.catch(err => {
					console.error("Secondary Connection Error");
				});
		}
	}, [SecondaryConnection.state]);

	const { connectionState } = props;
	const { activeNode } = props;

	const descriptionRef = useRef<HTMLDivElement>(null);
	const latexRef = useRef(null);

	function __debug__showLatexRef() {
		console.log((latexRef.current as any).props.children);
	}

	useEffect(() => {
		(descriptionRef.current as HTMLDivElement).scrollTop = (descriptionRef.current as HTMLDivElement).scrollHeight;
		const katexBuffer = splitAtDelimiters(description, [
			{ left: "$$", right: "$$", display: true },
			{ left: "\\(", right: "\\)", display: false },
			{ left: "$", right: "$", display: false },
			{ left: "\\[", right: "\\]", display: true },
		]);
		dispatch(addKatex(katexBuffer));
	}, [description]);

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
		<div ref={descriptionRef} className="bg-slate-200 w-auto px-12 py-6 text-left overflow-y-scroll" style={{height: `${props.height}rem`}}>
			<div className="flex items-start gap-1 mb-5">
				<div className="text-2xl">{activeNode?.name}</div>
				<div className="italic text-xs text-blue-800">({descriptionType})</div>
				<button onClick={stopCorrelatedProcess} className="text-sm bg-red-500 text-white rounded-sm px-1">Cancel</button>
			</div>
			{katexData.map((db, i) => {
				if (db.type == "text")
					return <span className="hover:bg-red-200 hover:transition-colors hover:duration-500 py-1 rounded-md" style={{whiteSpace: "pre-wrap"}} key={i}>{db.data}</span>;
				if (db.type == "math")
					return <Latex key={i}>{db.rawData}</Latex>;
			})}
			{ configuration.debug_mode && <button onClick={__debug__showLatexRef} className="bg-slate-300 px-2 rounded-md">Log Latex Ref</button> }
		</div>
	);
}