import type { Feeling } from "./feelings.ts";
import { type Figure } from "./parts/figure.ts";
/** How many strokes there are. Angry uses every one. Fewer shapes share them out. */
export declare const BLOBS = 13;
type Blob = {
    /** Where its root is, in radians round the head from the crown. Negative is the figure's right. */
    place: number;
    placeSpeed: number;
    /** Which way it points, in radians away from straight out of the head. */
    aim: number;
    aimSpeed: number;
    length: number;
    lengthSpeed: number;
    /** Half-width at the root and at the tip, in units. */
    root: number;
    tip: number;
};
export type Sprouts = {
    blobs: Blob[];
};
export declare function newSprouts(): Sprouts;
/**
 * Moves the strokes on by `dt` seconds towards what the feeling asks.
 * `wide` and `tall` are the head's size as shares of its resting size.
 * `grow` scales how far the sprouts come out, 0 to 1. `still` puts them
 * there at once.
 */
export declare function sprouting(sprouts: Sprouts, to: Feeling, clock: number, figure: Figure, wide: number, tall: number, grow: number, still: boolean, dt: number): void;
/**
 * Writes where each stroke is on screen, in units from the head's place: its
 * root and tip into `ends` and its two half-widths into `fat`. `turn` is the
 * head's yaw, pitch and roll as the shader gets them. `shrink` draws them back
 * in, 1 to 0. Returns how fast the strokes are running, 0 to 1, or -1 when
 * none is out.
 */
export declare function sproutsOut(sprouts: Sprouts, figure: Figure, turn: readonly [number, number, number], wide: number, tall: number, shrink: number, ends: number[], fat: number[]): number;
export {};
