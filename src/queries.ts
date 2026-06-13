// GoldRush Streaming GraphQL query builders (chain: HYPERCORE_MAINNET).
//
// On subscribe, ohlcvCandlesForPair backfills the full timeframe window (e.g. 25
// hourly candles for ONE_HOUR/ONE_DAY) in the first message, then streams the live
// bucket as it updates — history + live ticks from one subscription.

/** Map UI timeframe labels to GoldRush interval/timeframe enum values. */
export function ohlcvParamsForTimeframe(tf: string): { interval: string; timeframe: string } {
    switch (tf) {
        case "1s":
            return { interval: "ONE_SECOND", timeframe: "ONE_MINUTE" };
        case "5m":
            return { interval: "ONE_MINUTE", timeframe: "ONE_HOUR" };
        case "1h":
            return { interval: "ONE_HOUR", timeframe: "ONE_DAY" };
        case "D":
        default:
            return { interval: "ONE_HOUR", timeframe: "ONE_DAY" };
    }
}

/**
 * Per-pair OHLCV subscription. pair_address format: "xyz:SPCX-USDC".
 */
export function buildPairOHLCVQuery(chainName: string, pairAddress: string, tf: string): string {
    const { interval, timeframe } = ohlcvParamsForTimeframe(tf);
    return `
subscription {
  ohlcvCandlesForPair(
    chain_name: ${chainName}
    pair_addresses: ["${pairAddress}"]
    interval: ${interval}
    timeframe: ${timeframe}
  ) {
    timestamp
    open
    high
    low
    close
    volume
    volume_usd
  }
}`;
}
