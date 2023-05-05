import { IoSearch } from "react-icons/io5";
import DynamicInput from "./base_components/DynamicInput";
import { CgClose } from "react-icons/cg";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addConcept, addDomain, clearParams } from "../store/slices/mainParamSlice";
import { ChangeEvent } from "react";
import { setCodeState, setEquationState, setQueryState } from "../store/slices/chatContextSlice";
import classifyAsync from "../utilities/classifyAsync";
import { addDescriptionType, removeDescription, removeKatex } from "../store/slices/descriptionSlice";


export default function QueryBar() {
	
	const dispatch = useAppDispatch();
	const mainParams = useAppSelector(s => s.mainParams);

	async function updatePayload() {
		dispatch(setQueryState({
			Concept: mainParams.concept,
			Domain: mainParams.domain
		}));

		/* const classification = await classifyAsync(mainParams.concept, mainParams.domain);
		dispatch(setEquationState(classification.showEquations));
		dispatch(setCodeState(classification.showCode)); */
	}

	function clear() {
		dispatch(clearParams());
		dispatch(addDescriptionType(null));
		dispatch(removeDescription());
		dispatch(removeKatex());
	}

	function setConcept(event: ChangeEvent<HTMLInputElement>) {
		dispatch(addConcept((event.target as HTMLInputElement).value));
	}

	function setDomain(event: ChangeEvent<HTMLInputElement>) {
		dispatch(addDomain((event.target as HTMLInputElement).value));
	}

	return (
		<div id="queryBar" className="flex flex-col justify-center h-16">
			<div className="flex gap-1 justify-center">
				<DynamicInput value={mainParams.concept} onChange={setConcept} tabIndex={1} autoFocus={true} placeholder="topic"/>
				<div className="mt-1 mx-2">in the context of</div>
				<DynamicInput value={mainParams.domain} onChange={setDomain} tabIndex={2} autoFocus={false} placeholder="domain"/>
				<button onClick={updatePayload} className="ml-6 flex items-center gap-2 text-white bg-red-500 hover:bg-red-400 active:bg-red-600 px-2 py-1 rounded-md"><IoSearch strokeWidth={.5} style={{color:"white"}}/> Explore</button>
				<button onClick={clear} className="ml-1 flex items-center gap-2 text-white bg-slate-500 hover:bg-slate-400 active:bg-slate-600 px-2 py-1 rounded-md"><CgClose strokeWidth={.5} style={{color:"white"}}/> Clear</button>
			</div>
		</div>
	);
}