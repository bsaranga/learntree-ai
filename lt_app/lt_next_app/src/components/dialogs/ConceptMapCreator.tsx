'use client'

import { useImmerReducer } from 'use-immer';
import { act, ChangeEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DividedInput } from "../ui/dividedInput";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";
import { cn } from '@/lib/utils';

interface IWebPage {
	id: number,
	url?: string
}

interface IConceptMap {
	name: string,
	seedTopics: string[],
	prompt?: string,
	documents: File[],
	webPages: IWebPage[]
}

interface KeyVal<T> {
	key: string,
	value: T
}

interface FormVal<T> {
	value: T,
	errorMessage: string,
	readonly validationMessages?: KeyVal<string>[]
}

interface IConceptMapFormState {
	seedTopicEntry: FormVal<string>,
	seedTopics: FormVal<string[]>,
	prompt: FormVal<string>,
	promptLength: number,
	promptEndWarn: boolean,
	documents: FormVal<File[]>,
	webPages: FormVal<IWebPage[]>
}

interface IAction<T> {
	type: string,
	payload: T
}

const initialFormState: IConceptMapFormState = {
	seedTopicEntry: {
		value: "",
		errorMessage: "",
		validationMessages: [
			
		]
	},
	seedTopics: {
		value: [] as string[],
		errorMessage: "",
		validationMessages: [
			{key: "required", value: "Please add atleast one seed topic."}
		]
	},
	prompt: {
		value: "",
		errorMessage: "",
		validationMessages: [
			{key: "toolong", value: "The provided prompt is too long, keep it short."}
		]
	},
	promptLength: 0,
	promptEndWarn: false,
	documents: {
		value: [] as File[],
		errorMessage: "",
		validationMessages: [
			{key: "invalidfile", value: "Only PDF or TEXT files are permitted."},
			{key: "limitexceeded", value: "Only 3 Files can be uploaded to provide context."}
		]
	},
	webPages: {
		value: [] as IWebPage[],
		errorMessage: "",
		validationMessages: [
			{key: "limitexceeded", value: "Only 4 webpages can be added for context."}
		]
	}
}

function formReducer(draft: IConceptMapFormState, action: IAction<any>) {
	switch (action.type) {
		case "seedtopic:change":
			const regex = /\b\w+[,\s]$/;
			draft.seedTopicEntry.value = action.payload;
			const seedTopic = action.payload.toLowerCase();
			if (regex.test(seedTopic)) {
				draft.seedTopics.value.push(seedTopic.split(seedTopic[seedTopic.length - 1])[0]);
				draft.seedTopicEntry.value = "";
			}
			break;
		case "seedtopic:delete":
			draft.seedTopics.value = draft.seedTopics.value.filter(seedTopic => seedTopic !== action.payload.toLowerCase());
			break;
		case "prompt:change":
			draft.prompt.value = action.payload;
			draft.promptLength = action.payload.length;
			if ((120 - draft.promptLength) >= 0 && (120 - draft.promptLength) <= 10) {
				draft.promptEndWarn = true;
			} else draft.promptEndWarn = false;
			break;
		case "files:change":
			break;
		default:
			break;
	}
}

