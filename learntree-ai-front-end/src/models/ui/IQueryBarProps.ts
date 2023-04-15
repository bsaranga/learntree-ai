import { ChangeEvent } from "react";

interface IQueryBarProps {
    conceptVal: string
    domainVal: string
    conceptHandler: (event: ChangeEvent<HTMLInputElement>) => void
    domainHandler: (event: ChangeEvent<HTMLInputElement>) => void
    payloadUpdateHandler: () => void
    clearHandler: () => void
}

export default IQueryBarProps;