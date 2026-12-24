// Reads a custom head and custom eyes as an app gives it. A wrong kind of value throws and the error names the option.
// A number past either end of its range is brought back to it. No React, no DOM.
import { rgbFrom, shown } from "../colours.js";
import { HEAD_NAMES, HEAD_RANGE, EYE_RANGE, OWN_EYES, heightLeast, heightMost } from "./heads.js";
/** The object `given` with only the parts in `parts`. `name` is the option it was given for. */
function partsOf(given, name, parts, wrong) {
    if (given === null || typeof given !== "object" || Array.isArray(given))
        throw wrong(`${name} is ${shown(given)}. It must be an object with any of ${parts.join(", ")}`);
    for (const part of Object.keys(given))
        if (!parts.includes(part))
            throw wrong(`${name} has no part named "${part}". Its parts are ${parts.join(", ")}`);
    return given;
}
/** A number kept between `least` and `most`, or `rest` when it is left out. */
export function numberIn(value, name, [least, most], rest, wrong) {
    if (value === undefined)
        return rest;
    if (!(typeof value === "number" && Number.isFinite(value)))
        throw wrong(`${name} is ${shown(value)}. It must be a number`);
    return Math.min(most, Math.max(least, value));
}
const SHAPE = ["width", "height", "roundness"];
/** The shape of a head made from the designed head `from`. `name` is the option it was given for. */
export function shapeFor(from, given, name, wrong) {
    const { width, height, roundness } = partsOf(given, name, SHAPE, wrong);
    const wide = numberIn(width, `${name}.width`, HEAD_RANGE.width, 1, wrong);
    return {
        width: wide,
        // A height left out is raised as well when the head is too wide for it.
        height: numberIn(height ?? 1, `${name}.height`, [heightLeast(from, wide), heightMost(from)], 1, wrong),
        roundness: numberIn(roundness, `${name}.roundness`, HEAD_RANGE.roundness, 0.5, wrong),
    };
}
export function customHead(given, wrong) {
    const { from, ...shape } = partsOf(given, "head", ["from", ...SHAPE], wrong);
    if (!HEAD_NAMES.includes(from))
        throw wrong(`head.from is ${shown(from)}. It must be one of ${HEAD_NAMES.join(", ")}`);
    return { from: from, ...shapeFor(from, shape, "head", wrong) };
}
export function customEyes(given, wrong) {
    const { size, spacing, colour } = partsOf(given, "eyes", ["size", "spacing", "colour"], wrong);
    if (colour !== undefined)
        rgbFrom(colour, "eyes.colour", wrong);
    return {
        size: numberIn(size, "eyes.size", EYE_RANGE.size, 1, wrong),
        spacing: numberIn(spacing, "eyes.spacing", EYE_RANGE.spacing, 1, wrong),
        colour: colour ?? OWN_EYES.colour,
    };
}
