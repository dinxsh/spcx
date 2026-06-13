import { SPCX_COIN, SPCX_NAME, SPCX_TAGLINE } from "../constants";
import type { SpcxMeta } from "../types";
import { formatBps, formatPct, formatPrice } from "../utils/format";
import { CountUp } from "./ui/CountUp";
import { FlashValue } from "./ui/FlashValue";
import { motion } from "framer-motion";
import { Rocket } from "lucide-react";

/** Brand block + giant live mark price. The centerpiece of the scene. */
export function Hero({ meta }: { meta: SpcxMeta }) {
    const up = meta.change24h >= 0;

    return (
        <motion.header
            className="hero"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
            <div className="hero-brand">
                <motion.div
                    className="hero-logo"
                    initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                    <Rocket size={30} strokeWidth={2.2} />
                </motion.div>
                <div className="hero-brand-text">
                    <div className="hero-ticker">
                        <span className="hero-ticker-main">SPCX</span>
                        <span className="hero-coin-chip">{SPCX_COIN}</span>
                    </div>
                    <div className="hero-sub">
                        <span className="hero-name">{SPCX_NAME}</span>
                        <span className="hero-tagline">{SPCX_TAGLINE}</span>
                    </div>
                </div>
            </div>

            <div className="hero-price-block">
                <div className="hero-price-label">MARK PRICE · USDC</div>
                <FlashValue value={meta.markPx} className="hero-price">
                    <span className="hero-price-dollar">$</span>
                    <CountUp value={meta.markPx} format={formatPrice} duration={0.5} />
                </FlashValue>
                <div className="hero-price-meta">
                    <span className={`hero-change ${up ? "is-up" : "is-down"}`}>
                        {up ? "▲" : "▼"} {formatPct(meta.change24h)}
                        <span className="hero-change-abs">
                            {meta.change24hAbs >= 0 ? "+" : ""}
                            {formatPrice(meta.change24hAbs)}
                        </span>
                        <span className="hero-change-tag">24H</span>
                    </span>
                    <span className="hero-basis" title="Mark vs oracle (basis)">
                        BASIS {formatBps(meta.premiumBps)}
                    </span>
                </div>
            </div>
        </motion.header>
    );
}
