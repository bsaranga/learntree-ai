import { useEffect } from "react";
import Buttton from "../../../components/UtilComponents/Button";
import { createCustomEvent, publishEvent } from "../../../events/PubSub";
import useShellStore from "../../../stores/shellStore";

const graphSaveEvent = createCustomEvent('graph-save', {});
export { graphSaveEvent }

export default function GraphSaver({ autoSaveThreshold }: { autoSaveThreshold: number }) {
    
    const changeCount = useShellStore(s => s.graphChangeIteration);
    const savingInProgress = useShellStore(s => s.graphIsSaving);
    const markAsSaving = useShellStore(s => s.setGraphIsSaving);

    useEffect(() => {
        if (changeCount > autoSaveThreshold )
            triggerSave();
    }, [changeCount])
    
    const triggerSave = () => {
        publishEvent(graphSaveEvent);
        markAsSaving(true);
    }

    return (
        <Buttton disabled={changeCount == 0} onClick={triggerSave} busy={savingInProgress} busyText="Saving..." type="primary">Save</Buttton>
    );
}