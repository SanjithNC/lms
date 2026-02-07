/// <reference types="vite/client" />
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { LibraryManager } from '../domain/LibraryManager';
// import { LocalStorageAdapter } from '../infrastructure/LocalStorageAdapter';
import { IndexedDBAdapter } from '../infrastructure/IndexedDBAdapter';
// import { SupabaseAdapter } from '../infrastructure/SupabaseAdapter';

// 1. Create Singleton Instance with Persistence
const adapter = new IndexedDBAdapter();
// const adapter = new SupabaseAdapter(
//     import.meta.env.VITE_SUPABASE_URL,
//     import.meta.env.VITE_SUPABASE_ANON_KEY
// );
const managerInstance = new LibraryManager(adapter);

// 2. Create Context
const LibraryContext = createContext<LibraryManager>(managerInstance);

// 3. Provider Component
export const LibraryProvider = ({ children }: { children: ReactNode }) => {
    return (
        <LibraryContext.Provider value={managerInstance}>
            {children}
        </LibraryContext.Provider>
    );
};

// 4. Hook (Wait, we need reactivity.)
// Simple useLibrary gives the methods, but we need a useLibraryState to trigger re-renders?
// Or we can make a hook that subscribes.

export function useLibrary() {
    return useContext(LibraryContext);
}

/**
 * Hook to subscribe to Library changes.
 * Returns the manager instance, but forces component re-render on any change.
 */
export function useLibraryState() {
    const manager = useContext(LibraryContext);
    const [, setTick] = useState(0);

    useEffect(() => {
        const unsubscribe = manager.subscribe(() => {
            setTick(t => t + 1);
        });
        return unsubscribe;
    }, [manager]);

    return manager;
}
