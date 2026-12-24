/**
 * A wave crossing the ball: the way it runs, and where its front is along that way, in radii.
 * `fast` is set on a wave an accent has sent or hurried: it runs that many times the feeling's pace.
 */
export type Wave = {
    x: number;
    y: number;
    z: number;
    front: number;
    fast?: number;
};
export type Melt = {
    /** 0 the figure, 1 the ball. */
    amount: number;
    speed: number;
    /** How far through its spin the forming ball is, 0 to 1. */
    spin: number;
    spinSpeed: number;
    /** True once the spin has run out. A whole number of turns looks the same as none, so it is put back to 0. */
    spun: boolean;
    /** The spin as the shader wants it: a share of the full turns, held off until the ball is nearly round. */
    turned: number;
    /** The jiggle. Above 0 the ball stands taller, below 0 it sits wider. */
    wobble: number;
    wobbleSpeed: number;
    /** The newest wave, then the one before it, which is still leaving the ball. */
    waves: [Wave, Wave];
    heading: number;
    /** Where the newest of the figure's own waves has got to. An accent's wave can take that wave's place in `waves`. */
    lead: number;
};
export declare function newMelt(): Melt;
/**
 * Moves the waves on by `dt` seconds. `pace` is radii a second. `length` is
 * how far behind its front a wave keeps the spikes up, in radii. `up` biases
 * where the next wave comes from. `rag` and `gap` are the front's raggedness
 * and the angle between spikes. They are read only while an accent's wave is among the two.
 */
export declare function rolling(melt: Melt, pace: number, length: number, up: number, often: number, dt: number, rag?: number, gap?: number): void;
/** An accent's wave: seconds until its beat, whether the head's stroke has begun, the way it runs (up 1 from the base, -1 from the crown, or across 1 or -1), and how many times the feeling's pace it runs at. */
export type Ripple = {
    wait: number;
    begun: boolean;
    up: number;
    across: number;
    fast: number;
};
/**
 * Sets an accent's wave off on its beat, from the side the head moved from. Only two waves are drawn. It takes
 * the place of one that is off the figure. When neither is, the one furthest across is hurried off from the start
 * of the head's stroke, at 8 radii a second at most, and the accent's wave sets off once it has gone. A wave too far
 * from the edge to be off a tenth of a second past the beat is left alone. Call it after `rolling`. True once the wave has set off.
 */
export declare function rippling(melt: Melt, ripple: Ripple, length: number, rag: number, gap: number, dt: number): boolean;
/**
 * Advances the melt by `dt` seconds. `held` fixes it part of the way, for
 * screenshots. `interest` is the figure's interest in the pointer, 0 to 1.
 * `stir` is how fast it is turning to the pointer. `pace`, `length` and `up` are the waves'.
 * `back` is the share of the spin a settled ball turns back through as it opens: one turn over the number of spins, or 0 for no spin.
 * `rag` and `gap` are the waves' too (see `rolling`).
 */
export declare function melting(melt: Melt, toBall: boolean, held: number | null, still: boolean, interest: number, stir: number, pace: number, length: number, up: number, often: number, dt: number, back?: number, rag?: number, gap?: number): void;
