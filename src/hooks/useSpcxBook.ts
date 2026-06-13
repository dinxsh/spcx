import { IS_GOLDRUSH_ACTIVE, SPCX_COIN } from "../constants";
import { hlPost } from "../lib/infoClient";
import { l2BookStore } from "../stream/l2BookSocket";
import type { L2Book } from "../types";
import { useEffect, useRef, useState } from "react";

interface RawLevel {
    px: string;
    sz: string;
}
interface HlL2 {
    coin: string;
    time: number;
    levels: [RawLevel[], RawLevel[]];
}

/**
 * Live L2 order book. Primary source is the GoldRush L2 WebSocket (full snapshots);
 * if it produces nothing within a few seconds, a public-HL l2Book poller takes over.
 */
export function useSpcxBook(): L2Book | null {
    const [book, setBook] = useState<L2Book | null>(null);
    const lastWsRef = useRef<number>(0);

    useEffect(() => {
        let cancelled = false;

        const unsub = l2BookStore.subscribe(SPCX_COIN, (b) => {
            if (cancelled) return;
            lastWsRef.current = Date.now();
            setBook(b);
        });

        async function pollFallback() {
            if (cancelled) return;
            if (Date.now() - lastWsRef.current < 6000) return; // WS is alive
            try {
                const data = await hlPost<HlL2>({ type: "l2Book", coin: SPCX_COIN });
                if (cancelled || !data?.levels) return;
                if (Date.now() - lastWsRef.current < 6000) return;
                setBook({
                    coin: SPCX_COIN,
                    time: data.time ?? Date.now(),
                    bids: data.levels[0].map((l) => ({ px: parseFloat(l.px), sz: parseFloat(l.sz) })),
                    asks: data.levels[1].map((l) => ({ px: parseFloat(l.px), sz: parseFloat(l.sz) })),
                    source: "hl-public",
                });
            } catch {
                /* keep last good book */
            }
        }

        // If GoldRush isn't active at all, start the fallback immediately; otherwise
        // wait long enough for the L2 WS to deliver its first snapshot so we never
        // hit public HL while GoldRush is healthy.
        const firstDelay = IS_GOLDRUSH_ACTIVE ? 6500 : 0;
        const fbTimer = setTimeout(() => void pollFallback(), firstDelay);
        const fbInterval = setInterval(() => void pollFallback(), 4000);

        return () => {
            cancelled = true;
            unsub();
            clearTimeout(fbTimer);
            clearInterval(fbInterval);
        };
    }, []);

    return book;
}
