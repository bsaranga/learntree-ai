'use client'

import { FileText } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { ChangeEvent, useRef, useState } from "react";

export function ConceptMapCreatorDialog() {
	const FILE_LIMIT = 3;
	const fileHandleRef = useRef(null);
	const [files, setFiles] = useState<File[]>([]);
	const [error, setError] = useState<string>("");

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

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline">New Concept Map</Button>
			</DialogTrigger>
			<DialogContent className="w-[512px]">
				<DialogHeader>
					<DialogTitle>Create Concept Map</DialogTitle>
					<DialogDescription>{"Let's add in some basic info for your concept map"}</DialogDescription>
				</DialogHeader>
				<form>
					<div className="grid w-full items-center gap-4">
						<div className="flex flex-col space-y-1.5">
							<div>
								<Label className="ml-1" htmlFor="name">Name</Label>
								<Input id="name" placeholder="Particle Physics"/>
							</div>
							<div>
								<Label>Add Context</Label>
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
									</div>
									<Separator className="my-2" />
									<Button variant="outline">+</Button>
								</div>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button>Create</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
