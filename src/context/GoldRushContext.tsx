import { GOLDRUSH_API_KEY, GOLDRUSH_STREAM_URL, IS_GOLDRUSH_ACTIVE } from "../constants";
import { createHardenedClient } from "../lib/wsClient";
import type { ConnectionState } from "../types";
import type { Client } from "graphql-ws";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

interface GoldRushState {
    client: Client | null;
    status: ConnectionState;
}

const GoldRushContext = createContext<GoldRushState>({ client: null, status: "disconnected" });

/** Single, stable graphql-ws client for the whole app — created once. */
export function GoldRushProvider({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<ConnectionState>(IS_GOLDRUSH_ACTIVE ? "connecting" : "disconnected");
    const [client, setClient] = useState<Client | null>(null);
    const clientRef = useRef<Client | null>(null);

    useEffect(() => {
        if (!IS_GOLDRUSH_ACTIVE) return;
        const c = createHardenedClient({
            url: GOLDRUSH_STREAM_URL,
            apiKey: GOLDRUSH_API_KEY!,
            label: "GOLDRUSH",
            onConnected: () => setStatus("connected"),
            onClosed: () => setStatus("disconnected"),
            onError: () => setStatus("error"),
        });
        clientRef.current = c;
        setClient(c);
        return () => {
            void c.dispose();
            clientRef.current = null;
            setClient(null);
        };
    }, []);

    return <GoldRushContext.Provider value={{ client, status }}>{children}</GoldRushContext.Provider>;
}

export function useGoldRushClient(): GoldRushState {
    return useContext(GoldRushContext);
}
