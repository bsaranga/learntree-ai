'use client';

import { CircleArrowUp } from "lucide-react";
import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import Spinner from "../elements/Spinner";

export function GraphPrompter() {
    const auxPartRef = useRef<HTMLDivElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const [textAreaVal, setTextAreaVal] = useState("");
	const [waiting, setWaiting] = useState(false);

	const cssProps: CSSProperties = {
		resize: "none",
		overflowX: "hidden",
		overflowY:
			textareaRef.current && textareaRef.current?.scrollHeight > 180
				? "scroll"
				: "hidden",
		maxHeight: "100px",
	};

	useLayoutEffect(() => {
		const textarea = textareaRef.current;

		function fakeFocus() {
			textarea?.classList.add("border-blue-300");
			auxPartRef.current?.classList.add("border-blue-300");
		}

		function fakeBlur() {
			textarea?.classList.remove("border-blue-300");
			auxPartRef.current?.classList.remove("border-blue-300");
		}

		if (textarea) {
			textarea.style.height = (textarea.scrollHeight + 2) + "px";
            textarea.addEventListener("focus", fakeFocus);
            textarea.addEventListener("blur", fakeBlur);

			if (textAreaVal == "") {
				textarea.style.height = "auto"
			} else {
				fakeFocus();
			}
		}

        return () => {
            textarea?.removeEventListener("focus", fakeFocus);
            textarea?.removeEventListener("blur", fakeBlur);
        };
	}, [textAreaVal]);

	// TODO: validate here before submitting

	function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
	}

	function handleOnChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
		setTextAreaVal(event.target.value);
	}

	return (
		<div className="flex flex-col w-full">
			<textarea
				ref={textareaRef}
				disabled={waiting}
				value={textAreaVal}
				onChange={handleOnChange}
				placeholder={"Ask LearnTree (Hint: You can use /slash commands)"}
				className={`${waiting ? 'text-slate-500' : 'text-slate-800'} text-sm border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white`}
				style={cssProps}
				autoFocus={true}
				rows={1}
			/>
			<div
				ref={auxPartRef}
				className="border-2 border-t-0 p-2 rounded-md rounded-t-none transition-colors bg-white"
			>
				<div className="flex justify-end">
					<div>
						{
							!waiting ?
							<button className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700" disabled={textAreaVal == ""} onClick={handleSubmit}>
								<CircleArrowUp size="20" />
							</button> :
							<Spinner />
						}
					</div>
                </div>
			</div>
		</div>
	);
}