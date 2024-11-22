"use client"

import { useLayoutEffect, useState } from "react"
import SpinnerInfo from "./SpinnerInfo";
import { attachSpinnerListener, detachSpinnerListeners } from "@/helpers/clientUtils";

export default function ClientWrapper() {
    const [spinner, setSpinner] = useState(false);
    const [spinnerMessage, setSpinnerMessage] = useState("Loading");

    useLayoutEffect(() => {
        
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
        };
    }, []);

    return (
        <SpinnerInfo visible={spinner} message={spinnerMessage}/>
    )
}