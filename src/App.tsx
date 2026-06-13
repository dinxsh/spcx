import { Hero } from "./components/Hero";
import { OrderBook } from "./components/OrderBook";
import { PriceChart } from "./components/PriceChart";
import { Starfield } from "./components/Starfield";
import { StatRail } from "./components/StatRail";
import { StatusPill } from "./components/StatusPill";
import { TapeTicker } from "./components/TapeTicker";
import { TradeTape } from "./components/TradeTape";
import { useSpcxBook } from "./hooks/useSpcxBook";
import { useSpcxMeta } from "./hooks/useSpcxMeta";
import { useSpcxTrades } from "./hooks/useSpcxTrades";
import type { DataSource } from "./types";
import { motion } from "framer-motion";
import { useCallback, useState } from "react";

function aggregate(sources: (DataSource | undefined)[]): DataSource {
    if (sources.includes("goldrush")) return "goldrush";
    if (sources.includes("hl-public")) return "hl-public";
    if (sources.includes("demo")) return "demo";
    return "idle";
}

export function App() {
    const meta = useSpcxMeta();
    const book = useSpcxBook();
    const { trades, source: tradesSource } = useSpcxTrades();
    const [chartSource, setChartSource] = useState<DataSource>("idle");
    const onChartSource = useCallback((s: DataSource) => setChartSource(s), []);

    const overall = aggregate([meta.source, book?.source, chartSource, tradesSource]);

    return (
        <div className="scene">
            <Starfield />
            <div className="scene-glow" aria-hidden />

            <TapeTicker />

            <div className="topbar">
                <div className="kicker">
                    <span className="kicker-gr">GOLDRUSH</span>
                    <span className="kicker-x">×</span>
                    <span className="kicker-hl">HYPERLIQUID</span>
                </div>
                <StatusPill source={overall} />
            </div>

            <Hero meta={meta} />
            <StatRail meta={meta} />

            <main className="grid">
                <PriceChart onSource={onChartSource} />
                <OrderBook book={book} />
                <TradeTape trades={trades} />
            </main>

            <motion.footer
                className="scene-foot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
            >
                <span>
                    Live data via the <strong>GoldRush Hyperliquid API</strong> · Info · L2 WebSocket · Streaming OHLCV
                </span>
                <span className="scene-foot-url">goldrush.dev</span>
            </motion.footer>
        </div>
    );
}
