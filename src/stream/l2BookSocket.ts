import { GOLDRUSH_L2_WS_URL, IS_GOLDRUSH_ACTIVE } from "../constants";
import type { L2Book } from "../types";

// GoldRush Hyperliquid L2 order book WebSocket — drop-in for the public HL feed but
// with no per-IP cap and full self-healing snapshots. Each message carries the
// complete book for one coin, so there's no diff/sequence bookkeeping.
// Docs: https://goldrush.dev/docs/goldrush-hyperliquid/websocket-api/l2-order-book-diff

interface RawLevel {
    px: string;
    sz: string;
    n: number;
}

type Listener = (book: L2Book) => void;

/**
 * Singleton store: one shared socket, ref-counted per-coin subscriptions. The socket
 * connects on first subscription, resubscribes on reconnect, and tears down when the
 * last listener leaves. Returns whether it is currently connected (for source labels).
 */
class L2BookStore {
    private ws: WebSocket | null = null;
    private connected = false;
    private readonly listeners = new Map<string, Set<Listener>>();
    private readonly refCount = new Map<string, number>();
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private backoff = 1000;

    isConnected(): boolean {
        return this.connected;
    }

    private connect(): void {
        if (!GOLDRUSH_L2_WS_URL || this.ws) return;
        const ws = new WebSocket(GOLDRUSH_L2_WS_URL);
        this.ws = ws;

        ws.onopen = () => {
            this.connected = true;
            this.backoff = 1000;
            for (const coin of this.refCount.keys()) this.send("subscribe", coin);
        };

        ws.onmessage = (e: MessageEvent) => {
            let msg: { channel?: string; data?: { coin?: string; time?: number; levels?: [RawLevel[], RawLevel[]] } };
            try {
                msg = JSON.parse(e.data as string);
            } catch {
                return;
            }
            if (msg.channel !== "l2Book" || !msg.data?.coin || !msg.data.levels) return;
            const { coin, time, levels } = msg.data;
            const book: L2Book = {
                coin,
                time: time ?? 0,
                bids: levels[0].map((l) => ({ px: parseFloat(l.px), sz: parseFloat(l.sz) })),
                asks: levels[1].map((l) => ({ px: parseFloat(l.px), sz: parseFloat(l.sz) })),
                source: "goldrush",
            };
            const ls = this.listeners.get(coin);
            if (ls) for (const fn of ls) fn(book);
        };

        ws.onclose = () => {
            this.connected = false;
            this.ws = null;
            if (this.refCount.size > 0 && this.reconnectTimer === null) {
                this.reconnectTimer = setTimeout(() => {
                    this.reconnectTimer = null;
                    this.connect();
                }, this.backoff);
                this.backoff = Math.min(this.backoff * 2, 15000);
            }
        };

        ws.onerror = () => {
            // onclose handles reconnect.
        };
    }

    private send(method: "subscribe" | "unsubscribe", coin: string): void {
        if (this.ws && this.connected) {
            this.ws.send(JSON.stringify({ method, subscription: { type: "l2Book", coin } }));
        }
    }

    subscribe(coin: string, fn: Listener): () => void {
        if (!IS_GOLDRUSH_ACTIVE || !GOLDRUSH_L2_WS_URL) return () => {};

        let set = this.listeners.get(coin);
        if (!set) {
            set = new Set();
            this.listeners.set(coin, set);
        }
        set.add(fn);

        const next = (this.refCount.get(coin) ?? 0) + 1;
        this.refCount.set(coin, next);
        if (next === 1) {
            this.connect();
            this.send("subscribe", coin);
        }

        return () => {
            const s = this.listeners.get(coin);
            if (s) {
                s.delete(fn);
                if (s.size === 0) this.listeners.delete(coin);
            }
            const count = (this.refCount.get(coin) ?? 1) - 1;
            if (count <= 0) {
                this.refCount.delete(coin);
                this.send("unsubscribe", coin);
            } else {
                this.refCount.set(coin, count);
            }
        };
    }
}

export const l2BookStore = new L2BookStore();
