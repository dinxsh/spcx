import { formatUSD } from "../utils/format";

interface OIGaugeProps {
    openInterest: number;
    oiCap: number;
}

/** Open-interest tile with a cap-utilization bar (green → amber → red). */
export function OIGauge({ openInterest, oiCap }: OIGaugeProps) {
    const pct = oiCap > 0 ? Math.min((openInterest / oiCap) * 100, 100) : 0;
    const level = pct > 80 ? "high" : pct > 50 ? "mid" : "low";

    return (
        <div className="oi-gauge">
            <span className="oi-gauge-val">{formatUSD(openInterest)}</span>
            <div className="oi-gauge-bar">
                <div className={`oi-gauge-fill oi-gauge-fill--${level}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="oi-gauge-cap">{oiCap > 0 ? `${pct.toFixed(0)}% of cap` : "no cap"}</span>
        </div>
    );
}
