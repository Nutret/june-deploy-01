export type Body = {
    name: string;
    /** Half-widths at 512 even heights from the base to the top, in units. */
    widths: readonly number[];
    /** The heights the widths run between, in units from the body's own top. */
    top: number;
    base: number;
    /** Half-width of the neck. The body starts this wide at its top, and the neck carries on up into the head at this width. */
    neck: number;
    /** The widest half-width. */
    widest: number;
};
/** Widths with their neck at another width. The widest place keeps its width. What lies between moves by its share. */
export declare function withNeck(widths: readonly number[], neck: number): number[];
export declare const BODIES: {
    readonly mountain: Body;
    readonly column: Body;
    readonly square: Body;
    readonly longneck: Body;
    readonly slight: Body;
    readonly shrug: Body;
    readonly taper: Body;
};
export type BodyName = keyof typeof BODIES;
export declare const BODY_NAMES: BodyName[];
