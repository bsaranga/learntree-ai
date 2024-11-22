"use client"

import client_config from "@/client_config";

interface ISpinner {
    visible: boolean,
    message?: string
}

function showSpinner(message: string) {
    document.dispatchEvent(new CustomEvent('onSpinner', { detail: {
        visible: true,
        message: message
    } as ISpinner }));
}

function hideSpinner() {
    document.dispatchEvent(new CustomEvent('onSpinner', { detail: {
        visible: false
    } as ISpinner}));
}

function attachSpinnerListener(callback: (event: CustomEventInit<ISpinner>) => void) {
    
    if ((window as any)["__spinner_listeners"] == null) {
        (window as any)["__spinner_listeners"] = [];
    }

    ((window as any)["__spinner_listeners"] as Array<any>).push(callback);
    document.addEventListener('onSpinner', callback);
}

function detachSpinnerListeners() {
    if ((window as any)["__spinner_listeners"] == null) {
        throw new Error("No spinner listeners attached");
    } else {
        ((window as any)["__spinner_listeners"] as Array<any>).forEach(callback => {
            document.removeEventListener('onSpinner', callback);
        });
    }
}

function neoFetchClient(url: string, options?: RequestInit): Promise<Response> {
    return fetch(`${client_config.base_url}${url}`, {
        ...options,
        credentials: 'include',
    });
}

export {
    showSpinner,
    hideSpinner,
    attachSpinnerListener,
    detachSpinnerListeners,
    neoFetchClient
}