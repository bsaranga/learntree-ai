import { create } from "zustand";
import { devtools, redux } from "zustand/middleware";
import { ActionPayload } from "../storeUtils";
import IConceptForm from "../../models/forms/conceptForm";

export const { addConcept, addDomain, clearForm } = {
	addConcept: "SET_CONCEPT",
	addDomain: "SET_DOMAIN",
	clearForm: "CLEAR"
};

const initialState: IConceptForm = {
	concept: "",
	domain: ""
};

const reducer = (state: IConceptForm, {type, payload}: ActionPayload): IConceptForm => {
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