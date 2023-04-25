import { IHubConnection } from "../contexts/SignalRHubContext";
import createHubConnection from "./signalRService";

export default class ConnectionPool {
	#connectionPool: IHubConnection[];
	
	constructor() {
		this.#connectionPool = [];
	}

	get connections() {
		return this.#connectionPool;
	}

	addConnection(connectionName: string) {
		if (!this.#connectionPool.map(c => c.name).includes(connectionName))
			this.#connectionPool.push({
				name: connectionName,
				connection: createHubConnection()
			});
        
		return this;
	}

	initializeAll() {
		this.#connectionPool.forEach(conn => {
			conn.connection.start().then(() => {
				console.log(`Started ${conn.name}`);
			}).catch(err => {
				console.error(err);
			});
		});

		return this.connections;
	}
}