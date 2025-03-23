'use client'

import { useLTStore } from "@/state/provider";
import { text } from "d3";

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

export default function SamplePrompts() {
    const { setStartingPrompt } = useLTStore(state => state);

    function handlePromptClick(prompt: string) {
      setStartingPrompt(prompt);
    }

    return <div className='flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2'>
        {
        samplePrompts.map((prompt, index) => {
            return <div key={index} onClick={() => handlePromptClick(prompt.text)} className='text-sm text-blue-950 bg-blue-200 ring-1 ring-blue-300 hover:bg-blue-100 hover:ring-blue-400 px-2 py-1 rounded-sm shadow transition-all cursor-pointer'>
              {prompt.text}
            </div>
        })
        }
    </div>
}