import { GOLDRUSH_CHAIN, IS_GOLDRUSH_ACTIVE, SPCX_COIN, SPCX_PAIR } from "../constants";
import { useGoldRushClient } from "../context/GoldRushContext";
import { hlPost } from "../lib/infoClient";
import { buildPairOHLCVQuery } from "../queries";
import type { DataSource, OHLCVCandle } from "../types";
import { useEffect, useRef, useState } from "react";

export type Timeframe = "1s" | "5m" | "1h" | "D";

interface CandlesResult {
    candles: OHLCVCandle[];
    source: DataSource;
}

interface RawCandle {
    timestamp?: string;
    open?: number | string;
    high?: number | string;
    low?: number | string;
    close?: number | string;
    volume?: number | string;
    volume_usd?: number | string;
}

interface HlCandle {
    t: number;
    o: string;
    c: string;
    h: string;
    l: string;
    v: string;
}

const HL_INTERVAL: Record<Timeframe, string> = { "1s": "1m", "5m": "5m", "1h": "1h", D: "1h" };
const HL_WINDOW_MS: Record<Timeframe, number> = {
    "1s": 60 * 60 * 1000,
    "5m": 12 * 60 * 60 * 1000,
    "1h": 25 * 60 * 60 * 1000,
    D: 25 * 60 * 60 * 1000,
};

/**
 * Live OHLCV for the featured pair. Primary source is the GoldRush streaming
 * subscription (ohlcvCandlesForPair) which backfills the window then streams the
 * live bucket. If streaming yields no data within a few seconds (no key / dead
 * stream), a public-HL candleSnapshot poller takes over so the chart is never blank.
 */
export function useSpcxCandles(tf: Timeframe): CandlesResult {
    const { client } = useGoldRushClient();
    const [candles, setCandles] = useState<OHLCVCandle[]>([]);
    const [source, setSource] = useState<DataSource>("idle");
    const bufRef = useRef<Map<string, OHLCVCandle>>(new Map());
    const lastStreamRef = useRef<number>(0);

    useEffect(() => {
        bufRef.current = new Map();
        setCandles([]);
        lastStreamRef.current = 0;
        let cancelled = false;

        const flush = () => {
            if (cancelled) return;
            const arr = Array.from(bufRef.current.values()).sort(
                (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
            );
            setCandles(arr);
        };

        // ── Primary: GoldRush streaming ──────────────────────────────────────
        let unsub: (() => void) | undefined;
        if (IS_GOLDRUSH_ACTIVE && client) {
            const query = buildPairOHLCVQuery(GOLDRUSH_CHAIN, SPCX_PAIR, tf);
            unsub = client.subscribe(
                { query },
                {
                    next(data: unknown) {
                        const raw = (data as { data?: { ohlcvCandlesForPair?: unknown } })?.data?.ohlcvCandlesForPair;
                        if (!raw) return;
                        const list = (Array.isArray(raw) ? raw : [raw]) as RawCandle[];
                        for (const c of list) {
                            if (!c.timestamp) continue;
                            bufRef.current.set(c.timestamp, {
                                timestamp: c.timestamp,
                                open: Number(c.open ?? 0),
                                high: Number(c.high ?? c.open ?? 0),
                                low: Number(c.low ?? c.open ?? 0),
                                close: Number(c.close ?? 0),
                                volume: Number(c.volume ?? 0),
                                volume_usd: Number(c.volume_usd ?? 0),
                            });
                        }
                        lastStreamRef.current = Date.now();
                        if (!cancelled) setSource("goldrush");
                        flush();
                    },
                    error() {},
                    complete() {},
                }
            );
        }

        // ── Fallback: public-HL candleSnapshot (only when streaming is silent) ─
        async function pollFallback() {
            if (cancelled) return;
            if (Date.now() - lastStreamRef.current < 6000) return; // streaming is alive
            try {
                const now = Date.now();
                const data = await hlPost<HlCandle[]>({
                    type: "candleSnapshot",
                    req: {
                        coin: SPCX_COIN,
                        interval: HL_INTERVAL[tf],
                        startTime: now - HL_WINDOW_MS[tf],
                        endTime: now,
                    },
                });
                if (cancelled || !Array.isArray(data)) return;
                if (Date.now() - lastStreamRef.current < 6000) return; // stream beat us to it
                bufRef.current = new Map();
                for (const c of data) {
                    const iso = new Date(c.t).toISOString();
                    bufRef.current.set(iso, {
                        timestamp: iso,
                        open: parseFloat(c.o),
                        high: parseFloat(c.h),
                        low: parseFloat(c.l),
                        close: parseFloat(c.c),
                        volume: parseFloat(c.v),
                        volume_usd: parseFloat(c.v) * parseFloat(c.c),
                    });
                }
                setSource("hl-public");
                flush();
            } catch {
                /* keep last good data */
            }
        }

        const fbTimer = setTimeout(() => void pollFallback(), IS_GOLDRUSH_ACTIVE ? 8000 : 500);
        const fbInterval = setInterval(() => void pollFallback(), 12_000);

        return () => {
            cancelled = true;
            unsub?.();
            clearTimeout(fbTimer);
            clearInterval(fbInterval);
        };
    }, [client, tf]);

    return { candles, source };
}
