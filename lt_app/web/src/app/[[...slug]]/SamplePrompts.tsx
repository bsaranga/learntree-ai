'use client'
import { useLTStore } from "@/state/provider";
import { Dispatch, SetStateAction } from "react";

const samplePrompts = [
    {
      text: "How do vaccines work?",
    },
    {
      text: "What is the history of photography?",
    },
    {
      text: "What led to the Space Race?",
    },
    {
      text: "How does photosynthesis work?",
    },
    {
      text: "Tell me about the Renaissance period.",
    },
    {
      text: "What is the history of the internet?",
    },
    {
      text: "How did the second world war break out?",
    },
    {
      text: "How does the human brain work?",
    },
]

type SamplePromptsProps = {
	waiting: boolean;
  setWaiting: Dispatch<SetStateAction<boolean>>;
	setTextAreaVal: Dispatch<SetStateAction<string>>;
	cmapValidateAndInitialize: (prompt: string) => Promise<void>;
}

export default function SamplePrompts({waiting, setWaiting, setTextAreaVal, cmapValidateAndInitialize}: SamplePromptsProps) {
    const setStartingPrompt = useLTStore(state => state.setStartingPrompt);

    function handlePromptClick(prompt: string) {
      if (!waiting) {
        setWaiting(true);
        setTextAreaVal(prompt);
        setStartingPrompt(prompt);
        cmapValidateAndInitialize(prompt);
      }
    }

    return <div className='flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2 mx-6 md:mx-0'>
        {
          samplePrompts.map((prompt, index) => {
              return <button key={index} disabled={waiting} onClick={() => handlePromptClick(prompt.text)} className='text-[0.85rem] md:text-sm text-blue-950 dark:text-blue-200 dark:disabled:text-slate-500 bg-blue-200 dark:bg-[#2d4156] disabled:bg-slate-200 dark:disabled:bg-slate-700 ring-1 ring-blue-300 dark:ring-[#4b6683] disabled:ring-slate-300 dark:disabled:ring-slate-500 hover:bg-blue-100 dark:hover:bg-[#374757] hover:ring-blue-400 dark:hover:ring-[#6b849e] px-2 py-1 rounded-sm shadow transition-all cursor-pointer disabled:cursor-not-allowed'>
                {prompt.text}
              </button>
          })
        }
    </div>
}