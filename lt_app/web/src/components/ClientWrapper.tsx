"use client"

import { useLayoutEffect, useState } from "react"
import SpinnerInfo from "./SpinnerInfo";
import { attachSpinnerListener, detachSpinnerListeners } from "@/helpers/clientUtils";
import { initializeGraphState, removeGraphState } from "@/state/graphState";
import { initializeChatState, removeChatState } from "@/state/chatState";

export default function ClientWrapper() {
    const [spinner, setSpinner] = useState(false);
    const [spinnerMessage, setSpinnerMessage] = useState("Loading");

    useLayoutEffect(() => {
        
        // Initialize ephemeral states
        initializeGraphState();
        initializeChatState();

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
    }, []);

    return (
        <SpinnerInfo visible={spinner} message={spinnerMessage}/>
    )
}