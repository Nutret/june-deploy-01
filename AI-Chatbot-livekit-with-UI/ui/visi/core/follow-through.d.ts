import { type Accents, type Layers } from "./accents.ts";
import type { Feeling } from "./feelings.ts";
import { type Melt, type Wave } from "./melt.ts";
/** How far the colours have travelled across, up and round, counted up frame by frame. */
export type Flowed = {
    x: number;
    y: number;
    swirl: number;
};
/**
 * Counts `moving` seconds of the colours' travel into `flowed`. An activity sets the pace through the feeling
 * and an accent gives it a short push. `flow` is the flow setting.
 */
export declare function flowing(flowed: Flowed, feel: Feeling, flow: number, accents: Accents, moving: number): void;
/** The colours' travel as drawn: the travel counted so far with the follow-through's slide on top. With no accent it is the travel exactly. */
export declare function drawnFlow(flowed: Flowed, layers: Layers, out: Flowed): Flowed;
/**
 * Where a wave's front is drawn: its own place with the follow-through's slide of the raised spikes on top.
 * A spike is up by how far the front is past it along the wave's way. Sliding the spikes by a distance moves
 * the front by that distance along the way. With no accent it is the front exactly.
 */
export declare function drawnFront(wave: Wave, layers: Layers): number;
/** An accent's wave: how fast its front crosses the figure at neutral, in ball radii a second, the slowest feeling's pace it is worked out against, and how many seconds past its beat it is given up. */
export declare const RIPPLE: {
    readonly pace: 4;
    readonly slowest: 0.2;
    readonly late: 0.12;
};
/** The size of the feeling's waves as the shaders draw them: how far behind its front a wave keeps the spikes up in radii, how ragged the front is, and the angle between spikes. */
export declare function waveShape(feel: Feeling, waveLength: number, spikeSize: number): {
    length: number;
    rag: number;
    gap: number;
};
/**
 * Sends the wave of the accent in flight across the figure on its beat, and hurries a wave out of its way from the
 * start of the head's stroke. Its front runs at 4 radii a second times the root of the accent's speed, whatever the
 * feeling's own pace. Call it after the waves have been moved on. A wave that still has no room 0.12 seconds
 * past its beat is given up.
 */
export declare function rippleOn(accents: Accents, melt: Melt, feel: Feeling, shape: {
    length: number;
    rag: number;
    gap: number;
}, dt: number): void;
/** What moves on while a figure that only speaks is stepped: its accents, its waves, its clock and its colours' travel. */
export type Speaking = {
    accents: Accents;
    melt: Melt;
    flowed: Flowed;
    clock: number;
};
/**
 * One step of a figure that is speaking and doing nothing else: the accents, the pause they lay on the figure's own
 * motion, the colours' travel, the feeling's waves and the accent's wave, in the order the render loop runs them.
 * The Node test steps the figure with this.
 */
export declare function speakingStep(run: Speaking, feel: Feeling, settings: {
    flow: number;
    waveLength: number;
    spikeSize: number;
}, dt: number): void;
