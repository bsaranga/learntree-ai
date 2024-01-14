import ContextMenu from "../../../components/UtilComponents/ContextMenu";
import useStore from "../../../store"

export default function SubContainer() {

    const contextMenuPos = useStore(state => ({ x: state.ctxX, y: state.ctxY }))
    const contextVisibility = useStore(state => state.showCtxMenu);
    const toggleCtxMenu = useStore(state => state.toggleCtxMenu);

    const activeLinkLabelVisibility = useStore(state => state.showActiveLinkDesc);
    const activeLinkDesc = useStore(state => state.tempLinkDescription);

    function handlePointerLeave() {
        console.log('pointer left');
        toggleCtxMenu();
    }

    return (
        <>
            {
                contextVisibility &&
                <div onPointerLeave={handlePointerLeave} style={{top: contextMenuPos.y, left: contextMenuPos.x}} className="absolute z-10">
                    <ContextMenu entries={[
                        {displayName: 'Redefine', callback: () => console.log('Redefining...')},
                        {displayName: 'Generate explanation', callback: () => console.log('Explaining...')},
                        {displayName: 'Explain like I\'m 5', callback: () => console.log('ELI5...')},
                        {displayName: 'Delete', type: 'warning', callback: () => console.log('Deleting node...')},
                    ]} show={contextVisibility} toggleDisplayState={toggleCtxMenu} />
                </div>
            }
            {
                (activeLinkLabelVisibility && activeLinkDesc != '') &&
                <div style={{top: contextMenuPos.y, left: contextMenuPos.x}} className="absolute z-10">
                    <div className="bg-white shadow-md p-4 rounded-md w-[400px]">{ activeLinkDesc }</div>
                </div>
            }
        </>
    )
}