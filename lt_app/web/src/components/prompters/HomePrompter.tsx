'use client'

import { motion } from "motion/react";
import { useLTStore } from "@/state/provider";
import Spinner from "@/components/elements/Spinner";
import { CircleArrowRight, CirclePlus, FilePlus2 } from "lucide-react";
import { CSSProperties, Dispatch, SetStateAction, useLayoutEffect, useRef } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type PrompterLocation = 'home' | 'graph';

type HomePrompterProps = {
	textAreaVal: string;
	waiting: boolean;
	setWaiting: Dispatch<SetStateAction<boolean>>;
	setTextAreaVal: Dispatch<SetStateAction<string>>;
	cmapValidateAndInitialize: (prompt: string) => Promise<void>;
}

export function HomePrompter({textAreaVal, waiting, setWaiting, setTextAreaVal, cmapValidateAndInitialize}: HomePrompterProps) {
    const auxPartRef = useRef<HTMLDivElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const { startingPrompt, setStartingPrompt } = useLTStore(state => state);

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

			if (startingPrompt == "") {
				textarea.style.height = "auto"
				fakeBlur();
			} else {
				fakeFocus();
			}
		}

        return () => {
            textarea?.removeEventListener("focus", fakeFocus);
            textarea?.removeEventListener("blur", fakeBlur);
        };
	}, [startingPrompt]);

	const cssProps: CSSProperties = {
		resize: "none",
		overflowX: "hidden",
		overflowY:
			textareaRef.current && textareaRef.current?.scrollHeight > 180
				? "scroll"
				: "hidden",
		maxHeight: "180px",
	};

	function startCmapCreation() {
		setStartingPrompt(textAreaVal);
		cmapValidateAndInitialize(textAreaVal);
	}

	function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
		setWaiting(true);
		startCmapCreation();
	}

	function handleOnChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
		setTextAreaVal(event.target.value);
		setStartingPrompt(event.target.value);
	}

	return (
		<div className="flex flex-col">
			<textarea
				id="home-prompter"
				ref={textareaRef}
				disabled={waiting}
				value={textAreaVal}
				onChange={handleOnChange}
				placeholder={"Satisfy your curiosity..."}
				className={`${waiting ? 'text-slate-500 dark:text-slate-200 border-slate-300 dark:border-slate-600' : 'text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600'} text-base border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white dark:bg-slate-800 dark:placeholder:text-slate-500`}
				style={cssProps}
				autoFocus={true}
				rows={1}
			/>
			<div
				ref={auxPartRef}
				className="border-2 border-t-0 p-2 rounded-md rounded-t-none transition-colors bg-white dark:bg-slate-800"
			>
				<div className="flex justify-between">
                    <div className="flex gap-2">
                        <TooltipProvider delayDuration={50}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button disabled={waiting} className="rounded-full cursor-pointer text-slate-500 dark:text-slate-400 disabled:text-slate-300 dark:disabled:text-slate-600 disabled:cursor-not-allowed hover:text-slate-700 dark:hover:text-slate-100 transition-all focus:outline-0 focus:text-slate-700 dark:focus:text-slate-50">
                                        <FilePlus2 size="24" />
                                    </button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent className="bg-blue-100 dark:bg-slate-600 text-blue-950 dark:text-slate-100">
                                    <motion.div initial={{ opacity: 0, translateY: 5 }} animate={{ opacity:1, translateY: 0 }} >
                                        Attach PDF(s)
                                    </motion.div>
                                </TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={50}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button disabled={waiting} className="rounded-full cursor-pointer text-slate-500 dark:text-slate-400 disabled:text-slate-300 dark:disabled:text-slate-600 disabled:cursor-not-allowed hover:text-slate-700 dark:hover:text-slate-100 transition-all focus:outline-0 focus:text-slate-700 dark:focus:text-slate-50">
                                        <CirclePlus size="24" />
                                    </button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent className="bg-blue-100 dark:bg-slate-600 text-blue-950 dark:text-slate-100">
                                    <motion.div initial={{ opacity: 0, translateY: 5 }} animate={{ opacity:1, translateY: 0 }} >
                                        Add Web Page(s)
                                    </motion.div>
                                </TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>
                    </div>
					<div>
						{
							!waiting ?
							<button className="rounded-full cursor-pointer text-slate-500 dark:text-slate-400 disabled:text-slate-300 dark:disabled:text-slate-600 disabled:cursor-not-allowed hover:text-slate-700 dark:hover:text-slate-100 transition-all focus:outline-0 focus:text-slate-700 dark:focus:text-slate-50" disabled={textAreaVal == "" || waiting} onClick={handleSubmit}>
								<CircleArrowRight />
							</button> :
							<Spinner />
						}
					</div>
                </div>
			</div>
		</div>
	);
}