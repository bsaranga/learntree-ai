// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import useStore from "./store";
import Graph from "./components/Explore/Graph";
import appGraphLinker from './componentLinkers';

function App() {
  const sha256 = new hashes.SHA256;
  console.log(sha256.hex('learntree'))

  console.log('rendered...')

  const topic = useStore(({topic}) => topic);
  const field = useStore(({field}) => field);
  const setTopic = useStore(({setTopic}) => setTopic);
  const setField = useStore(({setField}) => setField);
  
  return (
    <div id="viewRoot" className="border-2 p-2 flex flex-col h-screen">
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} className="border-2 h-7 rounded-md" placeholder="topic"/>
        <input value={field} onChange={e => setField(e.target.value)} className="border-2 h-7 rounded-md" placeholder="field"/>
        <button className="px-4 py-2 rounded-md" onClick={() => {
          appGraphLinker.callBack();
        }}>Go</button>
      </div>
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel id="graphContainer" className="__graphContainer bg-slate-500">
          <Graph/>
        </Panel>
        <PanelResizeHandle className="w-[5px] bg-slate-200"/>
        <Panel minSize={30} defaultSize={30}>
          <div className="bg-slate-500"></div>
        </Panel>
      </PanelGroup>
    </div>
  )
}

export default App
