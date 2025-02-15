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
import { CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import cmapInitializationStreamParser, { cmapInitPayloads } from "@/parsers/conceptMapInitParser";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type PrompterLocation = 'home' | 'graph';

export function HomePrompter() {
    const auxPartRef = useRef<HTMLDivElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const router = useRouter();
	const [textAreaVal, setTextAreaVal] = useState("");
	const [waiting, setWaiting] = useState(false);
	const { startingPrompt, graph, setStartingPrompt, addRootNode, addNode, addEdge } = useStore();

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

	const cmapInitReducer = useCallback((payload: any, type: cmapInitPayloads) => {
		switch (type) {
			case 'metadata':
				router.push(`/graph/${payload.cmap_id}`);
				const to = setTimeout(() => {
					setWaiting(false);
					setStartingPrompt("");
					clearTimeout(to);
				}, 500);
				break;
			case 'root_concept':
				addRootNode({
					id: uuidv4(),
					name: payload as string,
					type: 'hub',
					outgoing: 0,
					incoming: 0,
				})
				console.log(`root_concept: ${payload}`);
				break;
			case 'related_concepts':
				const node_id = uuidv4();
				const root_node_id = graph.rootNode.id;
				console.log(graph.rootNode);
				addNode({
					id: node_id,
					name: payload as string,
					type: 'leaf',
					outgoing: 0,
					incoming: 0,
				});
				addEdge({
					id: uuidv4(),
					source: root_node_id,
					target: node_id,
				});
				console.log(`related_concepts: ${payload}`);
				break;
		}
	}, [router, graph, setStartingPrompt, addRootNode, addNode, addEdge]);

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

			if (startingPrompt == "") {
				textarea.style.height = "auto"
			} else {
				// fake focus after text area blur
				const focusTo = setTimeout(() => {
					fakeFocus();
					clearTimeout(focusTo);
				}, 0);
			}
		}

        return () => {
            textarea?.removeEventListener("focus", fakeFocus);
            textarea?.removeEventListener("blur", fakeBlur);
        };
	}, [startingPrompt]);

	// TODO: validate here before submitting
	const sumbitStarterPrompt = useCallback(() => {
		const promptBundle: IPrompt = {
			prompt: startingPrompt,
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
	}, [startingPrompt, cmapInitReducer]);

	useEffect(() => {
		if (startingPrompt) {
			setWaiting(true);
            sumbitStarterPrompt();
		}
	}, [startingPrompt, setStartingPrompt, sumbitStarterPrompt]);

	function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
		event.preventDefault();
		setStartingPrompt(textAreaVal);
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