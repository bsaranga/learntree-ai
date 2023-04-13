import { KeyboardEvent } from "react";

interface IQueryBarProps {
    conceptHandler: (event: KeyboardEvent) => void
    domainHandler: (event: KeyboardEvent) => void
    payloadUpdateHandler: () => void
    clearHandler: () => void
}

export default IQueryBarProps;