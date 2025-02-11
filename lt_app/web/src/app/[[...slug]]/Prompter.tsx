"use client";

import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { CircleArrowUp, CircleArrowRight, FilePlus2, CirclePlus } from 'lucide-react'
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TooltipContent } from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/elements/Spinner";
import { toast } from "sonner";
import { IPrompt } from "@/interfaces/conceptmap";

const Prompter = ({ placeholder, type }: { placeholder: string, type?: 'compact' }) => {
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const auxPartRef = useRef<HTMLDivElement | null>(null);
	const [value, setValue] = useState("");
	const [waiting, setWaiting] = useState(false);
	const router = useRouter();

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
			textarea.style.height = (textarea.scrollHeight + 2) + "px";

            textarea.addEventListener("focus", fakeFocus);
            textarea.addEventListener("blur", fakeBlur);

			if (value == "") {
				textarea.style.height = "auto"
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

	function sumbitPrompt(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
		
		const promptBundle: IPrompt = {
			prompt: value,
			files: [],
			webpages: []
		}
		
		setWaiting(true);
		toast.info("Creating Concept Map")
		const to_id = setTimeout(() => {
			console.log('validating');
			console.log('getting graph id');
			// do the state changes here asynchronously...
			router.push("/graph/z5ScKNVX4DdRNuh3");
			setWaiting(false);
			clearTimeout(to_id);
		}, 3000);
	}

	return (
		<div className="flex flex-col">
			<textarea
				ref={textareaRef}
				disabled={waiting}
				value={value}
				onChange={(e) => setValue(e.target.value)}
				placeholder={placeholder}
				className={`${waiting ? 'text-slate-500' : 'text-slate-800'} ${type == 'compact' ? 'text-sm': 'text-base'} border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white`}
				style={cssProps}
				autoFocus={true}
				rows={1}
			/>
			<div
				ref={auxPartRef}
				className="border-2 border-t-0 p-2 rounded-md rounded-t-none transition-colors bg-white"
			>
				<div className="flex justify-between">
                    <div className="flex gap-2">
                        <TooltipProvider delayDuration={50}>
                            <Tooltip>
                                <TooltipTrigger asChild>
									<button disabled={waiting} className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700">
										<FilePlus2 size={ type == 'compact' ? 20 : 24} />
									</button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent>
                                    <motion.div className="text-slate-500 text-sm bg-white shadow p-1 rounded-sm" initial={{ opacity: 0, translateY: 5 }} animate={{ opacity:1, translateY: 0 }} >
                                        Attach PDF(s)
                                    </motion.div>
                                </TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={50}>
                            <Tooltip>
                                <TooltipTrigger asChild>
									<button disabled={waiting} className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700">
										<CirclePlus size={ type == 'compact' ? 20 : 24} />
									</button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent>
                                    <motion.div className="text-slate-500 text-sm bg-white shadow p-1 rounded-sm" initial={{ opacity: 0, translateY: 5 }} animate={{ opacity:1, translateY: 0 }} >
                                        Add Web Page(s)
                                    </motion.div>
                                </TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>
                    </div>
					{
						!waiting ?
						<button className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700" disabled={value == ""} onClick={sumbitPrompt}>
                        	{ type == 'compact' ? <CircleArrowUp size={ type == 'compact' ? 20 : 24} /> : <CircleArrowRight />}
                    	</button> :
						<Spinner />
					}
                </div>
			</div>
		</div>
	);
};

export default Prompter;
