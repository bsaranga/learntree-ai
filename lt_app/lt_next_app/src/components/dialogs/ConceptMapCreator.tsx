'use client'

import { useImmerReducer } from 'use-immer';
import { ChangeEvent, useRef, useState } from "react";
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
	name: FormVal<string>,
	seedTopics: FormVal<string[]>,
	prompt?: FormVal<string>,
	documents?: FormVal<File[]>,
	webPages?: FormVal<IWebPage[]>
}

interface IAction<T> {
	type: string,
	payload: T
}

const initialFormState: IConceptMapFormState = {
	name: {
		value: "",
		errorMessage: "",
		validationMessages: [
			{key: "required", value: "Please name your concept map."}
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
	const [seedTopicInput, setSeedTopicInput] = useState<string>("");
	const [seedTopics, setSeedTopics] = useState<string[]>([]);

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

	function handleSeedTopicEntry(event: React.ChangeEvent<HTMLInputElement>) {
		const regex = /\b\w+[,\s]$/;
		
		const seedTopic = event.target.value.toLowerCase();
		setSeedTopicInput(seedTopic);

		if (regex.test(seedTopic)) {
			setSeedTopics(vals => [...vals, seedTopic.split(seedTopic[seedTopic.length - 1])[0]]);
			setSeedTopicInput("");
		}
	}

	function handleDeleteSeedTopic(seedTopic: string) {
		setSeedTopics(vals => vals.filter(v => v !== seedTopic));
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
								<Label className="ml-1" htmlFor="name">Name</Label>
								<Input className="invalid:border-red-500 invalid:focus-visible:ring-0" id="name" placeholder="Particle Physics" required/>
							</div>
							<div>
								<Label className="ml-1 flex items-center gap-1">Seed Topics<span title="For best results keep the seed topics related to one another"><Info className="text-slate-500" strokeWidth={2.5} size={16}/></span></Label>
								<div className="ml-1 flex flex-wrap gap-1 my-2">{seedTopics.map((s, i) => <Badge variant='outline' className="flex gap-1 select-none" key={`seed_${i}`}>{s}<X onClick={() => handleDeleteSeedTopic(s)} className="cursor-pointer text-slate-500 hover:text-slate-700" size={14} strokeWidth={3} /></Badge>)}</div>
								<Input className="invalid:border-red-500 invalid:focus-visible:ring-0" pattern="[A-Za-z\-]+" maxLength={50} type="text" onChange={handleSeedTopicEntry} value={seedTopicInput} disabled={seedTopics.length === MAX_SEED_TOPIC} placeholder="Mention a list of initial topics you'd like to explore..."/>
							</div>
							<div>
								<Label className="ml-1">Prompt <span className="text-slate-500">(Optional)</span></Label>
								<Textarea className="resize-none h-[90px]" placeholder={`Use this prompt to describe your intent when generating the concept map, example: "I want to learn the basics of particle physics..."`} />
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
