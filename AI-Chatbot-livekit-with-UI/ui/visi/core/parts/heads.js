/** How many half-widths describe a head or a body. */
export const SAMPLES = 512;
function widthsFor(shape) {
    const out = [];
    for (let i = 0; i < SAMPLES; i++) {
        const y = -1 + (2 * i) / (SAMPLES - 1);
        const below = y < shape.mid;
        const u = Math.min(1, below ? (shape.mid - y) / (shape.mid + 1) : (y - shape.mid) / (1 - shape.mid));
        const n = below ? shape.low : shape.high;
        out.push(shape.wide * Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n));
    }
    return out;
}
/** How square a curve is at roundness 0, as the share of an oval's roundness it keeps. */
const SQUARED = 0.35;
/** One of a head's two curves at another roundness: 0 squared off, 0.5 as drawn, 1 an oval. */
function rounded(curve, roundness) {
    const drawn = 2 / curve;
    const share = roundness < 0.5 ? SQUARED + (drawn - SQUARED) * 2 * roundness : drawn + (1 - drawn) * (2 * roundness - 1);
    return 2 / share;
}
/** How much squarer the jaw's curve is at its fullest. */
const FULL_JAW = 1.1;
function head(spec) {
    return {
        name: spec.name,
        half: spec.half,
        widths: widthsFor(spec),
        full: widthsFor({ ...spec, low: spec.low + FULL_JAW }),
        wide: spec.wide,
        depth: spec.depth,
        drift: 0,
        pivot: spec.pivot * spec.half,
        widens: spec.widens,
        eyes: {
            x: spec.eyes.fx * spec.wide,
            y: spec.eyes.fy * spec.half,
            halfWide: spec.eyes.w / 2,
            halfTall: spec.eyes.h / 2,
            tilt: spec.eyes.tilt,
            pill: spec.eyes.pill,
            swing: spec.eyes.swing,
        },
    };
}
// The eye sets. `w` and `h` are the whole eye's width and height.
const TALL_PILLS = { fy: 0.05, w: 0.03, h: 0.052, tilt: 0, pill: 1, swing: 0 };
const SMALL_WIDE_SET = { fx: 0.58, fy: -0.15, w: 0.022, h: 0.022, tilt: 0, pill: 1, swing: 0 };
const LEVEL_BARS = { fx: 0.49, fy: 0.15, w: 0.052, h: 0.036, tilt: 0, pill: 1, swing: 0.5 };
const ROUND_AND_BIG = { fx: 0.42, fy: -0.05, w: 0.058, h: 0.062, tilt: 0, pill: 1, swing: 0 };
const LONG_PILLS = { fx: 0.5, fy: 0.15, w: 0.052, h: 0.1, tilt: 0, pill: 1, swing: 0 };
const ROUND = { fx: 0.45, fy: -0.15, w: 0.08, h: 0.08, tilt: 0, pill: 1, swing: 0 };
const SMALL_NEAR_ROUND = { fx: 0.6, fy: 0, w: 0.052, h: 0.06, tilt: 0, pill: 1, swing: 0 };
/** Depth of every head as a share of its width. */
const DEPTH = 1.1;
const SPECS = {
    small: { name: "Small", half: 0.105, wide: 0.115, mid: -0.1, low: 2.1, high: 2.0, depth: DEPTH, pivot: -0.24, eyes: SMALL_WIDE_SET },
    // Its turning point is 0.110 units above its chin, on a line fitted to the other heads' turning points: 0.042 plus 0.36 of the half height.
    capsule: { name: "Capsule", half: 0.19, wide: 0.105, mid: 0, low: 3.2, high: 3.2, depth: DEPTH, pivot: -0.42, eyes: LONG_PILLS },
    big: { name: "Big", half: 0.17, wide: 0.16, mid: -0.15, low: 2.3, high: 2.1, depth: DEPTH, pivot: -0.41, eyes: ROUND_AND_BIG },
    block: { name: "Block", half: 0.12, wide: 0.125, mid: 0.6, low: 2.6, high: 2.95, depth: DEPTH, pivot: -0.3, eyes: LEVEL_BARS },
    pebble: { name: "Pebble", half: 0.115, wide: 0.16, mid: -0.1, low: 1.9, high: 1.8, depth: DEPTH, pivot: -0.26, eyes: { ...TALL_PILLS, fx: 0.41 } },
    drop: { name: "Drop", half: 0.17, wide: 0.12, mid: -0.35, low: 2.2, high: 1.55, depth: DEPTH, pivot: -0.42, eyes: { ...TALL_PILLS, fx: 0.4 } },
    dome: { name: "Dome", half: 0.13, wide: 0.135, mid: -0.7, low: 5, high: 2.0, depth: DEPTH, pivot: -0.35, eyes: ROUND },
    // Its turning point leaves 0.0598 of room for a neck, as Small has.
    loaf: { name: "Loaf", half: 0.095, wide: 0.19, mid: 0, low: 3.2, high: 3.2, depth: DEPTH, pivot: -0.16, widens: true, eyes: SMALL_NEAR_ROUND },
};
export const HEAD_NAMES = Object.keys(SPECS);
export const HEADS = Object.fromEntries(HEAD_NAMES.map((name) => [name, head(SPECS[name])]));
/** Eyes as the head has them. */
export const OWN_EYES = { size: 1, spacing: 1, colour: "#ffffff" };
/** The least and most of each number of the eyes. */
export const EYE_RANGE = { size: [0.6, 1.6], spacing: [0.6, 1.5] };
/** The least and most of each number of a custom head. */
export const HEAD_RANGE = { width: [0.7, 1.4], height: [0.7, 1.4], roundness: [0, 1] };
/** The tallest half height a custom head may have, in units. A taller one reaches the top of the canvas when startled. */
const TALLEST = 0.24;
/** The most a head's height may be multiplied by. */
export const heightMost = (from) => Math.min(HEAD_RANGE.height[1], TALLEST / SPECS[from].half);
/** The flattest a custom head may be, as its height over its width. The front of a flatter one has no room for eyes. */
const FLATTEST = 0.4;
/** The least a head's height may be multiplied by, with its width multiplied by `width`. */
export const heightLeast = (from, width) => Math.max(HEAD_RANGE.height[0], (FLATTEST * SPECS[from].wide * width) / SPECS[from].half);
/** The designed head a head is, or is made from. */
export const designOf = (head) => (typeof head === "string" ? head : head.from);
/** A head by name, or a custom one built the way the designed ones are. Its eyes and its turning point move with its size. */
export function headFor(asked) {
    if (typeof asked === "string")
        return HEADS[asked];
    const { width, height, roundness } = asked;
    const spec = SPECS[asked.from];
    if (width === 1 && height === 1 && roundness === 0.5)
        return HEADS[asked.from];
    // The eyes keep their shape. They grow by the same amount both ways.
    const size = Math.sqrt(width * height);
    return head({
        ...spec,
        widens: true,
        half: spec.half * height,
        wide: spec.wide * width,
        low: rounded(spec.low, roundness),
        high: rounded(spec.high, roundness),
        eyes: { ...spec.eyes, w: spec.eyes.w * size, h: spec.eyes.h * size },
    });
}
