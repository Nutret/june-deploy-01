import { type Feeling, type FeelingName } from "./feelings.ts";
import type { Rgb } from "./types.ts";
export type Colours = {
    /** Degrees every feeling's colours are turned round the colour wheel. */
    turn?: number;
    /** One colour every feeling's colours lean towards, as a hex string such as "#3b6cff". */
    tint?: string;
    /** A feeling's own colours: two or more hex strings, from the crown of the head down to the base of the body. */
    feelings?: Partial<Record<FeelingName, readonly string[]>>;
};
/** The share of the tint in every colour. */
export declare const TINT_SHARE = 0.35;
export declare const shown: (value: unknown) => string;
/** A hex string as a colour. `where` names it in the error and `wrong` makes the error. */
export declare function rgbFrom(hex: unknown, where: string, wrong?: (problem: string) => Error): Rgb;
/**
 * The feelings a visi shows, with its colours option applied. A feeling's own
 * colours come first, then the turn, then the tint. Without the option these
 * are the designed feelings themselves. Throws when the option is wrong.
 */
export declare function feelingsWith(colours: Colours | undefined): Record<FeelingName, Feeling>;
