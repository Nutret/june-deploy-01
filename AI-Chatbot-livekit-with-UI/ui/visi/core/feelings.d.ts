import type { Rgb } from "./types.ts";
export declare const FEELING_NAMES: readonly ["calm", "warm", "curious", "unsure", "delighted", "startled", "angry", "deflated", "docile", "disdainful", "neutral"];
export type FeelingName = (typeof FEELING_NAMES)[number];
export type Feeling = {
    /** Head colours from crown to chin, flattened. */
    ramp: number[];
    /** One colour for each patch of the body, flattened. */
    body: number[];
    /** Eye width and height as shares of the head's own eye. */
    eyeWide: number;
    eyeTall: number;
    /** Degrees the outer corner is raised by, from the head's own tilt. Below 0 it is lowered. Each head takes its own share of this. */
    eyeTilt: number;
    /** Eye size as a share of the head's own. */
    eyeSize: number;
    /** How much larger the right eye is than the left. */
    uneven: number;
    /** The upper lid: its height above the eye's middle and how much higher it is at the outer corner, both as shares of the resting eye's half height over 1.22. 2 is out of the way. */
    lidTop: number;
    lidTopLean: number;
    /** The lower lid: its depth below the eye's middle, and how much higher it is at the outer corner. 2 is out of the way. */
    lidBottom: number;
    lidBottomLean: number;
    /** How bright the light round the eyes is, as a share of the glow setting. */
    glow: number;
    /** Where the eyes rest on the face, -1 to 1 each way. */
    gazeX: number;
    gazeY: number;
    /** Head width and height, and shoulder width, as shares of the figure's own. */
    headWide: number;
    headTall: number;
    shoulders: number;
    /** How far the jaw fills out towards the head's fullest jaw, 0 to 1. */
    chin: number;
    /** How far the shoulders drop, in units. Below 0 they hunch up. */
    sag: number;
    /** How far the head lifts, in units. Below 0 it sinks. */
    lift: number;
    /** Radians the head tips forward, and rolls to its left. */
    nod: number;
    roll: number;
    /** How far it leans towards the viewer, as extra size. */
    lean: number;
    /**
     * What grows out of the head: seven sprouts fanned round a point on its outline.
     * sprout: how far out they have come, 0 to 1. sproutAt: where on the head the fan is
     * centred, in radians from the crown (3.14 is the chin). sproutSpread: radians between
     * neighbours. sproutTall and sproutFat: length and width at the root, in units on a
     * head of the size SPROUT_HEAD in data.ts. sproutBud: the roundness of the tip, in the
     * same units. 0 is a point. sproutBeat: how fast they quiver. sproutDroop: how far they
     * bend over, 0 to 1.
     */
    sprout: number;
    sproutAt: number;
    sproutSpread: number;
    sproutTall: number;
    sproutFat: number;
    sproutBud: number;
    sproutBeat: number;
    sproutDroop: number;
    /** How many of the seven there are. */
    sproutCount: number;
    /** 0 fans them out. 1 stands them straight up with their tips level, like a flat top. */
    sproutUp: number;
    /** 0 quivers them evenly. 1 jerks each to a new length and lean at odd moments. */
    sproutJolt: number;
    /**
     * The fine spikes all over the head and body. fur: how tall they stand, as a share of
     * the fur setting. furPace: how fast a wave's front runs, in ball radii a second. furLength:
     * how far behind the front they stay up. furUp: 1 sends every wave up from the base,
     * -1 down from the crown, 0 lets each come from a new side.
     */
    fur: number;
    furPace: number;
    furLength: number;
    furUp: number;
    /** How ragged a wave's front is. 1 is the ball's own. 0 is a clean line. */
    furRag: number;
    /** How far apart the spikes are, as a share of the spike size setting. Below 1 is finer. */
    furFine: number;
    /** How soon the next wave follows. 1 is back to back, 0 leaves a long quiet gap. */
    furOften: number;
    /** How the colours travel: speed across and up the figure, and how hard they swirl. */
    flowX: number;
    flowY: number;
    swirl: number;
    /** What the colours' speed is multiplied by. 1 in every feeling. An activity changes it. */
    flowPace: number;
    /** Degrees the colours are turned round the colour wheel. 0 in every feeling. An activity sets it. */
    hue: number;
    /** The share of an activity's turn of the colours this feeling takes. */
    hueTake: number;
    /** Movement that keeps going: a bounce, a darting of the eyes, a tremble, each 0 to 1. */
    bounce: number;
    dart: number;
    tremble: number;
    /** The push it gets on arriving at this feeling. Above 0 it stretches tall first, below 0 it squashes. */
    pop: number;
};
/** Turns a colour round the wheel by `degrees`, the same sum the shader used for its hue control. */
export declare function turned(color: Rgb, degrees: number): Rgb;
/** The body's patches from three colours: chest, shoulders, base. */
export declare function bodyFrom(chest: Rgb, shoulders: Rgb, base: Rgb): number[];
export declare const FEELINGS: Record<FeelingName, Feeling>;
/** A copy that can be eased towards other feelings. */
export declare function copyFeeling(from: Feeling): Feeling;
/** Writes every number and colour of `from` into `out`. */
export declare function copyInto(from: Feeling, out: Feeling): Feeling;
/** Brings a feeling's moves towards those of `rest`: all the way at strength 0. At strength 1 the feeling is left exactly as it is. */
export declare function restrain(feeling: Feeling, rest: Feeling, strength: number): Feeling;
/** Each feeling and each activity layer has its own spring velocities. */
type Fields = Partial<Omit<Feeling, "ramp" | "body">>;
/**
 * An eased change of feeling. Every number starts from rest, speeds up and slows into its place: slow in and slow out
 * (Thomas and Johnston). The parts overlap. The eyes go first and are there in two thirds of the time, the shapes of the
 * head and shoulders follow and run a little past, and the colours come last and take a quarter longer.
 */
export declare const EASED: {
    /** A spring that does not run past is within a twentieth of its place this many of its own time units after it sets off. */
    readonly settle: 4.74;
    /** How many times as fast the eyes, the shapes and the colours go as the rest. */
    readonly eyes: 1.5;
    readonly shapes: 1.15;
    readonly colours: 0.8;
    /** Under 1. The shapes run past by about a twentieth and come back. */
    readonly shapeDamping: 0.7;
    /** The seconds a change takes when the call does not say, and the shortest and longest a call may ask for. */
    readonly over: 0.7;
    readonly least: 0.2;
    readonly most: 2;
};
/** Move a set of fields from its current position and velocity. */
export declare function easeNumbers(now: Fields, to: Fields, dt: number, over: number): void;
/** Moves every number and colour towards the new feeling, starting at the current velocity. */
export declare function feelEased(now: Feeling, to: Feeling, dt: number, over: number): void;
/** A still goes straight to the target and leaves no motion for the next frame. */
export declare function settleFeeling(now: Feeling, to: Feeling): void;
export declare function settleNumbers(now: Fields, to: Fields): void;
/**
 * The colours as they are at this moment. A held feeling's gradient is never
 * still: each colour swings a little way round the colour wheel at its own beat.
 * `turn` is degrees every colour is turned by as well.
 */
export declare function drifting(colours: number[], clock: number, swing: number, out: number[], turn?: number): number[];
export {};
