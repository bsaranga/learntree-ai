// Contains all the custom events that are used in the application

import { useEffect, useState } from "react"

export const INTENT_VALIDATION = 'intent-validation'
export function intentValidationEvent(validity: boolean, reason: string|null) {
    return new CustomEvent(INTENT_VALIDATION, {
        detail: {
            validity,
            reason
        }
    })
}

export interface IntentValidationState {
    validity: boolean,
    reason: string|null
}

export function useIntentValidationHook() {
    const [intent, setIntent] = useState<IntentValidationState | null>(null)

    function intentValidationHandler(e: Event) {
        const { validity, reason } = ((e as CustomEvent).detail as IntentValidationState)
        setIntent({ validity, reason })
    }

    useEffect(() => {
        document.addEventListener(INTENT_VALIDATION, intentValidationHandler)
        return () => {
            document.removeEventListener(INTENT_VALIDATION, intentValidationHandler)
        }
    }, [])

    return intent
}