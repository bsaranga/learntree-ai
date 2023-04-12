import App from "./App";
import Header from "./components/Header";
import DynamicInput from "./components/utils/DynamicInput";

export default function Layout() {
	
	return (
		<>
			<Header/>
			<div className="mt-10 mb-10 flex justify-center">
				<DynamicInput tabIndex={0} autoFocus={true} placeholder="topic"/>
				<div className="mt-1 mx-2">in the context of</div>
				<DynamicInput tabIndex={1} autoFocus={false} placeholder="domain"/>
			</div>
			<App/>
		</>
	);
}