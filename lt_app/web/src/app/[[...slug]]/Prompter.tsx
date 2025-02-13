"use client";

import { CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CircleArrowUp, CircleArrowRight, FilePlus2, CirclePlus } from 'lucide-react'
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TooltipContent } from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/elements/Spinner";
import { toast } from "sonner";
import { IPrompt } from "@/interfaces/conceptmap";
import useStore from "@/state/store";
import cmapInitializationStreamParser, { cmapInitPayloads } from "@/parsers/conceptMapInitParser";
import { neoFetchClient } from "@/helpers/clientUtils";
import GenAIModel from "@/enums/genAIModels";

export type PrompterLocation = 'home' | 'graph';

// DE-DUPLICATE AND MODULARIZE THIS COMPONENT WITHOUT USING IT DIRECTLY IN THE GRAPH PAGE
const Prompter = ({ placeholder, location }: { placeholder: string, location: PrompterLocation }) => {
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const auxPartRef = useRef<HTMLDivElement | null>(null);
	const [value, setValue] = useState("");
	const [waiting, setWaiting] = useState(false);
	const router = useRouter();
	const { selectedPrompt } = useStore();

	useEffect(() => {
		if (selectedPrompt != "" && location == 'home') {
			setValue(selectedPrompt);
			setWaiting(true);
			sumbit(selectedPrompt);
		}
	}, [selectedPrompt]);

	function cmapInitReducer(payload: any, type: cmapInitPayloads) {
		switch (type) {
			case 'metadata':
				setWaiting(false);
				router.push(`/graph/${payload.cmap_id}`);
				break;
			case 'root_concept':
				console.log(`root_concept: ${payload}`);
			case 'related_concepts':
				console.log(`related_concepts: ${payload}`);
		}
	}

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

	// TODO: validate here before submitting
	function sumbit(prompt?: string) {
		const promptBundle: IPrompt = {
			prompt: prompt ? prompt : value,
			initial_num_concepts: 7,
			files: [],
			webpages: []
		}
		toast.info("Creating Concept Map")
		// do the state changes here asynchronously...
		neoFetchClient('/cmap/init', {
			method: 'POST',
			body: JSON.stringify(promptBundle),
			headers: {
				'Content-Type': 'application/json',
				'GenAIModel': GenAIModel.GPT4o,
			},
		}).then(response => {
			cmapInitializationStreamParser(response.body!.getReader(), cmapInitReducer);
		});
	}

	function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
		if (location == 'home') {
			setWaiting(true);
			sumbit();
		}
	}

	return (
		<div className="flex flex-col">
			<textarea
				ref={textareaRef}
				disabled={waiting}
				value={value}
				onChange={(e) => setValue(e.target.value)}
				placeholder={placeholder}
				className={`${waiting ? 'text-slate-500' : 'text-slate-800'} ${location == 'graph' ? 'text-sm': 'text-base'} border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white`}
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
										<FilePlus2 size={ location == 'graph' ? 20 : 24} />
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
										<CirclePlus size={ location == 'graph' ? 20 : 24} />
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
						<button className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700" disabled={value == ""} onClick={handleSubmit}>
                        	{ location == 'graph' ? <CircleArrowUp size={ location == 'graph' ? 20 : 24} /> : <CircleArrowRight />}
                    	</button> :
						<Spinner />
					}
                </div>
			</div>
		</div>
	);
};

export default Prompter;