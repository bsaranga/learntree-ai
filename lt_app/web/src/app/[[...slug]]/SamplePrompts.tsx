'use client'
import { useLTStore } from "@/state/provider";
import { Dispatch, SetStateAction } from "react";

const samplePrompts = [
    {
      text: "How did the second world war break out?",
    },
    {
      text: "What is the history of the internet?",
    },
    {
      text: "How does the human brain work?",
    },
    {
      text: "What is the history of photography?",
    },
    {
      text: "How do vaccines work?",
    },
    {
      text: "Tell me about the Renaissance period.",
    },
    {
      text: "How does photosynthesis work?",
    },
    {
      text: "What led to the Space Race?",
    }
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

    return <div className='flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2'>
        {
          samplePrompts.map((prompt, index) => {
              return <button key={index} disabled={waiting} onClick={() => handlePromptClick(prompt.text)} className='text-sm text-blue-950 bg-blue-200 disabled:bg-slate-200 ring-1 ring-blue-300 disabled:ring-slate-300 hover:bg-blue-100 hover:ring-blue-400 px-2 py-1 rounded-sm shadow transition-all cursor-pointer disabled:cursor-not-allowed'>
                {prompt.text}
              </button>
          })
        }
    </div>
}