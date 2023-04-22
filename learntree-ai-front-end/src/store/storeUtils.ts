/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Action {
    type: string
}

export interface ActionPayload<P = any> extends Action {
    payload: P
}