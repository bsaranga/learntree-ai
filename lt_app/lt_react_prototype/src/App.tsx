import { useState } from "react"
import { v4 as uuidv4 } from 'uuid';
import { stringArrayParser } from "./parsers/topicParser";

function App() {
  const [topic, setTopic] = useState('atoms');
  const [field, setField] = useState('physics');

  async function getTopics(topic: string, field: string) {
    const response = await fetch('/gpt/topics/stream', {
      method: "POST",
      body: JSON.stringify({
      "input": {
        "topic": topic,
        "field": field
      }})
    })
  
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()
  
    for await (const topic of stringArrayParser(reader)) {
      console.log({id: uuidv4(), name: topic})
    }
    
    reader.releaseLock();
    console.log('Lock released...')
  }

  return (
    <div className="border-2 h-screen p-2">
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} className="border-2 h-7 rounded-md" placeholder="topic"/>
        <input value={field} onChange={e => setField(e.target.value)} className="border-2 h-7 rounded-md" placeholder="field"/>
        <button className="px-4 py-2 rounded-md" onClick={() => getTopics(topic, field)}>Go</button>
      </div>
    </div>
  )
}

export default App
