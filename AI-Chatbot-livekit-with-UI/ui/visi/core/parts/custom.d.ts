import { type CustomHead, type EyeSettings, type HeadName, type HeadShape } from "./heads.ts";
/** Makes the error for a problem. It says where the value was given. */
type Wrong = (problem: string) => Error;
/** A custom head as it is asked for. A number left out leaves that part of the designed head as it is. */
export type HeadOptions = {
    /** The designed head it starts from. */
    from: HeadName;
    /** Its width and height, as multiples of the designed head's. Each is 0.7 to 1.4. A tall head stops below 1.4 in height, and a wide flat one above 0.7. */
    width?: number;
    height?: number;
    /** How round its outline is: 0 squared off, 0.5 the designed head's own curve, 1 an oval. */
    roundness?: number;
};
/** Changes to the head's own eyes. A part left out is as the head has it. */
export type EyeOptions = {
    /** Their size, as a multiple of the head's own. 0.6 to 1.6. */
    size?: number;
    /** How far apart they are, as a multiple of the head's own. 0.6 to 1.5. */
    spacing?: number;
    /** A hex colour such as "#2b1a26". A pale eye glows in its colour and a dark one has no glow. White when left out. */
    colour?: string;
};
/** A number kept between `least` and `most`, or `rest` when it is left out. */
export declare function numberIn(value: unknown, name: string, [least, most]: readonly [number, number], rest: number, wrong: Wrong): number;
/** The shape of a head made from the designed head `from`. `name` is the option it was given for. */
export declare function shapeFor(from: HeadName, given: unknown, name: string, wrong: Wrong): HeadShape;
export declare function customHead(given: unknown, wrong: Wrong): CustomHead;
export declare function customEyes(given: unknown, wrong: Wrong): EyeSettings;
export {};
