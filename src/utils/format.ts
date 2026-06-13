/** Compact USD: $1.2M, $81.9M, $1.30B. */
export function formatUSD(n: number): string {
    if (!isFinite(n)) return "—";
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    return `${sign}$${abs.toFixed(0)}`;
}

/** Price with 2 decimals + thousands separators. */
export function formatPrice(n: number): string {
    if (!isFinite(n)) return "—";
    return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Signed percent from a fraction (e.g. -0.0022 → "-0.22%"). */
export function formatPct(frac: number, digits = 2): string {
    if (!isFinite(frac)) return "—";
    const sign = frac > 0 ? "+" : "";
    return `${sign}${(frac * 100).toFixed(digits)}%`;
}

/** Signed basis-points (e.g. 5.4 → "+5.4 bps"). */
export function formatBps(bps: number): string {
    if (!isFinite(bps)) return "—";
    const sign = bps > 0 ? "+" : "";
    return `${sign}${bps.toFixed(1)} bps`;
}

/** Size with adaptive precision. */
export function formatSize(n: number): string {
    if (!isFinite(n)) return "—";
    if (n >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
    if (n >= 1) return n.toFixed(2);
    return n.toFixed(4);
}

/** "12s ago" style relative time. */
export function timeAgo(ms: number): string {
    const s = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    return `${Math.floor(m / 60)}h`;
}
