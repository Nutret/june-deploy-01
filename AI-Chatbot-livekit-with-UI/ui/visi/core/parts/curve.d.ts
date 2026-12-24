type Point = readonly [number, number];
/**
 * A curve guided by `points` (x rising). Its bend changes gradually along the whole length.
 * A curve through the points keeps its direction at each one and changes its bend there at once, and the eye reads that as a corner.
 * This one is pulled towards the points and passes near them, inside the shape they outline, so it never overshoots.
 * It starts level at the first point's x. A neck that carries on above it joins without a corner. It ends on the last point.
 */
export declare function curve(points: readonly Point[]): (at: number) => number;
export {};
