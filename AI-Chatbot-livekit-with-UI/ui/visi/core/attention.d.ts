import type { Mind, Size, Temperament, Vec } from "./types.ts";
/** Pixels in one figure unit. The shader uses the same sum. */
export declare function unitPx({ width, height }: Size): number;
/** The head's centre on screen, in CSS pixels from the top left. `lift` is how far above the window's middle it sits, in units. */
export declare function headCentre(size: Size, lift: number): {
    x: number;
    y: number;
};
/** A pointer position as shares of the reach from the head, up and right positive. */
export declare function seenFrom(pointer: Vec | null, size: Size, lift: number): Vec | null;
/** Keep the direction of a distant element, even when both coordinates exceed the reach of the head. */
export declare function towards(point: Vec, size: Size, lift: number): Vec;
/** Moves `from` towards `to`, closing the same share of the gap in equal times. */
export declare function approach(from: number, to: number, dt: number, rate: number): number;
export declare function newMind(): Mind;
/** Advances the mind by `dt` seconds in small equal steps, so the springs stay steady. */
export declare function think(mind: Mind, seen: Vec | null, temperament: Temperament, lids: readonly [number, number], pace: number, dt: number, target?: Vec | null): void;
export type Blinker = {
    next: number;
    until: number;
};
export declare function newBlinker(now: number, gap: readonly [number, number], random?: () => number): Blinker;
/** Shuts the eyes now, for a blink that something set off, and books the next one of its own no sooner than the shortest gap. */
export declare function blinkNow(blinker: Blinker, now: number, gap: readonly [number, number]): void;
/** True while the eyes are shut for a blink. Schedules the next one. */
export declare function blinking(blinker: Blinker, now: number, gap: readonly [number, number], random?: () => number): boolean;
