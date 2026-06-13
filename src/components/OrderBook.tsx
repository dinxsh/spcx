import type { L2Book } from "../types";
import { formatSize } from "../utils/format";

const DEPTH = 9;

interface Row {
    px: number;
    sz: number;
    cum: number;
    cumPct: number;
}

function build(levels: { px: number; sz: number }[]): Row[] {
    const top = levels.slice(0, DEPTH);
    let cum = 0;
    const rows: Row[] = top.map((l) => {
        cum += l.sz;
        return { px: l.px, sz: l.sz, cum, cumPct: 0 };
    });
    const maxCum = cum || 1;
    for (const r of rows) r.cumPct = (r.cum / maxCum) * 100;
    return rows;
}

/** Live L2 ladder with cumulative-depth bars. Fed by the GoldRush L2 WebSocket. */
export function OrderBook({ book }: { book: L2Book | null }) {
    const bidRows = book ? build(book.bids) : [];
    const askRows = book ? build(book.asks) : [];

    const bestBid = book?.bids[0]?.px ?? 0;
    const bestAsk = book?.asks[0]?.px ?? 0;
    const mid = bestBid && bestAsk ? (bestBid + bestAsk) / 2 : (book?.bids[0]?.px ?? 0);
    const spread = bestBid && bestAsk ? bestAsk - bestBid : 0;
    const spreadBps = mid > 0 ? (spread / mid) * 10000 : 0;

    // Asks rendered worst→best (best ask sits just above the spread row).
    const asksDisplay = [...askRows].reverse();

    return (
        <section className="panel orderbook">
            <header className="panel-head">
                <span className="panel-title">ORDER BOOK</span>
                <span className="panel-sub">{book?.coin ?? "—"}</span>
            </header>
            <div className="ob-cols">
                <span>PRICE</span>
                <span>SIZE</span>
                <span>TOTAL</span>
            </div>

            <div className="ob-side ob-asks">
                {asksDisplay.map((r, i) => (
                    <div className="ob-row" key={`a${i}`}>
                        <div className="ob-bar ob-bar--ask" style={{ width: `${r.cumPct}%` }} />
                        <span className="ob-px ob-px--ask">{r.px.toFixed(2)}</span>
                        <span className="ob-sz">{formatSize(r.sz)}</span>
                        <span className="ob-cum">{formatSize(r.cum)}</span>
                    </div>
                ))}
            </div>

            <div className="ob-spread">
                <span className="ob-mid">{mid ? mid.toFixed(2) : "—"}</span>
                <span className="ob-spread-bps">spread {spreadBps ? spreadBps.toFixed(1) : "—"} bps</span>
            </div>

            <div className="ob-side ob-bids">
                {bidRows.map((r, i) => (
                    <div className="ob-row" key={`b${i}`}>
                        <div className="ob-bar ob-bar--bid" style={{ width: `${r.cumPct}%` }} />
                        <span className="ob-px ob-px--bid">{r.px.toFixed(2)}</span>
                        <span className="ob-sz">{formatSize(r.sz)}</span>
                        <span className="ob-cum">{formatSize(r.cum)}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
