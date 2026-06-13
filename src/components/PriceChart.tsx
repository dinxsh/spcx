import { useSpcxCandles, type Timeframe } from "../hooks/useSpcxCandles";
import type { DataSource } from "../types";
import { LightweightChart } from "./LightweightChart";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const TIMEFRAMES: Timeframe[] = ["1s", "5m", "1h", "D"];

/** Animated candlestick chart, fed by GoldRush streaming OHLCV (HL fallback). */
export function PriceChart({ onSource }: { onSource?: (s: DataSource) => void }) {
    const [tf, setTf] = useState<Timeframe>("1h");
    const { candles, source } = useSpcxCandles(tf);

    useEffect(() => {
        onSource?.(source);
    }, [source, onSource]);

    return (
        <motion.section
            className="panel chart-panel"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
            <header className="panel-head">
                <span className="panel-title">PRICE</span>
                <div className="tf-pills">
                    {TIMEFRAMES.map((t) => (
                        <button key={t} className={`tf-pill ${t === tf ? "is-active" : ""}`} onClick={() => setTf(t)}>
                            {t}
                        </button>
                    ))}
                </div>
            </header>
            <div className="chart-wrap">
                <LightweightChart candles={candles} showVolume />
            </div>
        </motion.section>
    );
}
