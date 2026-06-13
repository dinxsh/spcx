/**
 * createHardenedClient — shared graphql-ws factory for the GoldRush streaming hook.
 * Exponential backoff (1s → 15s, 10 retries) + connection lifecycle callbacks.
 */
import { createClient, type Client } from "graphql-ws";

const MAX_RETRIES = 10;
const BASE_MS = 1_000;
const CAP_MS = 15_000;

function backoffMs(attempt: number): number {
    return Math.min(BASE_MS * Math.pow(2, attempt), CAP_MS);
}

export interface HardenedClientOptions {
    url: string;
    apiKey: string;
    label: string;
    onConnected?: () => void;
    onClosed?: () => void;
    onError?: (err: unknown) => void;
}

export function createHardenedClient({
    url,
    apiKey,
    label,
    onConnected,
    onClosed,
    onError,
}: HardenedClientOptions): Client {
    return createClient({
        url,
        connectionParams: { GOLDRUSH_API_KEY: apiKey },
        lazy: false,
        keepAlive: 15_000,
        retryAttempts: MAX_RETRIES,
        shouldRetry: () => true,
        retryWait: async (attempt) => {
            await new Promise<void>((resolve) => setTimeout(resolve, backoffMs(attempt)));
        },
        on: {
            connected: () => {
                // eslint-disable-next-line no-console
                console.log(`[${label}] WS connected`);
                onConnected?.();
            },
            closed: (event) => {
                const ev = event as Partial<CloseEvent>;
                // eslint-disable-next-line no-console
                console.warn(`[${label}] WS closed — code: ${ev?.code ?? "?"}, reason: "${ev?.reason || "(none)"}"`);
                onClosed?.();
            },
            error: (err: unknown) => {
                // eslint-disable-next-line no-console
                console.error(`[${label}] WS error`, err);
                onError?.(err);
            },
        },
    });
}
