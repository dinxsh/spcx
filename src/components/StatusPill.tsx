import type { DataSource } from "../types";

const LABELS: Record<DataSource, { text: string; cls: string }> = {
    goldrush: { text: "GoldRush · live", cls: "status-pill--live" },
    "hl-public": { text: "Live · HL public", cls: "status-pill--fallback" },
    demo: { text: "Demo data", cls: "status-pill--demo" },
    idle: { text: "Connecting…", cls: "status-pill--idle" },
};

/** Reports where the live data is currently flowing from. */
export function StatusPill({ source }: { source: DataSource }) {
    const { text, cls } = LABELS[source];
    return (
        <div className={`status-pill ${cls}`}>
            <span className="status-pill-dot" />
            {text}
        </div>
    );
}
