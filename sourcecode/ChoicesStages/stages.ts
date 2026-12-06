/** Pure helpers for the stage picker, unit tested in tests/stages.test.ts. */

export interface RawOption {
    Value: number;
    Label: string;
    Color?: string | null;
}

export interface Stage {
    value: number;
    label: string;
    color?: string;
}

export type StageStatus = "done" | "current" | "upcoming";

/** Reads "1, 2; 3" (commas, semicolons or spaces) into a set of option values. */
export function parseValueList(raw: string | null | undefined): Set<number> {
    return new Set(
        (raw ?? "")
            .split(/[\s,;]+/)
            .filter(Boolean)
            .map(Number)
            .filter((n) => Number.isFinite(n)),
    );
}

/** Dataverse stores white or an empty value for options with no colour picked. */
export function usableColor(c: string | null | undefined): string | undefined {
    const s = (c ?? "").trim();
    if (!s || /^#?(fff|ffffff|ffffffff)$/i.test(s) || s.toLowerCase() === "transparent") return undefined;
    return s;
}

/**
 * The stages to show, in the column's order, without hidden ones.
 * The current value is always shown, even if hidden, so the field never looks empty when it isn't.
 */
export function buildStages(options: RawOption[] | undefined, hidden: Set<number>, current: number | null): Stage[] {
    return (options ?? [])
        .filter((o) => !hidden.has(o.Value) || o.Value === current)
        .map((o) => ({ value: o.Value, label: o.Label ?? String(o.Value), color: usableColor(o.Color) }));
}

/** With progress on, stages before the current one count as done (like a business process flow). */
export function statusOf(index: number, currentIndex: number, progress: boolean): StageStatus {
    if (index === currentIndex) return "current";
    return progress && currentIndex >= 0 && index < currentIndex ? "done" : "upcoming";
}

/** Arrow keys, Home and End move between stages, as in a radio group. Returns the new index or undefined. */
export function moveIndex(key: string, index: number, count: number, rtl = false): number | undefined {
    if (count === 0) return undefined;
    const next = (rtl ? ["ArrowLeft"] : ["ArrowRight"]).concat("ArrowDown");
    const prev = (rtl ? ["ArrowRight"] : ["ArrowLeft"]).concat("ArrowUp");
    if (next.includes(key)) return (index + 1 + count) % count;
    if (prev.includes(key)) return (index - 1 + count) % count;
    if (key === "Home") return 0;
    if (key === "End") return count - 1;
    return undefined;
}

/**
 * Black or white text for a coloured background, by WCAG relative luminance.
 * Accepts #rgb or #rrggbb; anything else gets undefined (use the theme's text colour).
 */
export function readableTextOn(color: string | undefined): "#000000" | "#ffffff" | undefined {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((color ?? "").trim());
    if (!m) return undefined;
    const hex = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
    const [r, g, b] = [0, 2, 4].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return 1.05 / (L + 0.05) > (L + 0.05) / 0.05 ? "#ffffff" : "#000000";
}
