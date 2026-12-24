import { type Feeling, type FeelingName } from "./feelings.ts";
import type { Pad } from "./types.ts";
/**
 * Where each named feeling sits. The space is a cube. A hand-made look stands
 * at seven of its eight corners and one at its centre. The corners are
 * Mehrabian's eight. Calm sits a little inside its corner on pleasure and dominance,
 * so numbers that are pleasant and quiet without being at the very end still
 * land on it. Its arousal stays at the end, which keeps its accents slow. Warm and
 * unsure are two more, at the points they were given by hand before the
 * corners were filled.
 */
export declare const PAD_POINTS: Record<FeelingName, Pad>;
export declare const clampPad: (at: Pad) => Pad;
/** The named feeling nearest a point. */
export declare function nearestFeeling(at: Pad): FeelingName;
/** How much of each named feeling shows at a point. The shares add up to 1. On a named point that feeling's share is 1. */
export declare function sharesAt(at: Pad): Record<FeelingName, number>;
/** A head's own numbers for a feeling replace the shared ones. */
export type Overrides = Partial<Record<FeelingName, Partial<Feeling>>>;
/** A set of feelings with a head's own numbers in place of the shared ones. */
export declare function feelingsFor(feelings: Record<FeelingName, Feeling>, overrides?: Overrides): Record<FeelingName, Feeling>;
/**
 * The feeling shown at a point: every number and every colour of the named
 * feelings, weighted by nearness. Written into `out`. `feelings` is the set
 * a visi shows, the designed ones when left out.
 */
export declare function feelingAt(at: Pad, out: Feeling, feelings?: Record<FeelingName, Feeling>): Feeling;
/** A named feeling or a point, as a point. */
export declare function padFor(feeling: FeelingName | Pad): Pad;
