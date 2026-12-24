import { type Params } from "./data.ts";
import { type VisiState } from "./state.ts";
import type { Vec } from "./types.ts";
export type MountOptions = {
    /** A fixed turn (−1 to 1, positive right and up) or a ref to an element to look at. Overrides the pointer. */
    target?: Vec | {
        readonly current: Element | null;
    } | null;
    /** Show the full bust by default, or frame the face alone for a small avatar. */
    framing?: "bust" | "face";
    /** Draws each state arrived and unmoving: no blink, no following, no easing. For reduced motion and for pictures. */
    still?: boolean;
    /** Settings of the look, over the defaults. */
    params?: Partial<Params>;
};
export type Mounted = {
    /** Replaces the options. */
    update: (options: MountOptions) => void;
    /** Stops drawing and lets go of the pointer. */
    destroy: () => void;
};
/**
 * Draws a visi on a canvas until `destroy` is called. `visi` is anything with
 * a readable `state`. Throws when WebGL is missing or the shader fails.
 */
export declare function mount(canvas: HTMLCanvasElement, visi: {
    readonly state: VisiState;
}, options?: MountOptions): Mounted;
