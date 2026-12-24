import type { Feeling } from "./feelings.ts";
import type { Figure } from "./parts/figure.ts";
import type { Size } from "./types.ts";
type Portrait = {
    amount: number;
    radius: number;
    feel: Feeling;
    /** The share of their full size the sprouts may grow to, 0 to 1. */
    grow: number;
};
/** CSS pixels per figure unit and the head's height above the centre in figure units. */
export declare function faceFrame(size: Size, figure: Figure, { amount, radius, feel, grow }: Portrait): {
    unit: number;
    lift: number;
};
export {};
