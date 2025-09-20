'use client'

import { toast } from "sonner";
import { useState } from "react";
import SamplePrompts from "./SamplePrompts"
import { HomePrompter } from "@/components/prompters/HomePrompter"
import { Prompt } from "@/dtos/request/prompt";
import GenAIModel from "@/enums/genAIModels";
import { CmapInit } from "@/dtos/response/cmapinit";
import { useRouter } from "next/navigation";
import { useLTStore } from "@/state/provider";
import { neoFetchClient } from "@/__lib/fetcher";

export default function MainPrompter() {
    
    const router = useRouter();
    const [waiting, setWaiting] = useState(false);
    const [textAreaVal, setTextAreaVal] = useState("");
    const { setNavMode } = useLTStore(state => state);

    async function cmapValidateAndInitialize(prompt: string) {
		
		const promptDto: Prompt = {
			prompt: prompt
		}

		toast.info("Validating");

		const validatedDto = await neoFetchClient('/ltllms/cmapmetadata/init', {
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
			setWaiting(false);
		} else {
			toast.info("Initializing");
			setNavMode('create');
			router.push(`graph/${response.cmap_id}`);
		}
	}

    return <>
		<div className="px-6 md:px-0">
			<HomePrompter 
				textAreaVal={textAreaVal}
				waiting={waiting}
				setWaiting={setWaiting}
				setTextAreaVal={setTextAreaVal}
				cmapValidateAndInitialize={cmapValidateAndInitialize}
        	/>
		</div>
        <SamplePrompts
            waiting={waiting}
			setWaiting={setWaiting}
            cmapValidateAndInitialize={cmapValidateAndInitialize}
            setTextAreaVal={setTextAreaVal}
        />
    </>
}