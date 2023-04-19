import { IoSearch } from "react-icons/io5";
import IQueryBarProps from "../models/ui/IQueryBarProps";
import DynamicInput from "./base_components/DynamicInput";
import { CgClose } from "react-icons/cg";


export default function QueryBar(props: IQueryBarProps) {
	const setConcept = props.conceptHandler;
	const setDomain = props.domainHandler;
	const updatePayload = props.payloadUpdateHandler;
	const clear = props.clearHandler;

	const { conceptVal } = props;
	const { domainVal } = props;

	return (
		<div id="queryBar" className="flex flex-col gap-2 mb-4 h-8">
			<div className="flex gap-1 justify-center">
				<DynamicInput value={conceptVal} onChange={setConcept} tabIndex={1} autoFocus={true} placeholder="topic"/>
				<div className="mt-1 mx-2">in the context of</div>
				<DynamicInput value={domainVal} onChange={setDomain} tabIndex={2} autoFocus={false} placeholder="domain"/>
				<button onClick={updatePayload} className="ml-6 flex items-center gap-2 text-white bg-red-500 hover:bg-red-400 active:bg-red-600 px-2 py-1 rounded-md"><IoSearch strokeWidth={.5} style={{color:"white"}}/> Explore</button>
				<button onClick={clear} className="ml-1 flex items-center gap-2 text-white bg-slate-500 hover:bg-slate-400 active:bg-slate-600 px-2 py-1 rounded-md"><CgClose strokeWidth={.5} style={{color:"white"}}/> Clear</button>
			</div>
		</div>
	);
}