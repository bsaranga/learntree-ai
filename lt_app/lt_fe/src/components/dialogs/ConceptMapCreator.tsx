'use client'

import { useImmerReducer } from 'use-immer';
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, X } from "lucide-react";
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
import { cn } from '@/components/lib/utils';
import { IAction } from '@/interfaces/generic';
import { IConceptMap, IConceptMapFormState, IWebPage } from '@/interfaces/conceptmap';
import { generateSeedConcepts, prevalidate, prevalidateIntent } from '@/actions/dataActions';
import Spinner from '../elements/Spinner';
import { toast } from 'sonner';
import { createConceptMapMetadata } from '@/actions/dataActions';
import ContextualButton from '../ui/contextualbtn';
import { debounce } from '@/helpers/clientUtils';
import { intentValidationBusyEvent, intentValidationEvent, seedConceptValidationEvent, useIntentValidationBusyHook, useIntentValidationHook, useSeedConceptValidationHook } from '@/events/customEvents';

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

const debouncedValidator = debounce((prompt: string) => {
	if (prompt.length > 2) {
		document.dispatchEvent(intentValidationBusyEvent(true));
		prevalidateIntent(prompt).then(res => {
			const {valid, reason} = res;

			document.dispatchEvent(intentValidationEvent(valid, reason));
			document.dispatchEvent(intentValidationBusyEvent(false));
		}).catch(err => {
			toast.error('An application error occurred');
		});
	} else if (prompt.length == 0) {
		document.dispatchEvent(intentValidationEvent(false, "Please provide a prompt"));
	}
}, 400);

