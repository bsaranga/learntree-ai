'use client'

import { useStore } from 'zustand'

import { type ReactNode, createContext, useRef, useContext } from 'react'

import { createLTStore, type LearnTreeStore } from '@/state/store'

export type LearnTreeStoreApi = ReturnType<typeof createLTStore>

export const LearnTreeContext = createContext<LearnTreeStoreApi | undefined>(undefined)

export interface LearnTreeProviderProps {
    children: ReactNode
}

export const LearnTreeProvider = ({ children }: LearnTreeProviderProps) => {
    const storeRef = useRef<LearnTreeStoreApi | null>(null);
    
    if (!storeRef.current) {
        storeRef.current = createLTStore();
    }

    return (
        <LearnTreeContext.Provider value={storeRef.current}>
            {children}
        </LearnTreeContext.Provider>
    )
}

export const useLTStore = <T,>(
    selector: (store: LearnTreeStore) => T,
): T => {
    const store = useContext(LearnTreeContext);

    if (!store) {
        throw new Error('useLTStore must be used within a LearnTreeProvider');
    }

    return useStore(store, selector);
}