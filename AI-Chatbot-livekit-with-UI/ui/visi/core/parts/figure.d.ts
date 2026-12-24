import type { Rgb } from "../types.ts";
import type { HeadOptions } from "./custom.ts";
import { type BodyName } from "./bodies.ts";
import { type CustomHead, type EyeSettings, type Eyes, type Head, type HeadName } from "./heads.ts";
/** How far above the chin a body's top sits on a pair with no name, in units. A named figure has its own (`sink` in FIGURES). */
export declare const TUCK = 0.03;
/** How far above the window's middle a head's middle sits, in units. A head and the bust under it are then centred a little below the window's middle, whatever the head's height. */
export declare const HEAD_LIFT = 0.15;
/** How far the head can turn to either side, in degrees. */
export declare const TURN_RANGE = 38;
/**
 * How a level slice of the head sits front to back, as shares of the half
 * height: the slice is a little deeper towards the crown, and its middle
 * drifts back from jaw to crown. shader.ts reads the same numbers.
 */
export declare const SLICE: {
    readonly deep: readonly [0.96, 1.04];
    readonly deepFrom: -0.64;
    readonly deepTo: 0.43;
    readonly driftFrom: -0.75;
    readonly driftTo: 0.64;
};
/**
 * The room round a head's turning point: the radius of the largest ball
 * centred there that stays inside the head however a feeling squashes it.
 * A neck narrower than this ends inside the head at every turn.
 */
export declare function roomOf(head: Head): number;
/** A head may sit on a body when the body's neck is narrower than the room round the head's turning point. */
export declare function allowed(head: HeadName, body: BodyName): boolean;
export type Pair = {
    head: HeadName;
    body: BodyName;
};
/** Every pair that may be shown. */
export declare const PAIRS: readonly Pair[];
/**
 * The named figures. Each is a head on a body, with how far above the chin the
 * top of the body sits.
 */
