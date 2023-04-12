import ContextMenuProps from "../models/ui/contextMenuProps";

export default function ContextMenu(props: ContextMenuProps) {
	return (
		<>
			{
				props.visibility &&
            <div className="absolute z-10 bg-white shadow-md rounded-md flex flex-col" style={{top: props.y + 150, left: props.x}}>
            	<div className="hover:bg-blue-100 rounded-t-md px-4 py-2">ELI5</div>
            	<div className="hover:bg-blue-100 px-4 py-2">Standard Explanation</div>
            	<div className="hover:bg-blue-100 rounded-b-md px-4 py-2">Expert Explanation</div>
            </div>
			}
		</>
	);
}