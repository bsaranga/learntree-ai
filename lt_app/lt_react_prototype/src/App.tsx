// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { ImperativePanelHandle, Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import useStore from "./store";
import Graph from "./components/Explore/Graph";
import GraphSubject from './GraphSubject';
import { useRef } from 'react';

function App() {
  const sha256 = new hashes.SHA256;
  console.log(sha256.hex('learntree'))

  const ref = useRef<ImperativePanelHandle>(null);
  const topic = useStore(({topic}) => topic);
  const field = useStore(({field}) => field);
  const setTopic = useStore(({setTopic}) => setTopic);
  const setField = useStore(({setField}) => setField);

  function collapseHandler() {
    const panel = ref.current;
    if (panel?.isCollapsed())
      panel.expand();
    else {
      console.log('got here')
      panel?.collapse();
    }
  }
  
  return (
    <div id="viewRoot" className="border-2 p-2 flex flex-col h-screen">
      <div className="flex gap-2">
        <input value={topic} onChange={e => setTopic(e.target.value)} className="border-2 h-7 rounded-md" placeholder="topic"/>
        <input value={field} onChange={e => setField(e.target.value)} className="border-2 h-7 rounded-md" placeholder="field"/>
        <button className="px-4 py-2 rounded-md" onClick={() => {
          GraphSubject.notify();
        }}>Go</button>
      </div>
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel id="graphContainer" className="__graphContainer bg-slate-500">
          <Graph/>
        </Panel>
        <PanelResizeHandle onDoubleClick={ collapseHandler } className="flex flex-col justify-center w-[5px] bg-slate-200 hover:bg-slate-500"/>
        <Panel ref={ref} collapsible={true} minSize={30} defaultSize={30}>
          <div className="bg-slate-500"></div>
        </Panel>
      </PanelGroup>
    </div>
  )
}

export default App
