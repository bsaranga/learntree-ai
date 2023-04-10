import * as signalR from "@microsoft/signalr";
import { useEffect, useState } from "react";

const connection = new signalR.HubConnectionBuilder()
	.withAutomaticReconnect()
	.withUrl("http://localhost:5023/hub")
	.build();
		
export default function App() {

	const [connectionId, setConnectionId] = useState<string|null>(null);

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

	function testInvoke() {
		connection.send("testInvoke", `bsaranga@gmail.com with connectionId: ${connectionId}`)
			.then(() => console.log("Sent to server"));
	}

	function test_GetRelatedTopics() {
		connection.send("getRelatedTopics", connectionId, ["momentum"], "physics")
			.then(() => console.log("Sent to server"));
	}

	return (
		<>
			<h1 className="text-3xl font-bold underline">
				Hello world!
			</h1>
			<button onClick={testInvoke}>Test Invoke</button>
			<br />
			<button onClick={test_GetRelatedTopics}>Test Get Related Topics</button>
		</>
	);
}