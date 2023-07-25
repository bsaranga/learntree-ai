import { IHubConnection } from "../contexts/SignalRHubContext";
import { registerConnection } from "../store/slices/connectionPoolSlice";
import { dispatcher } from "../store/store";
import createHubConnection from "./signalRService";

const dispatch = dispatcher;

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
			dispatch(registerConnection(conn.name));
		});
		return this.connections;
	}
}