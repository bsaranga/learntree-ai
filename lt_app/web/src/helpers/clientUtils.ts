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

function debounce<T extends (...args: any[]) => void>(func: T, delay: number): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout>;

    return (...args: Parameters<T>): void => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

function memoizeFn<T extends (...args: any[]) => any>(fn: T): T {
    const cache = new Map<string, ReturnType<T>>();

    return function (...args: Parameters<T>): ReturnType<T> {
        const key = JSON.stringify(args);
        if (cache.has(key)) {
            return cache.get(key) as ReturnType<T>;
        }

        const result = fn(...args);
        cache.set(key, result);
        return result;
    } as T;
}

function getRawImageData(src: string, callback: (data: Uint8ClampedArray<ArrayBufferLike>, width: number, height: number) => void): void {
    const img = new Image();
    img.crossOrigin = "anonymous";  // Enable CORS if possible
    img.src = src;

    img.onload = function () {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);

        try {
            const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
            if (!imageData) {
                throw new Error("Unable to get image data");
            }
            callback(imageData.data, imageData.width, imageData.height);
        } catch (e) {
            console.error("Failed to get image data:", e);
        }
    };

    img.onerror = function () {
        console.error("Error loading image:", src);
    };
}

export {
    showSpinner,
    hideSpinner,
    attachSpinnerListener,
    detachSpinnerListeners,
    neoFetchClient,
    debounce,
    memoizeFn,
    getRawImageData,
}