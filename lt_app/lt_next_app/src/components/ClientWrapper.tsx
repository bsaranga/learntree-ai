"use client"

import { useLayoutEffect, useState } from "react"
import Spinner from "./Spinner";
import { attachSpinnerListener, detachSpinnerListeners } from "@/lib/clientUtils";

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
        <Spinner visible={spinner} message={spinnerMessage}/>
    )
}