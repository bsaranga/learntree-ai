"use client";

import { CSSProperties, useLayoutEffect, useRef, useState } from "react";

const AutoExpandTextarea = ({ placeholder }: { placeholder: string }) => {
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const auxPartRef = useRef<HTMLDivElement | null>(null);
	const [value, setValue] = useState("");

	useLayoutEffect(() => {
		const textarea = textareaRef.current;

		function fakeFocus() {
			auxPartRef.current?.classList.add("border-blue-300");
		}

		function fakeBlur() {
			auxPartRef.current?.classList.remove("border-blue-300");
		}

		if (textarea) {
			auxPartRef.current?.classList.add("border-blue-300");
			textarea.classList.add("focus:border-blue-300");
			textarea.style.height = textarea.scrollHeight + 4 + "px";

            textarea.addEventListener("focus", fakeFocus);
            textarea.addEventListener("blur", fakeBlur);

			if (value == "") {
				textarea.style.height = "auto";
			}
		}

        return () => {
            textarea?.removeEventListener("focus", fakeFocus);
            textarea?.removeEventListener("blur", fakeBlur);
        };
	}, [value]);

	const cssProps: CSSProperties = {
		resize: "none",
		overflowX: "hidden",
		overflowY:
			textareaRef.current && textareaRef.current?.scrollHeight > 180
				? "scroll"
				: "hidden",
		maxHeight: "180px",
	};

	return (
		<div className="flex">
			<textarea
				ref={textareaRef}
				value={value}
				onChange={(e) => setValue(e.target.value)}
				placeholder={placeholder}
				className="flex-1 border-2 border-r-0 rounded-r-none p-2 rounded-md focus:outline-0 transition-colors bg-white"
				style={cssProps}
				autoFocus={true}
				rows={1}
			/>
			<div
				ref={auxPartRef}
				className="border-2 border-l-0 p-2 rounded-md rounded-l-none transition-colors bg-white"
			>
				Search
			</div>
		</div>
	);
};

export default AutoExpandTextarea;
