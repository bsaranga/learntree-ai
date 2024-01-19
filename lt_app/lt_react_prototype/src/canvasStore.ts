import { create } from "zustand";

interface Coords2D {
    x: number;
    y: number;
}

// set this state on zoom/pan using graph
interface ZoomPanState {
    x: number;
    y: number;
    scale: number;
}

type PanState = 'panning' | 'not-panning'

interface CanvasState {
    panState: PanState,
    lastPanCoord: Coords2D,
    relativePanCoord: Coords2D,
}

interface CanvasActions {
    setPanState: (panState: PanState) => void;
    setLastPanCoord: (x: number, y: number) => void
    setRelativePanCoord: (x: number, y: number) => void
}

function getRelativePanCoords(state: CanvasState, x: number, y: number): CanvasState | Partial<CanvasState> {

    if (state.panState == 'panning') {
        return {
            relativePanCoord: {
                x: x - state.lastPanCoord.x,
                y: y - state.lastPanCoord.y
            }
        }
    }
    
    return { relativePanCoord: { x: 0, y: 0 } }
}

const useCanvasStore = create<CanvasState & CanvasActions>((set) => ({
    panState: 'not-panning',
    setPanState: (panState: PanState) => set({ panState: panState }),

    lastPanCoord: {x: 0, y: 0},
    setLastPanCoord: (x: number, y: number) => set({ lastPanCoord: {x: x, y: y }}),

    relativePanCoord: {x: 0, y: 0},
    setRelativePanCoord: (x: number, y: number) => set(state => getRelativePanCoords(state, x, y))
  }))

function usePanStateSetter(): (panState: PanState, lastPanCoord: Coords2D) => void {
    const __setPanState = useCanvasStore(state => state.setPanState);
    const __setLastPanCoord = useCanvasStore(state => state.setLastPanCoord);

    function setPanState(panState: PanState, lastPanCoord: Coords2D): void {
        __setPanState(panState);
        __setLastPanCoord(lastPanCoord.x, lastPanCoord.y);
    }

    return setPanState
}
  
export default useCanvasStore;
export { usePanStateSetter }