import { type Feeling } from "./feelings.ts";
export declare const ACTIVITY_NAMES: readonly ["idle", "listening", "thinking", "speaking", "working"];
export type Activity = (typeof ACTIVITY_NAMES)[number];
/** The feeling's numbers a layer adds to: the eyes' tilt and where they look, the head's tip, roll, lean and lift with the shoulders' drop, and the colours' swirl. */
declare const ADDED: readonly ["eyeTilt", "gazeX", "gazeY", "nod", "roll", "lean", "lift", "sag", "swirl"];
/** The feeling's numbers a layer multiplies: the eyes' width, height, size and glow, and the shoulders' width. */
declare const SCALED: readonly ["eyeWide", "eyeTall", "eyeSize", "glow", "shoulders"];
/** The feeling's wave numbers a layer multiplies: the fine spikes' height, pace, raggedness and fineness, and a wave's length. */
declare const WAVES: readonly ["fur", "furPace", "furRag", "furFine", "furLength"];
/**
 * What an activity lays on the feeling. A layer holds no lid numbers. A lid at
 * 2 is out of the way, and a number added to it would shut the eyes.
 */
export type Layer = {
    /** Degrees the feeling's own colours are turned round the colour wheel. A feeling takes its own share of this (`hueTake`). */
    hue: number;
    /** What the speed of the colours' flow and swirl is multiplied by. */
    flow: number;
    /** Added to the feeling's numbers. */
    add: Partial<Record<(typeof ADDED)[number], number>>;
    /** The feeling's numbers are multiplied by these. */
    times: Partial<Record<(typeof SCALED)[number], number>>;
    /** The feeling's own waves are multiplied by these. One left out is 1. */
    waves: Partial<Record<(typeof WAVES)[number], number>>;
};
/** The layers. Idle and working have none. */
export declare const LAYERS: Record<Activity, Layer | null>;
type Values = Pick<Feeling, "hue" | "flowPace" | (typeof ADDED)[number] | (typeof SCALED)[number] | (typeof WAVES)[number]>;
export declare const ACTIVITY_VALUES: Record<Activity, Values>;
/** Apply the activity at its current strength to the feeling as it is now. */
export declare function layered(feeling: Feeling, activity: Activity | Values, out: Feeling): Feeling;
export {};
