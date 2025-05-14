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
			// remove blur styles
			textarea?.classList.remove(...["border-slate-300", "dark:border-slate-600"]);
			auxPartRef.current?.classList.remove(...["border-slate-300", "dark:border-slate-600"]);

			// add focus styles
			textarea?.classList.add(...["border-[#5884B3]", "dark:border-[#9FB7BF]"]);
			auxPartRef.current?.classList.add(...["border-[#5884B3]", "dark:border-[#9FB7BF]"]);
		}

		function fakeBlur() {
			// remove focus styles
			textarea?.classList.remove(...["border-[#5884B3]", "dark:border-[#9FB7BF]"]);
			auxPartRef.current?.classList.remove(...["border-[#5884B3]", "dark:border-[#9FB7BF]"]);

			// add blur styles
			textarea?.classList.add(...["border-slate-300", "dark:border-slate-600"]);
			auxPartRef.current?.classList.add(...["border-slate-300", "dark:border-slate-600"]);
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
				className={`${waiting ? 'text-slate-500 dark:text-slate-200 border-slate-300 dark:border-slate-600' : 'text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600'} text-sm border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white dark:bg-slate-800 dark:placeholder:text-slate-500`}
				style={cssProps}
				autoFocus={true}
				rows={1}
			/>
			<div
				ref={auxPartRef}
				className="border-2 border-t-0 p-2 rounded-md rounded-t-none transition-colors bg-white dark:bg-slate-800"
			>
				<div className="flex justify-end">
					<div>
						{
							!waiting ?
							<button className="rounded-full cursor-pointer text-slate-500 dark:text-slate-400 disabled:text-slate-300 dark:disabled:text-slate-600 disabled:cursor-not-allowed hover:text-slate-700 dark:hover:text-slate-100 transition-all focus:outline-0 focus:text-slate-700 dark:focus:text-slate-50" disabled={textAreaVal == ""} onClick={handleSubmit}>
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