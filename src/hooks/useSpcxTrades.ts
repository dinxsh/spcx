import { SPCX_COIN } from "../constants";
import { hlPost } from "../lib/infoClient";
import type { DataSource, Trade } from "../types";
import { useEffect, useRef, useState } from "react";

// The GoldRush walletTxs firehose (wallet_addresses: []) does not deliver a
// public per-coin fill feed on this market, so the trade tape reads public-HL
// recentTrades (the documented fallback) — polled every 1.5s, deduped by tid.

interface HlTrade {
    coin: string;
    side: "B" | "A";
    px: string;
    sz: string;
    time: number;
    tid: number;
    hash: string;
}

const MAX = 40;
const POLL_MS = 3_000;

export function useSpcxTrades(): { trades: Trade[]; source: DataSource } {
    const [trades, setTrades] = useState<Trade[]>([]);
    const [source, setSource] = useState<DataSource>("idle");
    const seen = useRef<Set<number>>(new Set());

    useEffect(() => {
        let cancelled = false;

        async function tick() {
            try {
                const data = await hlPost<HlTrade[]>({ type: "recentTrades", coin: SPCX_COIN });
                if (cancelled || !Array.isArray(data)) return;
                const fresh: Trade[] = [];
                for (const t of data) {
                    if (seen.current.has(t.tid)) continue;
                    seen.current.add(t.tid);
                    fresh.push({
                        id: String(t.tid),
                        px: parseFloat(t.px),
                        sz: parseFloat(t.sz),
                        side: t.side,
                        time: t.time,
                        liquidation: false,
                    });
                }
                setSource("hl-public");
                if (fresh.length === 0) return;
                fresh.sort((a, b) => b.time - a.time);
                setTrades((prev) => [...fresh, ...prev].slice(0, MAX));
                // Keep the seen-set bounded.
                if (seen.current.size > 500) {
                    seen.current = new Set(Array.from(seen.current).slice(-300));
                }
            } catch {
                /* keep last good trades */
            }
        }

        void tick();
        const id = setInterval(() => void tick(), POLL_MS);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, []);

    return { trades, source };
}
