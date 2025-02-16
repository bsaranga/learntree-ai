'use client'

import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import useStore from "@/state/store";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import GenAIModel from "@/enums/genAIModels";
import { IPrompt } from "@/interfaces/conceptmap";
import Spinner from "@/components/elements/Spinner";
import { neoFetchClient } from "@/helpers/clientUtils";
import { CircleArrowRight, CirclePlus, FilePlus2 } from "lucide-react";
import { CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import cmapInitializationStreamParser, { cmapInitPayloads } from "@/parsers/conceptMapInitParser";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Prompt } from "@/dtos/request/prompt";
import { CmapInit } from "@/dtos/response/cmapinit";

export type PrompterLocation = 'home' | 'graph';

export function HomePrompter() {
    const auxPartRef = useRef<HTMLDivElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const router = useRouter();
	const [textAreaVal, setTextAreaVal] = useState("");
	const [waiting, setWaiting] = useState(false);

	useStore.subscribe((state, prevState) => {
		if (state.startingPrompt !== prevState.startingPrompt) {
			setTextAreaVal(state.startingPrompt);
		}
	})

	const cssProps: CSSProperties = {
		resize: "none",
		overflowX: "hidden",
		overflowY:
			textareaRef.current && textareaRef.current?.scrollHeight > 180
				? "scroll"
				: "hidden",
		maxHeight: "180px",
	};

	async function cmapValidateAndInitialize(prompt: string) {
		
		const promptDto: Prompt = {
			prompt: prompt
		}

		toast.info("Validating");

		const validatedDto = await neoFetchClient('/cmap/initialize', {
			method: 'POST',
			body: JSON.stringify(promptDto),
			headers: {
				'Content-Type': 'application/json',
				'GenAIModel': GenAIModel.GPT4o,
			},
		});

		const response: CmapInit = await validatedDto.json();
		if (!response.valid) {
			toast.error(response.reason);
		} else {
			toast.info("Initializing");
			router.push(`graph/${response.cmap_id}`);
		}
	}

	function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
		cmapValidateAndInitialize(textAreaVal);
	}

	function handleOnChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
		setTextAreaVal(event.target.value);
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
				className={`${waiting ? 'text-slate-500' : 'text-slate-800'} text-base border-2 border-b-0 rounded-b-none p-2 rounded-md focus:outline-0 transition-colors bg-white`}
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
                                        <FilePlus2 size="24" />
                                    </button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent className="bg-blue-100 text-blue-950">
                                    <motion.div initial={{ opacity: 0, translateY: 5 }} animate={{ opacity:1, translateY: 0 }} >
                                        Attach PDF(s)
                                    </motion.div>
                                </TooltipContent>}
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={50}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button disabled={waiting} className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700">
                                        <CirclePlus size="24" />
                                    </button>
                                </TooltipTrigger>
                                {!waiting && <TooltipContent className="bg-blue-100 text-blue-950">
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
							<button className="rounded-full cursor-pointer text-slate-500 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-700 transition-all focus:outline-0 focus:text-slate-700" disabled={textAreaVal == ""} onClick={handleSubmit}>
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