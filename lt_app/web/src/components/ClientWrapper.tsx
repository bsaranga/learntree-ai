"use client"

import SpinnerInfo from "./SpinnerInfo";
import { useLTStore } from "@/state/provider";
import { useLayoutEffect, useState } from "react"
import { getSession } from "@/actions/sessionActions";
import { initializeChatState, removeChatState } from "@/state/chatState";
import { initializeGraphState, removeGraphState } from "@/state/graphState";
import { attachSpinnerListener, detachSpinnerListeners } from "@/helpers/clientUtils";

export default function ClientWrapper() {
    const [spinner, setSpinner] = useState(false);
    const [spinnerMessage, setSpinnerMessage] = useState("Loading");
    const { setClientId } = useLTStore(state => state);

    useLayoutEffect(() => {
        
        // Initialize ephemeral states
        initializeGraphState();
        initializeChatState();

        getSession().then((session) => {
            const { id } = session;
            if (id) {
                setClientId(id);
            }
        }).catch((error) => {
            console.error("Error fetching session:", error);
        });

        attachSpinnerListener(event => {
            const evObj = event.detail;
            if (evObj) {
                setSpinner(evObj.visible);
                if (evObj.message) {
                    setSpinnerMessage(evObj.message);
                }
            }
        });

        // cleanup
        return () => {
            detachSpinnerListeners();
            removeGraphState();
            removeChatState();
        };
    }, [setClientId]);

    return (
        <SpinnerInfo visible={spinner} message={spinnerMessage}/>
    )
}