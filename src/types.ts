export type ConnectionState = "disconnected" | "connecting" | "connected" | "error";

/** OHLCV candle shape consumed by the LightweightChart component. */
export interface OHLCVCandle {
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    volume_usd?: number;
    quote_rate_usd?: number;
}

/** Where the live data is currently coming from — surfaced in the status pill. */
export type DataSource = "goldrush" | "hl-public" | "demo" | "idle";

/** Snapshot of the featured market, assembled from metaAndAssetCtxs (dex-scoped). */
export interface SpcxMeta {
    coin: string;
    markPx: number;
    oraclePx: number;
    midPx: number;
    prevDayPx: number;
    change24h: number; // fraction, e.g. -0.0022
    change24hAbs: number;
    volume24h: number; // USD notional
    openInterest: number; // USD notional (contracts × markPx)
    oiCap: number; // USD notional cap, 0 if unknown
    fundingRate: number; // hourly rate
    premiumBps: number; // (mark - oracle) / oracle * 1e4
    predictedFundingRate: number; // basis-derived 8h prediction
    spreadBps: number; // from impactPxs
    maxLeverage: number;
    source: DataSource;
    loading: boolean;
    error: string | null;
}

export interface L2Level {
    px: number;
    sz: number;
}

export interface L2Book {
    coin: string;
    bids: L2Level[];
    asks: L2Level[];
    time: number;
    source: DataSource;
}

export interface Trade {
    id: string;
    px: number;
    sz: number;
    side: "B" | "A"; // buy / sell (aggressor)
    time: number;
    liquidation: boolean;
}
