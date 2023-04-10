import * as signalR from "@microsoft/signalr";

const connection = new signalR.HubConnectionBuilder()
	.withAutomaticReconnect()
	.withUrl("http://localhost:5023/hub")
	.build();

connection.start().then(x => console.log(x)).catch(err => console.error(err));
		
export default function App() {
	
	connection.on("captureWS", (arg) => {
		console.log(arg);
	});

	function testInvoke() {
		connection.send("testInvoke", "bsaranga@gmail.com")
			.then(x => console.log(x));
	}

	return (
		<>
			<h1 className="text-3xl font-bold underline">
				Hello world!
			</h1>
			<button onClick={testInvoke}>Test Invoke</button>
		</>
	);
}