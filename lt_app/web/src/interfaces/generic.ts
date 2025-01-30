interface KeyVal<T> {
	key: string,
	value: T
}

interface FormVal<T> {
	value: T,
	errorMessage: string,
	readonly validationMessages?: KeyVal<string>[]
}

interface IAction<T> {
	type: string,
	payload?: T
}


export type {
    KeyVal,
    FormVal,
    IAction
}