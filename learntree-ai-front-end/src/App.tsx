import * as signalR from "@microsoft/signalr";
import { useEffect, useState } from "react";
import IChatRequestModel from "./Models/RequestModels/IChatRequestModel";

const baseUrl = "http://localhost:5023";
const connection = new signalR.HubConnectionBuilder()
	.withAutomaticReconnect()
	.withUrl(`${baseUrl}/hub`)
	.build();
		
export default function App() {

	const [connectionId, setConnectionId] = useState<string|null>(null);

	const data: IChatRequestModel = {
		ConnectionId: "",
		Concepts: ["foo", "bar"],
		Domain: "Computer Science"
	};

	useEffect(() => {

		connection.start()
			.then(() => {
				console.log(connection.connectionId);
				setConnectionId(connection.connectionId);
			})
			.catch(err => console.error(err));

		connection.on("captureWS", (arg) => {
			console.log(arg);
		});
		
		return () => {
			connection.stop();
		};
	}, []);

	useEffect(() => {
		if (connectionId != null) {
			data.ConnectionId = connectionId;
			fetch(`${baseUrl}/api/query/chat`, {
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify(data),
				method: "POST",
			}).then(x => {
				x.json().then(res => console.log(res));
			});
		}
	}, [connectionId]);

	function testInvoke() {
		connection.send("testInvoke", `bsaranga@gmail.com with connectionId: ${connectionId}`)
			.then(() => console.log("Sent to server"));
	}

	function typedInvoke() {
		connection.send("typedInvoke", data)
			.then(() => console.log("Sent to server"));
	}

	function test_GetRelatedTopics() {
		connection.send("getRelatedTopics", data)
			.then(() => console.log("Sent to server"));
	}

	return (
		<>
			<h1 className="text-3xl font-bold underline">
				Hello world!
			</h1>
			<button onClick={typedInvoke}>Test Invoke</button>
			<br />
			<button onClick={test_GetRelatedTopics}>Test Get Related Topics</button>
		</>
	);
}