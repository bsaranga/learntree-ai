import { ChangeEvent, FocusEvent, useEffect, useRef } from "react";

interface DynamicInputProps {
	tabIndex?: number,
	value: string,
	placeholder?: string,
	autoFocus?: boolean,
	onChange?: (event: ChangeEvent<HTMLInputElement>) => void,
	onFocus?: (event: FocusEvent<HTMLInputElement>) => void,
}

export default function DynamicInput(props: DynamicInputProps) {
	
	const context = document.createElement("canvas").getContext("2d");
	const factor = 1.95;
	const inputRef = useRef<HTMLInputElement|null>(null);

	
	useEffect(() => {
		if (props.value == "") {
			const minLength = context?.measureText(props.placeholder as string).width as number;
			(inputRef.current as HTMLInputElement).style.width = `${minLength * factor}px`;
		}
	});

	function focusHandler(event: FocusEvent<HTMLInputElement>) {
		dynamicWidthSetter(event);
		(inputRef.current as HTMLInputElement)?.focus();
	}

	function changeHandler(event: ChangeEvent<HTMLInputElement>) {
		dynamicWidthSetter(event);
		if (props.onChange != null) props.onChange(event);
	}

	function dynamicWidthSetter(event: ChangeEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>) {
		const minLength = context?.measureText(props.placeholder as string).width as number;
		const textLength = context?.measureText(`${(event.target as HTMLInputElement).value}`);
		(event.target as HTMLInputElement).style.width = (textLength?.width as number) > 0 ? `${textLength?.width as number * factor}px` : `${minLength * factor}px`;
	}

	return(
		<input value={props.value} tabIndex={props.tabIndex} ref={inputRef} onFocus={focusHandler} onChange={changeHandler} autoFocus={props.autoFocus} className="border-b-red-300 border-b-2 outline-none focus:border-b-red-500 text-lg font-medium text-slate-700 text-start" placeholder={props.placeholder} />
	);
}