function formReducer(draft: IConceptMapFormState, action: IAction<any>) {
	switch (action.type) {
		case "seedtopic:change":
			
			const preValidation = /^(?!.*:)[A-Za-z][\s\S]*$/;

			if (preValidation.test(action.payload)) {
				draft.seedTopics.errorMessage = "";

				const trigger = /\b\w+,$/;
				draft.seedTopicEntry.value = action.payload;
				const seedTopic = action.payload;

				if (trigger.test(seedTopic)) {
					draft.seedTopics.value.push(seedTopic.split(seedTopic[seedTopic.length - 1])[0]);
					draft.seedTopicEntry.value = "";
					draft.seedTopics.errorMessage = "";
					document.dispatchEvent(seedConceptValidationEvent(true));
				}
			} else if (action.payload == "") {
				draft.seedTopicEntry.value = "";
			} else {
				draft.seedTopics.errorMessage = "No leading spaces, numbers, or special characters allowed";
			}
			break;
		case "seedtopic:bulkAdd":
			const concepts = action.payload as Array<string>
			concepts.forEach(concept => {
				draft.seedTopics.value.push(concept)
				draft.seedTopics.errorMessage = ""
				draft.seedTopicEntry.errorMessage = ""
			})
			break;
		case "seedtopic:blur":
			if (draft.seedTopics.value.length == 0) {
				draft.seedTopics.errorMessage = "Add atleast one seed topic";
				document.dispatchEvent(seedConceptValidationEvent(false));
			} else {
				draft.seedTopics.errorMessage = "";
				document.dispatchEvent(seedConceptValidationEvent(true));
			}
			break;
		case "seedtopic:delete":
			draft.seedTopics.value = draft.seedTopics.value.filter(seedTopic => seedTopic !== action.payload.toLowerCase());
			break;
		case "prompt:change":
			debouncedValidator(action.payload);
			draft.prompt.value = action.payload;
			draft.promptLength = action.payload.length;
			if ((120 - draft.promptLength) >= 0 && (120 - draft.promptLength) <= 10) {
				draft.promptEndWarn = true;
			} else draft.promptEndWarn = false;
			break;
		case "files:change":
			draft.documents.errorMessage = "";
			if (action.payload.files && (action.payload.files.length + draft.documents.value.length) <= action.payload["FILE_LIMIT"]) {
				for (let index = 0; index < action.payload.files.length; index++) {
					const file = action.payload.files[index];
					if (file.type === "application/pdf") {
						draft.documents.value.push(file);
					} else {
						draft.documents.errorMessage = 'Only PDF or TEXT files are permitted';
					}
				}
			} else {
				draft.documents.errorMessage = 'Only 3 Files can be uploaded to provide context';
				action.payload.value = "";
			}
			break;
		case "files:clear":
			draft.documents.value = [];
			draft.documents.errorMessage = "";
			(action.payload.current as any).value = "";
			break;
		case "webpages:add":
			draft.webPages.value.push({
				id: draft.webPages.value.length + 1,
				url: ""
			});
			break;
		case "webpages:addUrl":
			console.log(action.payload.key);
			const cleanedUrl = action.payload.target.value.replace(/^https?:\/\//, '');
			draft.webPages.value = draft.webPages.value.map(u => u.id === action.payload.key ? { ...u, url: cleanedUrl } : u);
			break;
		default:
			break;
	}
}

function getConceptMapMetadata(formState: IConceptMapFormState): IConceptMap {
	return {
		seedTopics: formState.seedTopics.value,
		prompt: formState.prompt.value,
		documents: formState.documents.value,
		webPages: formState.webPages.value,
	}
}

export function ConceptMapCreatorDialog() {
	const FILE_LIMIT = 3;
	const WEBPAGE_LIMIT = 4;
	const MAX_SEED_TOPIC = 5;

	const router = useRouter();
	const fileHandleRef = useRef<HTMLInputElement>(null);
	const intentElementRef = useRef<HTMLTextAreaElement>(null);
	const seedConceptElementRef = useRef<HTMLInputElement>(null);

	const [form, dispatch] = useImmerReducer(formReducer, initialFormState);
	const [validating, setValidating] = useState(false);

	const intentValidation = useIntentValidationHook();
	const seedConceptValidation = useSeedConceptValidationHook();
	const intentValidationInProgress = useIntentValidationBusyHook();

	useEffect(() => {
		intentElementRef.current?.setCustomValidity(intentValidation?.reason || "");
	}, [intentValidation]);

	useEffect(() => {
		seedConceptElementRef.current?.setCustomValidity(seedConceptValidation?.validity ? "" : "Please add atleast one seed topic.");
	}, [seedConceptValidation]);

	function handleSubmit(event: React.MouseEvent) {
		event.preventDefault();
		setValidating(true);
		const conceptMapMetadata = getConceptMapMetadata(form);
		toast.info('Validating');
		prevalidate(conceptMapMetadata).then(res => {
			if (res.validation_state === 'false') {
				toast.error(res.message);
				setValidating(false);
			} else {
				createConceptMapMetadata(conceptMapMetadata).then(cmapId => {
					setValidating(false);
					router.push(`/graph/${cmapId}`);
					toast.success('Creating concept map');
				}).catch(err => {
					console.error(err);
					setValidating(false);
					toast.error('Failed to create concept map, an unexpected error occurred');
				});
			}
		}).catch(err => {
			console.error(err);
			setValidating(false);
		})
	}

	function handleGenerate(event: React.MouseEvent) {
		event.preventDefault()
		generateSeedConcepts(form.prompt.value).then(res => {
			dispatch({
				type: 'seedtopic:bulkAdd',
				payload: res['seed_concepts']
			})
		})
	}

	const hasValidationErrors = () => {
		const unfilled = Object.entries(form).filter(e => ['seedTopics'].includes(e[0])).map(e => e[1]).every(o => o.value == "");
		const hasErrors = !Object.entries(form).map(e => e[1]).filter(o => typeof(o) === 'object').every(o => o.errorMessage == "");
		return unfilled || hasErrors;
	};

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline">New Concept Map</Button>
			</DialogTrigger>
			<DialogContent className="w-[512px]">
				<DialogHeader className='mb-1'>
					<DialogTitle>Create Concept Map</DialogTitle>
					<DialogDescription className='text-xs'>
						{"A concept map starts with a few seeds, it grows with the context you provide. Use the prompt to describe your intent, and add a few seed concepts or generate them based on the prompt."}
					</DialogDescription>
				</DialogHeader>
				<form>
					<div className="grid w-full items-center gap-4">
						<div className="flex flex-col gap-4">
							<div>
								<div className='flex mb-2 items-center justify-between'>
									<div className='flex gap-2 items-center'>
										<Label className="ml-1">Prompt</Label>
										{
											intentValidationInProgress?.busy &&
											<div className="w-[0.8rem] h-[0.8rem] border-[0.2rem] border-t-[0.2rem] border-t-transparent border-slate-400 rounded-full animate-spin"></div>
										}
									</div>
									<span className={cn('text-xs font-semibold text-slate-600', form.promptEndWarn == true ? 'text-red-500' : '')}>{form.promptLength}/120</span>
								</div>
								<Textarea ref={intentElementRef} maxLength={120} onChange={e => {dispatch({type: 'prompt:change', payload: e.target.value})}} value={form.prompt.value} className="resize-none h-[75px] invalid:border-red-500" placeholder={`Use this prompt to describe your intent when generating concept maps, example: "I want to learn the basics of particle physics..."`} />
								<div className='ml-1 mt-2 text-xs font-medium text-red-500'>{intentValidation?.reason}</div>
							</div>
							<div>
								<Label className="ml-1 flex items-center justify-between mr-1">
									Seed Concepts
									{
										intentValidation?.validity &&
										<ContextualButton displayText='Generate' busy={false} busyText="Generating" onClick={handleGenerate} />
									}
								</Label>
								<div className="mt-2 ml-1 flex flex-wrap gap-1 mb-2">{form.seedTopics.value.map((s, i) => <Badge variant='outline' className="flex gap-1 select-none" key={`seed_${i}`}>{s}<X onClick={() => dispatch({ type: 'seedtopic:delete', payload: s})} className="cursor-pointer text-slate-500 hover:text-slate-700" size={14} strokeWidth={3} /></Badge>)}</div>
								<Input ref={seedConceptElementRef} className="invalid:border-red-500 invalid:focus-visible:ring-0" minLength={3} maxLength={50} type="text" onChange={e => dispatch({ type: "seedtopic:change", payload: e.target.value })} onBlur={() => dispatch({ type: "seedtopic:blur" })} value={form.seedTopicEntry.value} disabled={form.seedTopics.value.length === MAX_SEED_TOPIC} placeholder="A list of (comma separated) concepts you'd like to explore."/>
								<div className='ml-1 mt-1 text-xs font-medium text-red-500'>{form.seedTopics.errorMessage}</div>
							</div>
							<div className='-mt-4'>
								<Accordion type="single" collapsible>
									<AccordionItem className="border-b-0" value="item-1">
										<AccordionTrigger className="hover:no-underline"><span className="ml-1">Add Context <span className="text-slate-500">(optional)</span></span></AccordionTrigger>
										<AccordionContent className="pr-1">
											<div className="ml-2">
												<Label>Documents</Label>
												<DialogDescription>You may choose PDF/TXT files</DialogDescription>
												<div className="w-[400px] mt-2">
													{
														form.documents.value.map(f => {
															return <div key={f.name} className="flex gap-1">
																<FileText alignmentBaseline="auto" size={16}/>
																<p className="text-[12px] w-[200px] truncate" key={f.name}>{f.name}</p>
															</div>
														})
													}
												</div>
												<div className="flex gap-2 mt-2">
													<Input ref={fileHandleRef} disabled={form.documents.value.length === FILE_LIMIT} type="file" accept=".pdf, .txt" multiple onChange={e => {
														(e.target as any)["FILE_LIMIT"] = FILE_LIMIT;
														dispatch({ type: "files:change", payload: e.target });
													}} />
													<Button disabled={form.documents.errorMessage == "" && form.documents.value.length === 0} onClick={() => dispatch({type: 'files:clear', payload: fileHandleRef})} variant="ghost">Clear</Button>
												</div>
												<div className="text-red-600 text-sm mt-2">{form.documents.errorMessage}</div>
												<Label>Web Pages</Label>
												<DialogDescription>You may add upto 4 web pages</DialogDescription>
												<div className="mt-2 flex flex-col gap-2">
													{ form.webPages.value.map(w => <DividedInput key={w.id} value={w.url} onChange={e => dispatch({ type: 'webpages:addUrl', payload: {target: e.target, key: w.id}})} pillText="https://" type="text"/>) }
													<Button 
														onClick={(e) => {
															e.preventDefault();
															dispatch({ type: "webpages:add" })
														}} 
														disabled={form.webPages.value.length === WEBPAGE_LIMIT || (form.webPages.value.length > 0 && form.webPages.value.every(url => url.url && !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(url.url)))} 
														variant="outline">{form.webPages.value.length > 0 ? 'Add More' : 'Add URL'}
													</Button>
												</div>
											</div>
										</AccordionContent>
									</AccordionItem>
								</Accordion>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button disabled={hasValidationErrors()} onClick={handleSubmit}>
							<div className='w-20 flex justify-center'>
								{ validating ? <Spinner /> : <span>Create</span> }
							</div>
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
