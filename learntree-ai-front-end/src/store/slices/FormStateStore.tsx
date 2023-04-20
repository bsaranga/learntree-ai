import { create } from "zustand";
import { devtools, redux } from "zustand/middleware";
import { ActionPayload } from "../storeUtils";
import IMainForm from "../interfaces/IMainForm";

export const { addConcept, addDomain, clearForm } = {
	addConcept: "SET_CONCEPT",
	addDomain: "SET_DOMAIN",
	clearForm: "CLEAR"
};

const initialState: IMainForm = {
	concept: "",
	domain: ""
};

const reducer = (state: IMainForm, {type, payload}: ActionPayload): IMainForm => {
	switch (type) {
	case addConcept:
		return { ...state, concept: payload };
	case addDomain:
		return { ...state, domain: payload };
	case clearForm:
		return initialState;
	default:
		return initialState;
	}
};

const useFormStore = create(devtools(redux(reducer, initialState), {name: "FormSlice"}));
export default useFormStore;