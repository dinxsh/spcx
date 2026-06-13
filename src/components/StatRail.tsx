import type { SpcxMeta } from "../types";
import { formatPrice, formatUSD } from "../utils/format";
import { FundingTile } from "./FundingTile";
import { OIGauge } from "./OIGauge";
import { CountUp } from "./ui/CountUp";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

function Tile({ label, children, i }: { label: string; children: ReactNode; i: number }) {
    return (
        <motion.div
            className="stat-tile"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
            <div className="stat-label">{label}</div>
            <div className="stat-value">{children}</div>
        </motion.div>
    );
}

/** Full-width strip of animated KPI tiles under the hero. */
export function StatRail({ meta }: { meta: SpcxMeta }) {
    return (
        <div className="stat-rail">
            <Tile label="ORACLE / INDEX" i={0}>
                <CountUp value={meta.oraclePx} format={(n) => `$${formatPrice(n)}`} />
            </Tile>
            <Tile label="FUNDING / 1H" i={1}>
                <FundingTile rate={meta.fundingRate} />
            </Tile>
            <Tile label="OPEN INTEREST" i={2}>
                <OIGauge openInterest={meta.openInterest} oiCap={meta.oiCap} />
            </Tile>
            <Tile label="24H VOLUME" i={3}>
                <CountUp value={meta.volume24h} format={formatUSD} />
            </Tile>
            <Tile label="SPREAD" i={4}>
                <span className="stat-plain">{meta.spreadBps.toFixed(1)} bps</span>
            </Tile>
            <Tile label="MAX LEVERAGE" i={5}>
                <span className="stat-plain stat-accent">{meta.maxLeverage || "—"}×</span>
            </Tile>
        </div>
    );
}
