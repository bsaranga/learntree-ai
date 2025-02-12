import { FormVal } from "./generic"

interface IWebPage {
	id: number,
	url?: string
}

interface IConceptMap {
	seedTopics: string[],
	prompt?: string,
	documents: File[],
	webPages: IWebPage[]
}

interface IConceptMapResponse extends IConceptMap {
	id: string,
	name: string,
	field: string,
	description?: string,
	created_at: string
}

interface IConceptMapFormState {
	seedTopicEntry: FormVal<string>,
	seedTopics: FormVal<string[]>,
	prompt: FormVal<string>,
	promptLength: number,
	promptEndWarn: boolean,
	documents: FormVal<File[]>,
	webPages: FormVal<IWebPage[]>
}

interface IPrompt {
	prompt: string,
	initial_num_concepts: number,
	webpages: IWebPage[],
	files: File[]
}

export type {
	IPrompt,
    IWebPage,
    IConceptMap,
    IConceptMapFormState,
	IConceptMapResponse
}