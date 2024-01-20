import ContextMenu from "../../../components/UtilComponents/ContextMenu";
import DescriptionCard from "../../../components/UtilComponents/DescriptionCard";
import Draggable from "../../../components/UtilComponents/Draggable";
import { contextMenuActionTypes, onContextMenuAction } from "../../../events";
import { createCustomEvent, publishEvent } from "../../../pubSub";
import useStore from "../../../store"

export default function SubContainer() {
    const contextMenuPos = useStore(state => ({ x: state.ctxX, y: state.ctxY }))
    const contextVisibility = useStore(state => state.showCtxMenu);
    const toggleCtxMenu = useStore(state => state.toggleCtxMenu);

    const activeLinkLabelVisibility = useStore(state => state.linkCardVisibility);
    const linkRelationTitle = useStore(state => state.linkCardTitle);
    const activeLinkDesc = useStore(state => state.linkCardDescription);
    const toggleActiveLinkDescVisibility = useStore(state => state.toggleLinkCardVisibility);
	const setTempLinkDescription = useStore(state => state.setLinkCardDescription);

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
                        { displayName: 'Define', callback: () => publishEvent(createCustomEvent(onContextMenuAction, contextMenuActionTypes().define)) },
                        { displayName: 'Generate explanation', callback: () => publishEvent(createCustomEvent(onContextMenuAction, contextMenuActionTypes().explain)) },
                        { displayName: 'Explain like I\'m 5', callback: () => publishEvent(createCustomEvent(onContextMenuAction, contextMenuActionTypes().eli5)) },
                        { displayName: 'Delete', type: 'warning', callback: () => publishEvent(createCustomEvent(onContextMenuAction, contextMenuActionTypes().delete)) },
                    ]} show={contextVisibility} toggleDisplayState={toggleCtxMenu} />
                </div>
            }
            {
                (activeLinkLabelVisibility && activeLinkDesc != '' && linkRelationTitle.source != '' && linkRelationTitle.target != '') &&
                <Draggable relativeParent={true} parentName="__graphContainer" initialPos={{ x: contextMenuPos.x, y: contextMenuPos.y }}>
                    <DescriptionCard source={linkRelationTitle.source} target={linkRelationTitle.target} description={activeLinkDesc} toggleVisibility={() => {
                        toggleActiveLinkDescVisibility();
                        setTempLinkDescription('');
                        publishEvent(createCustomEvent<boolean>('descriptionClosed', true))
                    }} />
                </Draggable>
            }
        </>
    )
}