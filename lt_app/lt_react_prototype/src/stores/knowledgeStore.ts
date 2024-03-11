import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { ITransformedChunk } from "../parsers/transformers";

type TextSectionType = 'div' | 'br' | 'eqn' | 'exp';

interface TextSection {
    type: TextSectionType,
    value: string
}

interface KnowledgeStoreState {
    topic: string,
    explanationBuffer: string,
    sectionIndex: number,
    explanationSections: TextSection[],
}

interface KnowledgeStoreActions {
    setTopic: (topic: string) => void;
    setExplanationBuffer: (desc: string) => void;
    setNewExplanationSection: (type: TextSectionType) => void;
    setExplanationSection: (chunk: ITransformedChunk) => void;
    resetExplanationSections: () => void;
}

const useKnowledgeStore = create(devtools<KnowledgeStoreState & KnowledgeStoreActions>((set) => ({
    topic: "",
    setTopic: (topic: string) => set({ topic: topic }),
    explanationBuffer: "",
    setExplanationBuffer: (desc: string) => set({ explanationBuffer: desc }),

    sectionIndex: 0,
    explanationSections: [{ type: 'div', value: ''}],
    setExplanationSection: (chunk: ITransformedChunk) => {
        return set((state) => {
            const explnSect = state.explanationSections;
            
            if (chunk.type === 'newline')
                explnSect[state.sectionIndex].type = "br";
            if (chunk.type === 'plaintext')
                explnSect[state.sectionIndex].type = "div";

            explnSect[state.sectionIndex].value += chunk.value;
            return { explanationSections: explnSect }
        })
    },
    setNewExplanationSection: (type: TextSectionType) => {
        return set((state) => {
            const explnSect = state.explanationSections;
            explnSect.push({ type: type, value: '' });
            return { explanationSections: explnSect, sectionIndex: state.sectionIndex + 1 }
        })
    },
    resetExplanationSections: () => set({ explanationSections: [{ type: 'div', value: ''}], sectionIndex: 0 }),
}), {
    name: "knowledgeStore"
}))
  
export default useKnowledgeStore;