import * as React from "react";
import { FluentProvider, makeStyles, mergeClasses, shorthands, Theme, tokens } from "@fluentui/react-components";
import { moveIndex, readableTextOn, Stage, statusOf } from "./stages";

export type Layout = "list" | "steps" | "buttons";

export interface ChoicesStagesProps {
    stages: Stage[];
    value: number | null;
    layout: Layout;
    progress: boolean;
    useColors: boolean;
    label: string;
    disabled: boolean;
    masked: boolean;
    theme: Theme;
    onChange: (value: number) => void;
}

const MARKER = 24;

const useStyles = makeStyles({
    root: { width: "100%", backgroundColor: "transparent", fontFamily: tokens.fontFamilyBase },
    group: { display: "flex", width: "100%", boxSizing: "border-box" },
    // Shared button reset
    item: {
        ...shorthands.border(tokens.strokeWidthThin, "solid", tokens.colorNeutralStroke1),
        backgroundColor: tokens.colorNeutralBackground1,
        color: tokens.colorNeutralForeground1,
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase300,
        lineHeight: tokens.lineHeightBase300,
        cursor: "pointer",
        textAlign: "start",
        boxSizing: "border-box",
        transitionProperty: "background-color, border-color, color",
        transitionDuration: tokens.durationFaster,
        ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover, ...shorthands.borderColor(tokens.colorNeutralStroke1Hover) },
        ":active": { backgroundColor: tokens.colorNeutralBackground1Pressed },
        ":focus-visible": { outlineStyle: "solid", outlineWidth: tokens.strokeWidthThick, outlineColor: tokens.colorStrokeFocus2, outlineOffset: "1px" },
        ":disabled": { cursor: "default", color: tokens.colorNeutralForegroundDisabled, backgroundColor: tokens.colorNeutralBackgroundDisabled, ...shorthands.borderColor(tokens.colorNeutralStrokeDisabled) },
    },
    current: {
        backgroundColor: tokens.colorBrandBackground,
        color: tokens.colorNeutralForegroundOnBrand,
        ...shorthands.borderColor(tokens.colorBrandBackground),
        fontWeight: tokens.fontWeightSemibold,
        ":hover": { backgroundColor: tokens.colorBrandBackgroundHover, color: tokens.colorNeutralForegroundOnBrand, ...shorthands.borderColor(tokens.colorBrandBackgroundHover) },
        ":active": { backgroundColor: tokens.colorBrandBackgroundPressed },
        ":disabled": { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled, ...shorthands.borderColor(tokens.colorNeutralStrokeAccessible) },
    },

    // list: one row per stage, as in the original
    list: { flexDirection: "column", ...shorthands.gap(tokens.spacingVerticalS) },
    listItem: { width: "100%", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), ...shorthands.borderRadius(tokens.borderRadiusMedium), display: "flex", alignItems: "center", ...shorthands.gap(tokens.spacingHorizontalS) },
    swatch: { width: "10px", height: "10px", flexShrink: 0, ...shorthands.borderRadius(tokens.borderRadiusCircular) },

    // buttons: a segmented row
    buttons: { flexWrap: "nowrap" },
    buttonItem: {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 0,
        textAlign: "center",
        ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS),
        minHeight: "32px",
        ...shorthands.borderRadius(0),
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        ":not(:first-child)": { marginLeft: `calc(-1 * ${tokens.strokeWidthThin})` },
        ":first-child": { borderTopLeftRadius: tokens.borderRadiusMedium, borderBottomLeftRadius: tokens.borderRadiusMedium },
        ":last-child": { borderTopRightRadius: tokens.borderRadiusMedium, borderBottomRightRadius: tokens.borderRadiusMedium },
    },

    // steps: markers joined by a line, labels below
    steps: { alignItems: "flex-start", overflowX: "auto", ...shorthands.padding(tokens.spacingVerticalXS, 0) },
    step: {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: "72px",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        ...shorthands.gap(tokens.spacingVerticalXS),
        ...shorthands.padding(0, tokens.spacingHorizontalXS),
        ...shorthands.border(0),
        backgroundColor: "transparent",
        cursor: "pointer",
        fontFamily: tokens.fontFamilyBase,
        color: tokens.colorNeutralForeground2,
        ":focus-visible": { outlineStyle: "solid", outlineWidth: tokens.strokeWidthThick, outlineColor: tokens.colorStrokeFocus2, ...shorthands.borderRadius(tokens.borderRadiusMedium) },
        ":disabled": { cursor: "default" },
        // the line to the previous step
        ":not(:first-child)::before": {
            content: '""',
            position: "absolute",
            top: `${MARKER / 2 - 1}px`,
            right: `calc(50% + ${MARKER / 2 + 4}px)`,
            left: `calc(-50% + ${MARKER / 2 + 4}px)`,
            height: "2px",
            backgroundColor: tokens.colorNeutralStroke1,
            ...shorthands.borderRadius("1px"),
        },
    },
    stepLineDone: { ":not(:first-child)::before": { backgroundColor: tokens.colorBrandStroke1 } },
    marker: {
        width: `${MARKER}px`,
        height: `${MARKER}px`,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        ...shorthands.borderRadius(tokens.borderRadiusCircular),
        ...shorthands.border(tokens.strokeWidthThick, "solid", tokens.colorNeutralStrokeAccessible),
        backgroundColor: tokens.colorNeutralBackground1,
        color: tokens.colorNeutralForeground2,
        fontSize: tokens.fontSizeBase200,
        fontWeight: tokens.fontWeightSemibold,
    },
    markerDone: { backgroundColor: tokens.colorBrandBackground2, ...shorthands.borderColor(tokens.colorBrandStroke1), color: tokens.colorBrandForeground1 },
    markerCurrent: { backgroundColor: tokens.colorBrandBackground, ...shorthands.borderColor(tokens.colorBrandBackground), color: tokens.colorNeutralForegroundOnBrand },
    markerDisabled: { ...shorthands.borderColor(tokens.colorNeutralStrokeDisabled), color: tokens.colorNeutralForegroundDisabled, backgroundColor: tokens.colorNeutralBackgroundDisabled },
    stepLabel: { fontSize: tokens.fontSizeBase200, lineHeight: tokens.lineHeightBase200, textAlign: "center", wordBreak: "break-word" },
    stepLabelCurrent: { color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightSemibold },
    masked: { color: tokens.colorNeutralForegroundDisabled },
});