export declare const FIGURES: {
    readonly keeper: {
        readonly head: "small";
        readonly body: "mountain";
        readonly sink: 0.045;
    };
    readonly visitor: {
        readonly head: "capsule";
        readonly body: "slight";
        readonly sink: 0.03;
    };
    readonly sprout: {
        readonly head: "big";
        readonly body: "slight";
        readonly sink: 0.035;
    };
    readonly sentinel: {
        readonly head: "block";
        readonly body: "square";
        readonly sink: 0.01;
    };
    readonly lantern: {
        readonly head: "pebble";
        readonly body: "column";
        readonly sink: 0.03;
    };
    readonly flame: {
        readonly head: "drop";
        readonly body: "taper";
        readonly sink: 0.03;
    };
    readonly warden: {
        readonly head: "dome";
        readonly body: "square";
        readonly sink: 0.03;
    };
};
export type FigureName = keyof typeof FIGURES;
export declare const FIGURE_NAMES: FigureName[];
/** The name of the figure a pair makes, or null when it makes none. */
export declare function figureName(pair: Pair): FigureName | null;
/** A character as it is asked for: a figure, a head and a body, or a figure with one part replaced. */
export type Character = {
    figure: FigureName;
    head?: HeadName | HeadOptions;
    body?: BodyName;
} | {
    figure?: undefined;
    head: HeadName | HeadOptions;
    body: BodyName;
};
/** A pair picked at random that is not `now`. `random` returns 0 to 1. */
export declare function randomPair(now: Pair | null, random?: () => number): Pair;
/** A figure as numbers only. Two figures can be blended number by number. */
export type Figure = {
    /** The head: widest half-width, half height, height of its turning point, depth as a share of width, drift of its slices. */
    wide: number;
    half: number;
    pivot: number;
    depth: number;
    drift: number;
    eyes: Eyes;
    /** The eyes' colour, and how much of their glow they give off. White eyes give all of it and dark eyes none. */
    eyeColour: Rgb;
    shine: number;
    /** The body in the head's frame: the heights its widths run between, its neck and its widest half-width. */
    top: number;
    base: number;
    neck: number;
    widest: number;
    /** Half-widths: the head chin to crown, the head with its fullest jaw, the body base to top. */
    head: Float32Array;
    full: Float32Array;
    body: Float32Array;
    /** How far the head turns to either side, in degrees. A head with wide-set eyes turns less: a full turn would carry its far eye over the edge. */
    turn: number;
    /** How far above the window's middle the head's middle sits, in units. A tall custom head sits lower. */
    lift: number;
    /** The tallest half height an eye may be drawn at, in units. A designed head's own eyes are never held by it. */
    eyeMost: number;
    /** 1 on a head whose slices widen as the body arrives in it. 0 on one whose whole surface swells. */
    widens: number;
    /**
     * How far towards the head's middle a sprout's root is drawn in at each of PLACES + 1 places round the head, from the crown
     * to the chin. 1 is not at all. A pointed crown is narrower than the oval the roots sit on. sprouts.ts reads it.
     */
    pulls: Float32Array;
};
/** The roots of what grows out of a head sit on an oval this share of its widest half-width across, and this share of its half height inside its top and bottom. */
export declare const OVAL_WIDE = 0.775;
export declare const INSET = 0.19;
/** How many steps round half the head the pulls are worked out at. */
export declare const PLACES = 180;
/** How far a root at `place` round the head is drawn in, 1 for not at all. `place` is in radians from the crown. */
export declare function pullAt(figure: Pick<Figure, "pulls">, place: number): number;
/** What a figure is built from: a designed head or a custom one, a body, and what is changed about the head's eyes. */
export type Build = {
    head: HeadName | CustomHead;
    body: BodyName;
    eyes?: EyeSettings;
};
type Face = Pick<Figure, "head" | "half" | "depth">;
/** How far the face leans away from the viewer at a point on its front, in degrees. Above 0 it leans back towards the crown. */
export declare function faceLean(face: Face, x: number, y: number): number;
/** Shrinks the eyes and moves them in or out until they are on the face and apart. The designed heads' own eyes are inside every limit. */
export declare function fittedEyes(face: Face, eyes: Eyes): Eyes;
/** How much of their glow eyes of a colour give off: 1 for white eyes, 0 for dark ones. */
export declare const shineOf: (colour: Rgb) => number;
export declare function figureFor(pair: Build): Figure;
/** The figure a share `t` of the way from `a` to `b`. Every number and every width is blended. */
export declare function mixFigures(a: Figure, b: Figure, t: number): Figure;
/** The head's half-width at a height, in units from its middle. */
export declare function headWidthAt(figure: Pick<Figure, "head" | "half">, y: number): number;
/** The height of the head's outline above a point `x` units off its middle line, on the upper half. */
export declare function crownAt(figure: Figure, x: number): number;
/**
 * The largest the eyes may be drawn, as a share of their resting size, with
 * the eyes slid `gaze` units sideways: they stay on the face and apart.
 */
export declare function eyeRoom(figure: Figure, gaze: number): number;
/** The tallest the eyes may be drawn, as a share of their resting height, with the eyes slid `gaze` units up or down. */
export declare function eyeHeadroom(figure: Figure, gaze: number): number;
/** What the shader reads: one texture of three rows, and what a stored 1 stands for in the head rows and in the body row. */
export type Table = {
    width: number;
    height: number;
    bytes: Uint8Array;
    headRange: number;
    bodyRange: number;
};
/**
 * Packs a figure's widths into bytes. Each value is 16 bits across red and
 * green. The head's rows hold widths squared: near the crown and the chin the
 * width goes as a square root, so its square runs straight between samples.
 * Each row is stored as a share of its own largest value.
 */
export declare function tableFor(figure: Figure, bytes?: Uint8Array<ArrayBuffer>): Table;
export {};
