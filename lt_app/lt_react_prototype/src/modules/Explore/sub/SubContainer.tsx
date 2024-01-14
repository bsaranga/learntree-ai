import ContextMenu from "../../../components/UtilComponents/ContextMenu";
import useStore from "../../../store"

export default function SubContainer() {

    const contextMenuPos = useStore(state => ({ x: state.ctxX, y: state.ctxY }))
    const contextVisibility = useStore(state => state.showCtxMenu);
    const toggleCtxMenu = useStore(state => state.toggleCtxMenu);

    function handlePointerLeave() {
        console.log('pointer left');
        toggleCtxMenu();
    }

    return (
        contextVisibility &&
        <div onPointerLeave={handlePointerLeave} style={{top: contextMenuPos.y, left: contextMenuPos.x}} className="absolute z-10">
            <ContextMenu entries={[
                {displayName: 'Redefine', callback: () => console.log('Redefining...')},
                {displayName: 'Generate explanation', callback: () => console.log('Explaining...')},
                {displayName: 'Explain like I\'m 5', callback: () => console.log('ELI5...')},
                {displayName: 'Delete', type: 'warning', callback: () => console.log('Deleting node...')},
            ]} show={contextVisibility} toggleDisplayState={toggleCtxMenu} />
        </div>
    )
}