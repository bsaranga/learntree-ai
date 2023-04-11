import * as signalR from "@microsoft/signalr";
import { KeyboardEvent, useEffect, useState } from "react";
import IChatRequestModel from "./Models/RequestModels/IChatRequestModel";

const baseUrl = "http://localhost:5023";
const connection = new signalR.HubConnectionBuilder()
	.withAutomaticReconnect()
	.withUrl(`${baseUrl}/hub`)
	.build();
		
export default function App() {
	const [payload, setPayload] = useState<IChatRequestModel>({
		ConnectionId: "",
		Concepts: [],
		Domain: ""
	});

	const [subTopics, setSubTopics] = useState<string[]>([]);

	useEffect(() => {
		connection.start()
			.then(() => {
				if (connection.connectionId != null) {
					setPayload(pl => ({...pl, ConnectionId: connection.connectionId as string}));
					attachMainListener();
				}
			})
			.catch(err => console.error(err));
		
		return () => {
			connection.stop();
		};
	}, []);

	function attachMainListener() {
		connection.on("captureWS", (arg) => {
			setSubTopics(arr => [...arr, arg]);
		});
	}

	function typedInvoke() {
		connection.send("typedInvoke", payload)
			.then(() => console.log("Sent to server"));
	}

	function invoke_getRelatedTopics() {
		connection.send("getRelatedTopics", payload)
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
		</>
	);
}