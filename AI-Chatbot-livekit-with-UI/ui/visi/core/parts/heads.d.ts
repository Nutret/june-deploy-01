import type { Feeling, FeelingName } from "../feelings.ts";
/** How many half-widths describe a head or a body. */
export declare const SAMPLES = 512;
/** A head's eyes. They belong to the head and are designed with it. */
export type Eyes = {
    /** Centre of the right eye from the head's middle, in units. The left eye mirrors it. */
    x: number;
    y: number;
    /** Half-width and half-height of the open eye at rest, in units. */
    halfWide: number;
    halfTall: number;
    /** Degrees the outer corner is lowered by at rest. */
    tilt: number;
    /** 0 is an oval. 1 is a pill with round ends. */
    pill: number;
    /** The share of a feeling's tilt these eyes take. Tall pills and round eyes take none. */
    swing: number;
};
export type Head = {
    name: string;
    /** Half the head's height, in units. The head's middle is the origin. */
    half: number;
    /** Half-widths at 512 even heights from the chin to the crown, in units. */
    widths: readonly number[];
    /** The same head with its fullest jaw. Feelings that round the chin blend towards it. */
    full: readonly number[];
    /** The widest half-width. */
    wide: number;
    /** Depth of each level slice as a share of its width. */
    depth: number;
    /** How far the slices' middles drift back from jaw to crown, as a share of the widest half-width. */
    drift: number;
    /** Height of the point the head turns about, in units from its middle. The neck ends here in a round cap. */
    pivot: number;
    /** Its slices widen as the body arrives in it. On a head without this the whole surface swells, which would grow a brim at a wide flat chin. */
    widens?: boolean;
    eyes: Eyes;
    /** This head's own numbers for a feeling. They replace the shared ones. */
    feelings?: Partial<Record<FeelingName, Partial<Feeling>>>;
};
declare const SPECS: {
    readonly small: {
        readonly name: "Small";
        readonly half: 0.105;
        readonly wide: 0.115;
        readonly mid: -0.1;
        readonly low: 2.1;
        readonly high: 2;
        readonly depth: 1.1;
        readonly pivot: -0.24;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
    readonly capsule: {
        readonly name: "Capsule";
        readonly half: 0.19;
        readonly wide: 0.105;
        readonly mid: 0;
        readonly low: 3.2;
        readonly high: 3.2;
        readonly depth: 1.1;
        readonly pivot: -0.42;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
    readonly big: {
        readonly name: "Big";
        readonly half: 0.17;
        readonly wide: 0.16;
        readonly mid: -0.15;
        readonly low: 2.3;
        readonly high: 2.1;
        readonly depth: 1.1;
        readonly pivot: -0.41;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
    readonly block: {
        readonly name: "Block";
        readonly half: 0.12;
        readonly wide: 0.125;
        readonly mid: 0.6;
        readonly low: 2.6;
        readonly high: 2.95;
        readonly depth: 1.1;
        readonly pivot: -0.3;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
    readonly pebble: {
        readonly name: "Pebble";
        readonly half: 0.115;
        readonly wide: 0.16;
        readonly mid: -0.1;
        readonly low: 1.9;
        readonly high: 1.8;
        readonly depth: 1.1;
        readonly pivot: -0.26;
        readonly eyes: {
            readonly fx: 0.41;
            readonly fy: number;
            readonly w: number;
            readonly h: number;
            readonly tilt: number;
            readonly pill: number;
            readonly swing: number;
        };
    };
    readonly drop: {
        readonly name: "Drop";
        readonly half: 0.17;
        readonly wide: 0.12;
        readonly mid: -0.35;
        readonly low: 2.2;
        readonly high: 1.55;
        readonly depth: 1.1;
        readonly pivot: -0.42;
        readonly eyes: {
            readonly fx: 0.4;
            readonly fy: number;
            readonly w: number;
            readonly h: number;
            readonly tilt: number;
            readonly pill: number;
            readonly swing: number;
        };
    };
    readonly dome: {
        readonly name: "Dome";
        readonly half: 0.13;
        readonly wide: 0.135;
        readonly mid: -0.7;
        readonly low: 5;
        readonly high: 2;
        readonly depth: 1.1;
        readonly pivot: -0.35;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
    readonly loaf: {
        readonly name: "Loaf";
        readonly half: 0.095;
        readonly wide: 0.19;
        readonly mid: 0;
        readonly low: 3.2;
        readonly high: 3.2;
        readonly depth: 1.1;
        readonly pivot: -0.16;
        readonly widens: true;
        readonly eyes: {
            fx: number;
            fy: number;
            w: number;
            h: number;
            tilt: number;
            pill: number;
            swing: number;
        };
    };
};
export type HeadName = keyof typeof SPECS;
export declare const HEAD_NAMES: HeadName[];
export declare const HEADS: Record<HeadName, Head>;
/** What is changed about a designed head's shape. `width` and `height` multiply its own. `roundness` is 0 squared off, 0.5 as drawn and 1 an oval. */
export type HeadShape = {
    width: number;
    height: number;
    roundness: number;
};
/** A head made from a designed one. */
export type CustomHead = {
    from: HeadName;
} & HeadShape;
/** What is changed about a head's own eyes. `size` and `spacing` multiply them. `colour` is a hex colour. */
export type EyeSettings = {
    size: number;
    spacing: number;
    colour: string;
};
/** Eyes as the head has them. */
export declare const OWN_EYES: EyeSettings;
/** The least and most of each number of the eyes. */
export declare const EYE_RANGE: {
    readonly size: readonly [0.6, 1.6];
    readonly spacing: readonly [0.6, 1.5];
};
/** The least and most of each number of a custom head. */
export declare const HEAD_RANGE: {
    readonly width: readonly [0.7, 1.4];
    readonly height: readonly [0.7, 1.4];
    readonly roundness: readonly [0, 1];
};
/** The most a head's height may be multiplied by. */
export declare const heightMost: (from: HeadName) => number;
/** The least a head's height may be multiplied by, with its width multiplied by `width`. */
export declare const heightLeast: (from: HeadName, width: number) => number;
/** The designed head a head is, or is made from. */
export declare const designOf: (head: HeadName | CustomHead) => HeadName;
/** A head by name, or a custom one built the way the designed ones are. Its eyes and its turning point move with its size. */
export declare function headFor(asked: HeadName | CustomHead): Head;
export {};
