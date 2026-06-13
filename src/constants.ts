// ── GoldRush Hyperliquid endpoints ──────────────────────────────────────────
//
// This demo features a single HIP-3 builder-deployed perp: the SpaceX pre-IPO
// market on the `xyz` DEX (coin key `xyz:SPCX`, quote token USDC). Every live
// surface is sourced from GoldRush first, with public Hyperliquid as a documented
// fallback so the scene never goes dark.
//
// Docs: https://goldrush.dev/docs/goldrush-hyperliquid/quickstart

const env = import.meta.env;

/** Public Hyperliquid Info API — used for the /info types GoldRush does not serve
 *  natively (candleSnapshot, l2Book, recentTrades, fundingHistory, perpDexs). */
export const HL_INFO_URL = "https://api.hyperliquid.xyz/info";

/** GoldRush Hyperliquid Info API — a byte-for-byte drop-in for the public /info
 *  API, for the types in GOLDRUSH_INFO_TYPES only. No rate limits, <150ms p50. */
export const GOLDRUSH_INFO_URL =
    (env.VITE_GOLDRUSH_INFO_URL as string | undefined) ?? "https://hypercore.goldrushdata.com/info";

/** The /info "type" values GoldRush serves natively. Anything else 400s there and
 *  must hit HL_INFO_URL. metaAndAssetCtxs accepts a `dex` param for HIP-3 markets. */
export const GOLDRUSH_INFO_TYPES: ReadonlySet<string> = new Set([
    "metaAndAssetCtxs",
    "spotMetaAndAssetCtxs",
    "outcomeMeta",
]);

/** GoldRush GraphQL streaming endpoint (real-time OHLCV candles). */
export const GOLDRUSH_STREAM_URL =
    (env.VITE_GOLDRUSH_STREAM_URL as string | undefined) ?? "wss://streaming.goldrushdata.com/graphql";

/** GoldRush L2 order-book WebSocket — drop-in for the public HL ws feed, no per-IP cap. */
export const GOLDRUSH_API_KEY = env.VITE_GOLDRUSH_API_KEY as string | undefined;
export const GOLDRUSH_L2_WS_URL = GOLDRUSH_API_KEY ? `wss://hypercore.goldrushdata.com/ws?key=${GOLDRUSH_API_KEY}` : "";

/** SCREAMING_SNAKE_CASE chain name used in all GoldRush streaming subscriptions. */
export const GOLDRUSH_CHAIN = (env.VITE_GOLDRUSH_CHAIN_NAME as string | undefined) ?? "HYPERCORE_MAINNET";

/** True when an API key is present — gates all GoldRush sources. */
export const IS_GOLDRUSH_ACTIVE = Boolean(GOLDRUSH_API_KEY);

// ── The featured market ─────────────────────────────────────────────────────
export const SPCX_DEX = (env.VITE_SPCX_DEX as string | undefined) ?? "xyz";
export const SPCX_SYMBOL = (env.VITE_SPCX_COIN as string | undefined) ?? "SPCX";
export const SPCX_QUOTE = (env.VITE_SPCX_QUOTE as string | undefined) ?? "USDC";

/** Full HL coin key, e.g. "xyz:SPCX". Used for l2Book / candleSnapshot / recentTrades. */
export const SPCX_COIN = `${SPCX_DEX}:${SPCX_SYMBOL}`;
/** GoldRush pair address for ohlcvCandlesForPair, e.g. "xyz:SPCX-USDC". */
export const SPCX_PAIR = `${SPCX_COIN}-${SPCX_QUOTE}`;

/** Display copy. */
export const SPCX_NAME = "SpaceX";
export const SPCX_TAGLINE = "Pre-IPO Perpetual · HIP-3 on Hyperliquid";
