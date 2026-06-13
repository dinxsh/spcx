import { GOLDRUSH_API_KEY, GOLDRUSH_INFO_TYPES, GOLDRUSH_INFO_URL, HL_INFO_URL } from "../constants";

interface InfoBody {
    type: string;
    [key: string]: unknown;
}

async function post<T>(url: string, body: InfoBody, apiKey?: string): Promise<T> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Info API ${res.status} for ${body.type}`);
    return res.json() as Promise<T>;
}

/**
 * POST to the Hyperliquid /info API.
 *
 * GoldRush-native types (metaAndAssetCtxs, spotMetaAndAssetCtxs, outcomeMeta) go to
 * the GoldRush host with Bearer auth — no rate limits, faster reads. The wire shape
 * is identical, so any GoldRush-side error transparently falls back to public HL.
 * Returns a flag telling the caller which host actually served the response.
 */
export async function infoPost<T>(body: InfoBody): Promise<{ data: T; viaGoldRush: boolean }> {
    const canGoldRush = Boolean(GOLDRUSH_API_KEY) && GOLDRUSH_INFO_TYPES.has(body.type);
    if (canGoldRush) {
        try {
            const data = await post<T>(GOLDRUSH_INFO_URL, body, GOLDRUSH_API_KEY);
            return { data, viaGoldRush: true };
        } catch {
            // GoldRush hiccup (network, 5xx, unauthorized, insufficient_credits) —
            // fall through to public HL. Same request body, same response shape.
        }
    }
    const data = await post<T>(HL_INFO_URL, body);
    return { data, viaGoldRush: false };
}

/** Direct public-Hyperliquid POST — for the types GoldRush does not serve. */
export async function hlPost<T>(body: InfoBody): Promise<T> {
    return post<T>(HL_INFO_URL, body);
}
