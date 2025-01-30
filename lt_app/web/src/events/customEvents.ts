// Contains all the custom events that are used in the application

import { useEffect, useState } from "react"

// region INTENT_VALIDATION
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
// endregion

// region INTENT_VALIDATION_BUSY_EVENT
export const INTENT_VALIDATION_BUSY = 'intent-validation-busy'
export function intentValidationBusyEvent(busy: boolean) {
    return new CustomEvent(INTENT_VALIDATION_BUSY, {
        detail: {
            busy
        }
    })
}

export interface IntentValidationBusyState {
    busy: boolean
}

export function useIntentValidationBusyHook() {
    const [intent, setIntent] = useState<IntentValidationBusyState | null>(null)

    function intentValidationBusyHandler(e: Event) {
        const { busy } = ((e as CustomEvent).detail as IntentValidationBusyState)
        setIntent({ busy })
    }

    useEffect(() => {
        document.addEventListener(INTENT_VALIDATION_BUSY, intentValidationBusyHandler)
        return () => {
            document.removeEventListener(INTENT_VALIDATION_BUSY, intentValidationBusyHandler)
        }
    }, [])

    return intent
}
// endregion

// region SEED_CONCEPT_VALIDATION
export const SEED_CONCEPT_VALIDATION = 'seed-concept-validation'
export function seedConceptValidationEvent(validity: boolean) {
    return new CustomEvent(SEED_CONCEPT_VALIDATION, {
        detail: {
            validity,
        }
    })
}

export interface SeedConceptValidationState {
    validity: boolean
}

export function useSeedConceptValidationHook() {
    const [seedConcept, setSeedConcept] = useState<SeedConceptValidationState | null>(null)

    function seedConceptValidationHandler(e: Event) {
        const { validity } = ((e as CustomEvent).detail as SeedConceptValidationState)
        setSeedConcept({ validity })
    }

    useEffect(() => {
        document.addEventListener(SEED_CONCEPT_VALIDATION, seedConceptValidationHandler)
        return () => {
            document.removeEventListener(SEED_CONCEPT_VALIDATION, seedConceptValidationHandler)
        }
    }, [])

    return seedConcept
}
// endregion