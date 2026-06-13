import type { Trade } from "../types";
import { formatSize, timeAgo } from "../utils/format";
import { AnimatePresence, motion } from "framer-motion";

/** Live trade tape — newest fills slide in at the top. */
export function TradeTape({ trades }: { trades: Trade[] }) {
    const maxSz = trades.reduce((m, t) => Math.max(m, t.sz), 0) || 1;

    return (
        <section className="panel tradetape">
            <header className="panel-head">
                <span className="panel-title">LIVE TRADES</span>
                <span className="panel-sub">{trades.length ? `${trades.length} recent` : "—"}</span>
            </header>
            <div className="tt-cols">
                <span>PRICE</span>
                <span>SIZE</span>
                <span>TIME</span>
            </div>
            <div className="tt-list">
                <AnimatePresence initial={false}>
                    {trades.map((t) => {
                        const buy = t.side === "B";
                        return (
                            <motion.div
                                key={t.id}
                                className={`tt-row ${buy ? "is-buy" : "is-sell"} ${t.liquidation ? "is-liq" : ""}`}
                                layout
                                initial={{
                                    opacity: 0,
                                    y: -10,
                                    backgroundColor: buy ? "rgba(0,208,132,0.28)" : "rgba(231,76,60,0.28)",
                                }}
                                animate={{ opacity: 1, y: 0, backgroundColor: "rgba(0,0,0,0)" }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <div
                                    className={`tt-bar ${buy ? "tt-bar--buy" : "tt-bar--sell"}`}
                                    style={{ width: `${(t.sz / maxSz) * 100}%` }}
                                />
                                <span className={`tt-px ${buy ? "is-up" : "is-down"}`}>
                                    {t.liquidation && <span className="tt-liq">LIQ</span>}
                                    {t.px.toFixed(2)}
                                </span>
                                <span className="tt-sz">{formatSize(t.sz)}</span>
                                <span className="tt-time">{timeAgo(t.time)}</span>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </section>
    );
}
