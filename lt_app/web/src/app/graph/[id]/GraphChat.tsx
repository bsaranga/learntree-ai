'use client'

import { GraphPrompter } from "@/components/prompters/GraphPrompter"

export default function GraphChat() {
    return (
    <div className="flex flex-col h-[calc(100%-5px)] px-6">
        <div className="flex-1">
            {[
            { type: "user", message: "Hello, how are you?" },
            { type: "bot", message: "I'm just a bot, but I'm here to help!" },
            { type: "user", message: "Can you tell me about AI?" },
            { type: "bot", message: "AI stands for Artificial Intelligence, which is the simulation of human intelligence in machines." },
            { type: "user", message: "What is machine learning?" },
            { type: "bot", message: "Machine learning is a subset of AI that involves training algorithms to learn patterns from data." },
            { type: "user", message: "Can you explain deep learning?" },
            { type: "bot", message: "Deep learning is a type of machine learning that uses neural networks with many layers to analyze data." },
            { type: "user", message: "What is reinforcement learning?" },
            { type: "bot", message: "Reinforcement learning is a type of machine learning where agents learn by interacting with an environment to maximize rewards." },
            { type: "user", message: "What is supervised learning?" },
            { type: "bot", message: "Supervised learning is a type of machine learning where models are trained on labeled data." },
            { type: "user", message: "What is unsupervised learning?" },
            { type: "bot", message: "Unsupervised learning is a type of machine learning where models find patterns in unlabeled data." },
            { type: "user", message: "What is natural language processing?" },
            { type: "bot", message: "Natural language processing (NLP) is a field of AI focused on enabling machines to understand and process human language." },
            { type: "user", message: "What is computer vision?" },
            { type: "bot", message: "Computer vision is a field of AI that enables machines to interpret and make decisions based on visual data." },
            { type: "user", message: "What is a neural network?" },
            { type: "bot", message: "A neural network is a series of algorithms that mimic the operations of a human brain to recognize relationships in data." },
            { type: "user", message: "What is a chatbot?" },
            { type: "bot", message: "A chatbot is an AI application designed to simulate conversation with human users." },
            { type: "user", message: "What is the Turing Test?" },
            { type: "bot", message: "The Turing Test is a measure of a machine's ability to exhibit intelligent behavior indistinguishable from a human." },
            ].map((chat, index) => (
            <div key={index} className={`my-2 flex ${chat.type === "user" ? "justify-end" : "justify-start"}`}>
                <div
                className={`px-4 py-2 rounded-lg text-sm ${
                    chat.type === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
                }`}
                >
                {chat.message}
                </div>
            </div>
            ))}
        </div>
        <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center">
            <GraphPrompter />
        </div>
    </div>)
}