import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface KnowledgeStoreState {
    topic: string,
    explanationBuffer: string,
}

interface KnowledgeStoreActions {
    setTopic: (topic: string) => void;
    setExplanationBuffer: (desc: string) => void;
}

const useKnowledgeStore = create(devtools<KnowledgeStoreState & KnowledgeStoreActions>((set) => ({
    topic: "",
    setTopic: (topic: string) => set({ topic: topic }),
    explanationBuffer: "",
    setExplanationBuffer: (desc: string) => set({ explanationBuffer: desc }),
}), {
    name: "knowledgeStore"
}))
  
export default useKnowledgeStore;