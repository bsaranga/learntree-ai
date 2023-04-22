import ReactDOM from "react-dom/client";
import "./index.css";
import Layout from "./Layout";
import { Provider } from "react-redux";
import store from "./store/store";

ReactDOM
	.createRoot(document.getElementById("root") as HTMLElement)
	.render(
		<Provider store={store}>
			<Layout/>
		</Provider>
	);
