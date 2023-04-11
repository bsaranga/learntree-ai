import { KeyboardEvent, useEffect, useState } from "react";
import IChatRequestModel from "./models/requestModels/IChatRequestModel";
import Connection from "./services/signalRService";
import ForceGraph2D from "react-force-graph-2d";
		
export default function App() {
	const [payload, setPayload] = useState<IChatRequestModel>({
		ConnectionId: "",
		Concepts: [],
		Domain: ""
	});

	const [subTopics, setSubTopics] = useState<string[]>([]);

	useEffect(() => {
		Connection.start()
			.then(() => {
				if (Connection.connectionId != null) {
					setPayload(pl => ({...pl, ConnectionId: Connection.connectionId as string}));
					attachMainListener();
				}
			})
			.catch(err => console.error(err));
		
		return () => {
			Connection.stop();
		};
	}, []);

	function attachMainListener() {
		Connection.on("captureWS", (arg) => {
			console.log(arg);
			setSubTopics(arr => [...arr, arg.word]);
		});
	}

	function invoke_getRelatedTopics() {
		Connection.send("getRelatedTopics", payload)
			.then(() => console.log("Sent to server"));
	}

	function setConcept(event: KeyboardEvent) {
		setPayload(pl => ({...pl, Concepts: [(event.target as HTMLInputElement).value]}));
	}

	function setDomain(event: KeyboardEvent) {
		setPayload(pl => ({...pl, Domain: (event.target as HTMLInputElement).value}));
	}

	function clear() {
		setSubTopics([]);
	}

	return (
		<>
			<div className="flex flex-col max-w-min gap-2">
				<div className="flex gap-1">
					<input onKeyUp={setConcept} className="border-2 border-slate-500 rounded-sm focus:outline-none" type="text" name="concept" id="concept" placeholder="Type your concept here" />
					<input onKeyUp={setDomain} className="border-2 border-slate-500 rounded-sm focus:outline-none" type="text" name="concept" id="concept" placeholder="Type domain here" />
				</div>
				<div className="flex gap-1">
					<button className="bg-slate-300 px-2 py-1 rounded-sm" onClick={invoke_getRelatedTopics}>Get Related Topics</button>
					<button className="bg-slate-300 px-2 py-1 rounded-sm" onClick={clear}>Clear</button>
				</div>
			</div>
			<div>
				{
					subTopics.map((st, i) => <div key={i}>{st}</div>)
				}
			</div>
			<ForceGraph2D graphData={{
				nodes: [{id: 0}, {id: 1}, {id: 2}],
				links: [{source: 0, target: 1}, {source: 0, target: 2}]
			}} />
		</>
	);
}