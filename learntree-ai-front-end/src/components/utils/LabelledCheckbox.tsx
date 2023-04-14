import { ChangeEvent } from "react";

interface ILabelledCheckboxProps {
    onCheck: (event: ChangeEvent<HTMLInputElement>) => void;
    label: string
    tooltip: string
}

export default function LabelledCheckbox(props: ILabelledCheckboxProps) {
	return (
		<div className="flex gap-2" title={props.tooltip}>
			<input onChange={props.onCheck} type="checkbox" className="accent-red-600"/>
			<div className="text-xs">{props.label}</div>
		</div>
	);
}