const Check: React.FC = () => (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M2.5 6.3l2.3 2.2 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const ChoicesStages: React.FC<ChoicesStagesProps> = (p) => {
    const styles = useStyles();
    const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
    const locked = p.disabled || p.masked;
    const currentIndex = p.masked ? -1 : p.stages.findIndex((s) => s.value === p.value);
    // Roving tab stop: the current stage, or the first one when nothing is chosen.
    const tabStop = currentIndex >= 0 ? currentIndex : 0;

    if (p.masked) {
        return (
            <FluentProvider theme={p.theme} className={styles.root}>
                <span className={styles.masked}>****</span>
            </FluentProvider>
        );
    }

    const choose = (i: number) => {
        if (locked || i === currentIndex) return;
        p.onChange(p.stages[i].value);
    };

    const onKeyDown = (e: React.KeyboardEvent, i: number) => {
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        const next = moveIndex(e.key, i, p.stages.length, rtl);
        if (next === undefined) return;
        e.preventDefault();
        refs.current[next]?.focus();
        choose(next); // radio groups select on arrow keys
    };

    // A stage's own colour, when "use option colours" is on, replaces the brand colour for the current stage.
    const colorStyle = (s: Stage, isCurrent: boolean): React.CSSProperties | undefined => {
        if (!p.useColors || !s.color || !isCurrent || locked) return undefined;
        return { backgroundColor: s.color, borderColor: s.color, color: readableTextOn(s.color) ?? undefined };
    };

    const common = (s: Stage, i: number) => ({
        ref: (el: HTMLButtonElement | null) => (refs.current[i] = el),
        type: "button" as const,
        role: "radio",
        "aria-checked": i === currentIndex,
        tabIndex: i === tabStop ? 0 : -1,
        disabled: locked,
        title: s.label,
        onClick: () => choose(i),
        onKeyDown: (e: React.KeyboardEvent) => onKeyDown(e, i),
    });

    let content: React.ReactNode;
    if (p.layout === "steps") {
        content = p.stages.map((s, i) => {
            const status = statusOf(i, currentIndex, p.progress);
            const lineDone = p.progress && currentIndex >= 0 && i <= currentIndex;
            return (
                <button key={s.value} {...common(s, i)} className={mergeClasses(styles.step, lineDone && !locked && styles.stepLineDone)}>
                    <span
                        className={mergeClasses(styles.marker, status === "done" && styles.markerDone, status === "current" && styles.markerCurrent, locked && styles.markerDisabled)}
                        style={colorStyle(s, status === "current")}
                    >
                        {status === "done" ? <Check /> : i + 1}
                    </span>
                    <span className={mergeClasses(styles.stepLabel, status === "current" && styles.stepLabelCurrent)}>{s.label}</span>
                </button>
            );
        });
    } else if (p.layout === "buttons") {
        content = p.stages.map((s, i) => (
            <button key={s.value} {...common(s, i)} className={mergeClasses(styles.item, styles.buttonItem, i === currentIndex && styles.current)} style={colorStyle(s, i === currentIndex)}>
                {s.label}
            </button>
        ));
    } else {
        content = p.stages.map((s, i) => (
            <button key={s.value} {...common(s, i)} className={mergeClasses(styles.item, styles.listItem, i === currentIndex && styles.current)} style={colorStyle(s, i === currentIndex)}>
                {p.useColors && s.color && i !== currentIndex && <span className={styles.swatch} style={{ backgroundColor: s.color }} aria-hidden="true" />}
                <span>{s.label}</span>
            </button>
        ));
    }

    return (
        <FluentProvider theme={p.theme} className={styles.root}>
            <div
                role="radiogroup"
                aria-label={p.label}
                aria-disabled={locked || undefined}
                className={mergeClasses(styles.group, p.layout === "steps" ? styles.steps : p.layout === "buttons" ? styles.buttons : styles.list)}
            >
                {content}
            </div>
        </FluentProvider>
    );
};
