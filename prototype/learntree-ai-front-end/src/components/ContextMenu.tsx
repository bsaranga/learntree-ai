import IContextMenuProps from "../models/ui/IContextMenuProps";

export default function ContextMenu(props: IContextMenuProps) {
	
	const activeNode = props.activeNode;
	const pointerLeaveHandler = props.onPointerLeave;
	const eli5Handler = props.eli5;
	const standardExplanationhandler = props.standard;
	const disconnectHandler = props.disconnect;
	const disconnectable = props.disconnectable;

	return (
		<>
			{
				props.visibility &&
				<div onPointerLeave={pointerLeaveHandler} className="absolute z-10 bg-white shadow-md rounded-md flex flex-col" style={{top: props.y + 150, left: props.x - 10}}>
					<div onClick={eli5Handler} className="hover:bg-blue-100 rounded-t-md px-4 py-2 select-none">👶 Explain Like I&apos;m 5</div>
					<div onClick={standardExplanationhandler} className="hover:bg-blue-100 px-4 py-2 select-none">📖 Standard Explanation</div>
					<div className="h-[1px] bg-slate-200"></div>
					{disconnectable(activeNode) && <div onClick={disconnectHandler} className="hover:bg-blue-100 rounded-b-md px-4 py-2 select-none">Disconnect</div>}
					<div className="hover:bg-blue-100 rounded-b-md px-4 py-2 select-none">Remove Node</div>
				</div>
			}
		</>
	);
}