export function ConceptMapCreatorDialog() {
	const FILE_LIMIT = 3;
	const WEBPAGE_LIMIT = 4;
	const MAX_SEED_TOPIC = 5;

	const router = useRouter();
	const fileHandleRef = useRef(null);
	const [files, setFiles] = useState<File[]>([]);
	const [error, setError] = useState<string>("");
	const [webPages, setWebPages] = useState<IWebPage[]>([]);

	const [form, dispatch] = useImmerReducer(formReducer, initialFormState);

	function handleClear() {
		setFiles([]);
		setError("");
		(fileHandleRef.current as any).value = ""
	}

	function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
		setError("");
		const __files: File[] = [...files];
		if (event.target.files && (event.target.files.length + __files.length) <= FILE_LIMIT) {
			for (let index = 0; index < event.target.files.length; index++) {
				const file = event.target.files[index];
				if (file.type === "application/pdf") {
					__files.push(file);
				} else {
					setError('Only PDF or TEXT files are permitted');
				}
			}

			setFiles(__files);
		} else {
			setError('Only 3 Files can be uploaded to provide context');
			event.target.value = "";
		}
	}

	function handleWebPage(event: React.MouseEvent) {
		event.preventDefault();
		setWebPages(urls => [...urls, {
			id: urls.length + 1,
			url: ""
		}]);
	}

	function handleUrlEntry(event: React.ChangeEvent<HTMLInputElement>, key: number) {
		console.log(key);
		const cleanedUrl = event.target.value.replace(/^https?:\/\//, '');
		setWebPages(url => url.map(u => u.id === key ? { ...u, url: cleanedUrl } : u));
	}

	function handleCreate(event: React.MouseEvent) {
		event.preventDefault();
		router.push("/graph");
	}

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline">New Concept Map</Button>
			</DialogTrigger>
			<DialogContent className="w-[512px]">
				<DialogHeader>
					<DialogTitle>Create Concept Map</DialogTitle>
					<DialogDescription>{"These parameters will seed the concept map generation"}</DialogDescription>
				</DialogHeader>
				<form>
					<div className="grid w-full items-center gap-4">
						<div className="flex flex-col gap-4">
							<div>
								<Label className="ml-1 flex items-center gap-1">Seed Topics<span title="For best results keep the seed topics related to one another"><Info className="text-slate-500" strokeWidth={2.5} size={16}/></span></Label>
								<div className="ml-1 flex flex-wrap gap-1 my-2">{form.seedTopics.value.map((s, i) => <Badge variant='outline' className="flex gap-1 select-none" key={`seed_${i}`}>{s}<X onClick={() => dispatch({ type: 'seedtopic:delete', payload: s})} className="cursor-pointer text-slate-500 hover:text-slate-700" size={14} strokeWidth={3} /></Badge>)}</div>
								<Input className="invalid:border-red-500 invalid:focus-visible:ring-0" required pattern="[A-Za-z\-]+" minLength={3} maxLength={50} type="text" onChange={e => dispatch({ type: "seedtopic:change", payload: e.target.value })} value={form.seedTopicEntry.value} disabled={form.seedTopics.value.length === MAX_SEED_TOPIC} placeholder="Mention a list of initial topics you'd like to explore..."/>
							</div>
							<div>
								<div className='flex mb-2 justify-between'>
									<Label className="ml-1">Prompt <span className="text-slate-500">(Optional)</span></Label>
									<span className={cn('text-xs font-semibold text-slate-600', form.promptEndWarn == true ? 'text-red-500' : '')}>{form.promptLength}/120</span>
								</div>
								<Textarea maxLength={120} onChange={e => dispatch({type: 'prompt:change', payload: e.target.value})} value={form.prompt.value} className="resize-none h-[75px]" placeholder={`Use this prompt to describe your intent when generating concept maps, example: "I want to learn the basics of particle physics..."`} />
							</div>
							<div>
								<Accordion type="single" collapsible>
									<AccordionItem className="border-b-0" value="item-1">
										<AccordionTrigger className="hover:no-underline"><span className="ml-1">Add Context <span className="text-slate-500">(optional)</span></span></AccordionTrigger>
										<AccordionContent className="pr-1">
											<div className="mt-1">
												<div className="ml-2">
													<Label>Documents</Label>
													<DialogDescription>You may choose PDF/TXT files</DialogDescription>
													<div className="w-[400px] mt-2">
														{
															files.map(f => {
																return <div key={f.name} className="flex gap-1">
																	<FileText alignmentBaseline="auto" size={16}/>
																	<p className="text-[12px] w-[200px] truncate" key={f.name}>{f.name}</p>
																</div>
															})
														}
													</div>
													<div className="flex gap-2 mt-2">
														<Input ref={fileHandleRef} disabled={files.length === FILE_LIMIT} type="file" accept=".pdf, .txt" multiple onChange={handleFileUpload} />
														<Button disabled={files.length === 0} onClick={handleClear} variant="ghost">Clear</Button>
													</div>
													<div className="text-red-600 text-sm mt-2">{error}</div>
													<Label>Web Pages</Label>
													<DialogDescription>You may add upto 4 web pages</DialogDescription>
													<div className="mt-2 flex flex-col gap-2">
														{ webPages.map(w => <DividedInput key={w.id} value={w.url} onChange={e => handleUrlEntry(e, w.id)} pillText="https://" type="text"/>) }
														<Button 
															onClick={handleWebPage} 
															disabled={webPages.length === WEBPAGE_LIMIT || (webPages.length > 0 && webPages.every(url => url.url && !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(url.url)))} 
															variant="outline">{webPages.length > 0 ? 'Add More' : 'Add URL'}
														</Button>
													</div>
												</div>
											</div>
										</AccordionContent>
									</AccordionItem>
								</Accordion>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button onClick={handleCreate}>Create</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
