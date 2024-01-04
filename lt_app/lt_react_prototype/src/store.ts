import { create } from 'zustand'

interface IState {
    topic: string,
    field: string,
    setTopic: (topic: string) => void,
    setField: (field: string) => void,
    clearAll: () => void,
}

const useStore = create<IState>((set) => ({
  topic: "atoms",
  field: "physics",
  setTopic: (topic) => set({ topic: topic }),
  setField: (field) => set({ field: field }),
  clearAll: () => set({ topic: '', field: '' })
}))

export default useStore;