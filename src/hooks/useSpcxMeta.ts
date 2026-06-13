import { SPCX_COIN, SPCX_DEX, SPCX_SYMBOL } from "../constants";
import { hlPost, infoPost } from "../lib/infoClient";
import type { SpcxMeta } from "../types";
import { useEffect, useRef, useState } from "react";

// metaAndAssetCtxs(dex) is GoldRush-native and cheap for a single dex, so we poll it
// every 5s. perpDexs (for the OI cap) is NOT a GoldRush type — fetched once from
// public HL since the cap changes rarely.

interface HlAsset {
    name: string;
    maxLeverage: number;
}
interface HlAssetCtx {
    funding: string;
    openInterest: string;
    prevDayPx: string;
    dayNtlVlm: string;
    markPx: string;
    midPx: string | null;
    oraclePx: string;
    impactPxs: [string, string] | null;
}
interface HlDexInfo {
    name: string;
    assetToStreamingOiCap?: [string, string][];
}

const POLL_MS = 5_000;

const EMPTY: SpcxMeta = {
    coin: SPCX_COIN,
    markPx: 0,
    oraclePx: 0,
    midPx: 0,
    prevDayPx: 0,
    change24h: 0,
    change24hAbs: 0,
    volume24h: 0,
    openInterest: 0,
    oiCap: 0,
    fundingRate: 0,
    premiumBps: 0,
    predictedFundingRate: 0,
    spreadBps: 0,
    maxLeverage: 0,
    source: "idle",
    loading: true,
    error: null,
};

export function useSpcxMeta(): SpcxMeta {
    const [meta, setMeta] = useState<SpcxMeta>(EMPTY);
    const oiCapRef = useRef<number>(0);

    useEffect(() => {
        let cancelled = false;

        // OI cap — one-shot from public HL perpDexs.
        void hlPost<(null | HlDexInfo)[]>({ type: "perpDexs" })
            .then((dexes) => {
                const dex = dexes.find((d) => d?.name === SPCX_DEX);
                const cap = dex?.assetToStreamingOiCap?.find(([k]) => k === SPCX_SYMBOL)?.[1];
                if (cap) oiCapRef.current = parseFloat(cap);
            })
            .catch(() => {});

        async function tick() {
            try {
                const { data, viaGoldRush } = await infoPost<[{ universe: HlAsset[] }, HlAssetCtx[]]>({
                    type: "metaAndAssetCtxs",
                    dex: SPCX_DEX,
                });
                const [m, ctxs] = data;
                const idx = m.universe.findIndex((a) => a.name === SPCX_COIN || a.name === SPCX_SYMBOL);
                if (idx < 0) {
                    if (!cancelled)
                        setMeta((p) => ({ ...p, loading: false, error: `${SPCX_COIN} not found in ${SPCX_DEX} dex` }));
                    return;
                }
                const asset = m.universe[idx]!;
                const ctx = ctxs[idx]!;

                const markPx = parseFloat(ctx.markPx) || 0;
                const oraclePx = parseFloat(ctx.oraclePx) || markPx;
                const prevDayPx = parseFloat(ctx.prevDayPx) || 0;
                const midPx = ctx.midPx ? parseFloat(ctx.midPx) : (markPx + oraclePx) / 2;

                // Spread (bps) from impactPxs — the $-notional bid/ask fill prices.
                let spreadBps = 0;
                if (ctx.impactPxs?.[0] && ctx.impactPxs[1]) {
                    const bid = parseFloat(ctx.impactPxs[0]);
                    const ask = parseFloat(ctx.impactPxs[1]);
                    const mid = (bid + ask) / 2;
                    if (mid > 0) spreadBps = ((ask - bid) / mid) * 10000;
                }

                const premiumBps = oraclePx > 0 ? ((markPx - oraclePx) / oraclePx) * 10000 : 0;
                const predictedFundingRate =
                    oraclePx > 0 ? Math.max(-0.05, Math.min(0.05, (markPx - oraclePx) / oraclePx)) : 0;

                const oi = (parseFloat(ctx.openInterest) || 0) * markPx;
                if (oi > oiCapRef.current) oiCapRef.current = Math.max(oiCapRef.current, oi);

                if (cancelled) return;
                setMeta({
                    coin: SPCX_COIN,
                    markPx,
                    oraclePx,
                    midPx,
                    prevDayPx,
                    change24h: prevDayPx > 0 ? (markPx - prevDayPx) / prevDayPx : 0,
                    change24hAbs: prevDayPx > 0 ? markPx - prevDayPx : 0,
                    volume24h: parseFloat(ctx.dayNtlVlm) || 0,
                    openInterest: oi,
                    oiCap: oiCapRef.current,
                    fundingRate: parseFloat(ctx.funding) || 0,
                    premiumBps,
                    predictedFundingRate,
                    spreadBps,
                    maxLeverage: asset.maxLeverage || 0,
                    source: viaGoldRush ? "goldrush" : "hl-public",
                    loading: false,
                    error: null,
                });
            } catch (e) {
                if (!cancelled) setMeta((p) => ({ ...p, loading: false, error: String(e) }));
            }
        }

        void tick();
        const id = setInterval(() => void tick(), POLL_MS);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, []);

    return meta;
}
