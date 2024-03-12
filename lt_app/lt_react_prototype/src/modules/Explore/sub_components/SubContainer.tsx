import ContextMenu from "../../../components/UtilComponents/ContextMenu";
import DescriptionCard from "../../../components/UtilComponents/DescriptionCard";
import Draggable from "../../../components/UtilComponents/Draggable";
import { publishEvent } from "../../../events/PubSub";
import useStore from "../../../stores/store"
import useKnowledgeStore from "../../../stores/knowledgeStore";
import { defineCtxMenuAction, deleteCtxMenuAction, descriptionClosed, eli5CtxMenuAction, explainCtxMenuAction } from "../../../events/TypedEvents";

export default function SubContainer() {
    const contextMenuPos = useStore(state => ({ x: state.ctxX, y: state.ctxY }))
    const contextVisibility = useStore(state => state.showCtxMenu);
    const toggleCtxMenu = useStore(state => state.toggleCtxMenu);

    // API State
    const isStreaming = useStore(state => state.streaming);

    // Link labels
    const activeLinkLabelVisibility = useStore(state => state.linkCardVisibility);
    const linkRelationTitle = useStore(state => state.linkCardTitle);
    const activeLinkDesc = useStore(state => state.linkCardDescription);
    const toggleActiveLinkDescVisibility = useStore(state => state.toggleLinkCardVisibility);
	const setTempLinkDescription = useStore(state => state.setLinkCardDescription);

    const nodeDefVisibility = useStore(state => state.nodeCardVisibility);
    const nodeCardTitle = useStore(state => state.nodeCardTitle);
    const nodeCardDescription = useStore(state => state.nodeCardDescription);
    const setNodeCardVisibility = useStore(state => state.setNodeCardVisibility)
    const setNodeCardDescription = useStore(state => state.setNodeCardDescription);

    // Knowledge Store
    const resetExplanationSections = useKnowledgeStore(state => state.resetExplanationSections);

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
                        { displayName: 'Define', callback: () => publishEvent(defineCtxMenuAction)},
                        { displayName: 'Explain', callback: () => {
                            resetExplanationSections();
                            publishEvent(explainCtxMenuAction)
                        }},
                        { displayName: 'Explain like I\'m 5', callback: () => publishEvent(eli5CtxMenuAction) },
                        { displayName: 'Delete', type: 'warning', callback: () => publishEvent(deleteCtxMenuAction) },
                    ]} show={contextVisibility} toggleDisplayState={toggleCtxMenu} />
                </div>
            }
            {
                (activeLinkLabelVisibility && linkRelationTitle.source != '' && linkRelationTitle.target != '') &&
                <Draggable busy={isStreaming} relativeParent={true} parentName="__graphContainer" initialPos={{ x: contextMenuPos.x, y: contextMenuPos.y }}>
                    <DescriptionCard source={linkRelationTitle.source} target={linkRelationTitle.target} description={activeLinkDesc} toggleVisibility={() => {
                        toggleActiveLinkDescVisibility();
                        setTempLinkDescription('');
                        publishEvent(descriptionClosed)
                    }} />
                </Draggable>
            }
            {
                (nodeDefVisibility && nodeCardTitle != '') &&
                <Draggable busy={isStreaming} relativeParent={true} parentName="__graphContainer" initialPos={{ x: contextMenuPos.x, y: contextMenuPos.y }}>
                    <DescriptionCard source={nodeCardTitle} target={''} description={nodeCardDescription} toggleVisibility={() => {
                        setNodeCardVisibility(false);
                        setNodeCardDescription('');
                        publishEvent(descriptionClosed)
                    }} />
                </Draggable>
            }
        </>
    )
}