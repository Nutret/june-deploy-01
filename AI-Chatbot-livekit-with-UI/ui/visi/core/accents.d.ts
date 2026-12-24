import type { Activity } from "./activities.ts";
import { type Feeling } from "./feelings.ts";
export declare const ACCENT_NAMES: readonly ["up-nod", "hard-nod", "soft-nod", "small-beat", "eye-lead", "body-lift", "reverse", "gap", "hold", "take", "shake", "tilt", "look-away", "glance", "lean-in"];
export type AccentName = (typeof ACCENT_NAMES)[number];
export declare const LISTENING_ACCENTS: readonly AccentName[];
/** While listening, the app must ask for a gesture by name. */
export declare function canAccent(activity: Activity, kind?: AccentName): boolean;
/** What a call asks for: one kind, or whichever the weights pick. */
export type AccentCall = AccentName | "any";
/**
 * What a call may set for one firing. `size` and `speed` multiply the accent's own, on top of the feeling's. At speed 2 it lasts half as long. `side` is the
 * way its sideways moves go: 1 to the viewer's right, -1 to the left. Left out, each firing goes the other way from the last.
 */
export type AccentOptions = {
    size?: number;
    speed?: number;
    side?: 1 | -1;
};
/** An accent waiting to fire. `lead` is the time in seconds until the main movement starts. */
export type AccentAsk = {
    which: AccentCall;
    options: AccentOptions;
    lead?: number;
};
/** The numbers an accent moves. */
declare const CHANNELS: readonly ["nod", "lift", "roll", "turn", "gazeX", "gazeY", "wide", "squint", "sag", "lean", "sway", "pause", "push"];
type Channel = (typeof CHANNELS)[number];
/** What each number is at size 1. */
export declare const ACCENT_FULL: Record<Channel, number>;
export declare const ACCENT: {
    /** The frames a second the moments are written in. */
    readonly fps: 24;
    /** How fast a number goes to its place where a moment does not say, in cycles a second. It arrives without running past. */
    readonly hz: 4.5;
    /** How fast a number goes back to rest. */
    readonly settle: 2.2;
    /** The fastest any number goes, once the feeling has sped it up. */
    readonly fastest: 20;
    /** Size by feeling: the share added at arousal 1, and the share added at arousal -1 with pleasure -1. See `accentFeel`. */
    readonly sizeHigh: 0.8;
    readonly sizeSad: 0.4;
    /** Speed by feeling: the share added at arousal 1, and the share the accent's length grows by at arousal -1. */
    readonly fasterHigh: 1;
    readonly slowerLow: 0.4;
    /** A firing's size and its length each vary by up to this share either way. */
    readonly sizeSpread: 0.12;
    readonly lengthSpread: 0.1;
    /** Wide eyes at 1: the shares added to the eyes' size and height, and how far both lids draw back, in eye radii. */
    readonly wideSize: 0.2;
    readonly wideTall: 0.08;
    readonly wideLids: 0.5;
    /**
     * The eyes' part in a stroke: a slight widening on the way up and a slight narrowing on the way down. `squint` is how far they
     * go for a stroke of full size. At 1 they are `squintTall` taller and `squintSize` larger. They set off `squintAhead` seconds
     * before the head's stroke. A change of expression in the middle of a move goes unseen (Johnston note 8, Lasseter 1987), and a
     * brow raise leads an accent by 60 ms (Flecha-Garcia 2010). They go back `squintHold` frames after the main beat.
     */
    readonly squint: 0.5;
    readonly squintTall: 0.12;
    readonly squintSize: 0.06;
    readonly squintAhead: 0.06;
    readonly squintHold: 2;
    readonly squintHz: 5;
    /** Above 1. The eyes creep on towards their place until they are sent back, and are at their most after the head's low point. */
    readonly squintDamping: 1.25;
    readonly squintBack: 3;
    /** A blink that follows an accent comes this many frames after its main beat, as the head settles. */
    readonly blinkAfter: 6;
    /** How many times its speed is added to the colours' flow at the top of a push, how fast the push comes and how fast it eases back. */
    readonly flowPush: 3;
    readonly pushHz: 7;
    readonly pushBack: 1.8;
    /** How many frames a push lasts before it eases back. */
    readonly pushFrames: 3;
    /**
     * The most an accent adds to the eyes, however large its size and the feeling make it: how far they slide, as a share of their reach,
     * and how wide they open. Up to the first number of each pair nothing is taken off. Past it the rest is eased in under the second.
     */
    readonly gazeMost: readonly [1.2, 2];
    readonly wideMost: readonly [1, 1.6];
    readonly squintMost: readonly [1, 1.5];
    /** The most an accent turns the head, as a share of its full turn. */
    readonly turnMost: readonly [0.6, 1];
    /** With nothing left to do and closer to rest than this share of its full size, a number is put at rest. */
    readonly rest: 0.0001;
    /** The springs are stepped this many seconds at a time. */
    readonly step: number;
};
/**
 * The follow-through: the loose parts of the figure trail the head's and body's own accent movement and settle after it.
 * One spring chases how far the head and body have travelled. Everything loose reads that spring. It lags the head,
 * goes further for a bigger accent and is at 0 when no accent is.
 */
export declare const FOLLOW: {
    /** The trailing spring: how fast it rings and how soon it settles. Under 1 it runs past rest and comes back. */
    readonly hz: 2;
    readonly damping: 0.5;
    /** The travel down is these shares of the nod, the lift (upwards) and the shoulders' drop, each as a share of its full size. */
    readonly nod: 0.5;
    readonly lift: 0.5;
    readonly sag: 0.25;
    /** The travel across is these shares of the roll, the turn and the shoulders' shift. */
    readonly roll: 0.5;
    readonly turn: 0.5;
    readonly sway: 0.5;
    /** Colours: how far the colour field slides at a trail of 1, in the units the colours' travel is counted in, and the share of that the swirl turns by. */
    readonly colour: 0.12;
    readonly swirl: 0.6;
    /** The most the colour field slides. Nothing is taken off below the first number. In the shaders 0.5 is 1.5 radians of a ripple of colour. */
    readonly colourMost: readonly [0.25, 0.5];
    /** Spikes: the share taller they stand at a swell of 1. The swell is a second spring that chases how far the head is from rest, whichever way. */
    readonly fur: 0.2;
    /** The most the spikes grow, and the most they shrink when the swell runs past rest. Twice as tall at most, half as tall at least. */
    readonly furMost: readonly [0.5, 1];
    readonly furLeast: readonly [0.25, 0.5];
    /** Spikes: how far the waves' fronts slide at a trail of 1, in ball radii. The spikes that are up move with them. */
    readonly front: 0.08;
    readonly frontMost: readonly [0.2, 0.35];
    /** With the head at rest and the trail closer to rest than this, the trail is put at rest. */
    readonly rest: 0.0001;
};
/**
 * The voice: what the figure does on every word while it speaks, with the accents on top. One number drives it, how loud
 * the voice is just now, 0 to 1. The app measures it and passes it in (`visi.voice()`). With none passed the figure
 * makes a voice with no words (`babble`). Four springs follow it at three paces.
 * - Each syllable: the fine spikes stand taller and the colours flow faster. The figure has no mouth, and this is what shows it speaking. An inference.
 * - Each word: the head dips a little with the loudness. Head motion follows the voice's pitch and loudness, and speech
 *   with the head held still was understood less well (Munhall 2004, one speaker).
 * - Each phrase: the head and shoulders rise, the figure comes forward and the head tips to one side. A phrase ends at
 *   half a second with no sound, and the next one tips the other way. In a longer silence all of it goes back. A phrase
 *   needs one overall movement with a beginning and an end, and the accents sit inside it (Larson, Dialogue).
 * Every size is multiplied by the feeling's size (`accentFeel`).
 * The springs follow the loudness times that size, so a change of feeling in mid-phrase is eased in.
 */
export declare const VOICE: {
    /** How fast the spikes and colours follow the loudness, the head follows it, and the phrase's pose comes and goes, in cycles a second. */
    readonly hz: 6;
    readonly headHz: 2.2;
    /** Under 1. The head runs a little past its place as a word ends and comes back. */
    readonly headDamping: 0.6;
    readonly phraseHz: 0.9;
    /** With no sound for this many seconds a phrase has ended, and the next one tips the other way. */
    readonly breath: 0.5;
    /** Each syllable at full loudness: the share taller the fine spikes stand, and how many times its speed is added to the colours' flow. */
    readonly fur: 0.14;
    readonly push: 0.7;
    /** Each word at full loudness: radians the head dips and units it drops. */
    readonly nod: 0.012;
    readonly drop: 0.0015;
    /** Each phrase: units the head rises and the shoulders rise, the extra size the figure comes forward by, and radians the head tips. */
    readonly rise: 0.004;
    readonly shoulders: 0.004;
    readonly lean: 0.006;
    readonly roll: 0.02;
    /** A voice with no words: syllables a second, and the seconds each phrase lasts and the seconds of breath after it, in turn. For speaking with no loudness passed in. */
    readonly babble: {
        readonly syllables: 4.6;
        readonly phrases: readonly [2.3, 1.4, 3.1];
        readonly breaths: readonly [0.6, 0.55, 0.8];
    };
};
/** `at` frames after its part sets off, a number is given `to` to go to, as a share of its full size. `hz` is how fast it goes. A `damping` below 1 lets it run past and come back. */
type Moment = {
    at: number;
    to: number;
    hz?: number;
    damping?: number;
};
type Accent = {
    /** What it is for: what it evokes, the source for that, and where in a line it belongs. */
    evokes: string;
    why: string;
    when: string;
    /** Frames each part waits after the accent fires. No two parts of one accent wait the same. */
    lag: {
        head: number;
        eyes: number;
        body: number;
    };
    moves: Partial<Record<Exclude<Channel, "push" | "squint">, Moment[]>>;
    /**
     * The head's stroke, its main move: the frame it starts on after the head sets off, and the way it goes.
     * 1 is down, -1 is up and 0 is sideways. Null when the head makes none.
     */
    stroke: {
        at: number;
        way: 1 | 0 | -1;
    } | null;
    /**
     * The main beat: frames after the head sets off at which the head is at its low or turning point, at neutral.
     * Measured by scripts/accents-test.mjs. The colours get their push on it. Null for none.
     */
    beat: number | null;
    /** Each firing goes the other way from the last. */
    turns?: boolean;
    /** How likely a call that names no kind is to pick it, against the others. */
    weight: number;
    /** How many other accents fire before it may be picked again. */
    rest: number;
    /** How often a blink follows as the head settles, 0 to 1. The larger kinds have one. */
    blink?: number;
};
export declare const ACCENTS: Record<AccentName, Accent>;
/** A place a number has yet to be sent to: seconds after firing, the place, and the spring it goes on. */
type Due = {
    time: number;
    to: number;
    hz: number;
    damping: number;
};
type Spring = {
    value: number;
    speed: number;
    to: number;
    hz: number;
    damping: number;
    due: Due[];
};
export type Accents = {
    /** Seconds since the last accent fired. */
    since: number;
    springs: Record<Channel, Spring>;
    /** Which way each accent that turns went last. */
    way: Partial<Record<AccentName, number>>;
    /** The side the last firing's sideways moves went to: 1 for the viewer's right, -1 for the left. */
    side: number;
    /** How many more accents fire before each may be picked again. */
    waits: Record<AccentName, number>;
    /** The trailing spring: where it is across and down, and how fast it is going. */
    trail: {
        x: number;
        y: number;
        vx: number;
        vy: number;
    };
    /** The spikes' swell: a spring that chases how far the head and body are from rest. */
    swell: {
        value: number;
        speed: number;
    };
    /**
     * The wave the accent in flight has yet to send across the figure: the seconds after firing its head's stroke starts and its
     * beat lands, the way it runs (up 1 from the base, -1 from the crown, or across 1 or -1) and the accent's speed. Null for none.
     */
    ripple: {
        from: number;
        at: number;
        up: number;
        across: number;
        speed: number;
    } | null;
    /** Seconds after firing at which a blink follows the accent in flight. Null for none. */
    blink: number | null;
    /** The voice: how loud it is asked to be, or null for a voice with no words, how many times its full size it is shown at, and the springs that follow the loudness times that size. */
    voice: {
        level: number | null;
        amount: number;
        clock: number;
        quiet: number;
        side: number;
        quick: Follower;
        head: Follower;
        phrase: Follower;
        tilt: Follower;
    };
};
type Follower = {
    value: number;
    speed: number;
};
export declare function newAccents(): Accents;
/**
 * Picks an accent for a call that names no kind: at random among the kinds written
 * here, by their weights, leaving out any that fired too lately. The same kind
 * never comes twice in a row. `among` keeps the pick to those kinds. At least
 * one of them must be free.
 */
export declare function pickAccent(state: Accents, random?: () => number, among?: readonly AccentName[]): AccentName;
/** The part of a feeling an accent reads: its place on the pad, each -1 to 1. */
export type AccentFeeling = {
    pleasure: number;
    arousal: number;
};
/**
 * How large and how fast an accent is under a feeling, as multiples of neutral's.
 * High arousal makes it 1.8 times the size and twice as fast. Low arousal with
 * low pleasure makes it 1.4 times the size. Low arousal makes it slower, down
 * to 0.71 times the speed. The sizes are Busso 2007's head ranges for happy,
 * angry and sad speech against neutral (one actress). Speed follows arousal
 * alone: Saerbeck and Bartneck 2010 found that acceleration reads as arousal.
 * A whole accent is played at the speed: its moments come sooner and its springs
 * are stiffer by the same number.
 */
export declare function accentFeel({ pleasure, arousal }: AccentFeeling): {
    size: number;
    speed: number;
};
/** Seconds of preparation under a feeling: from the head's set-off to the start of its stroke. `speed` is the call's own. */
export declare function accentPrepare(name: AccentName, feel: AccentFeeling, speed?: number): number;
/** Seconds from the start of the head's stroke to the main beat under a feeling. 0 for an accent with no beat. */
export declare function accentStroke(name: AccentName, feel: AccentFeeling, speed?: number): number;
/** Seconds from firing an accent to the start of its head's stroke when its preparation is played: the head's wait, then the preparation. `speed` is the call's own. */
export declare function accentWindUp(name: AccentName, feel: AccentFeeling, speed?: number): number;
/** Seconds between firing an accent and its main beat under a feeling. A firing's own variation of up to a tenth of its length either way is not known ahead. */
export declare function accentLead(name: AccentName, feel: AccentFeeling, speed?: number): number;
/**
 * Fires an accent. `feel` is the feeling's place on the pad. It sets the
 * accent's size and speed (`accentFeel`). Each firing varies its size and length a
 * little. `random` as null leaves that out, for frames that must repeat.
 * `grand` makes the whole accent grander: the head and the body move that many
 * times as far, and the eyes by its square root. The library fires every accent at 1.
 * At 0 nothing fires and the answer is false.
 * Every number keeps its place and speed and is given new places to go to.
 * `skip` leaves out that many seconds of the accent's start. Each part still
 * waits its own frames, and what it would have done in the skipped time after
 * that is left out: each number goes straight to the place it had been sent to by then.
 * As "preparation" it leaves out exactly this firing's preparation, whatever length the firing has, and the
 * head goes into its stroke as soon as its own wait is over. The library fires every accent that way.
 * `options` is what the call sets for this firing: its size, its speed and its side.
 */
export declare function fireAccent(state: Accents, name: AccentName, feel: AccentFeeling, random?: (() => number) | null, grand?: number, skip?: number | "preparation", options?: AccentOptions): boolean;
/** Accents asked for ahead of their word that have yet to fire: each with the seconds left until it does. */
export type Waiting = {
    name: AccentName;
    options: AccentOptions;
    wait: number;
}[];
/**
 * Takes an accent asked for `lead` seconds ahead of its word, so that the head's stroke starts as the word does.
 * With room for the whole preparation it waits in `waiting` and fires later with all of it. With less room it fires
 * now and leaves out the part of the preparation that does not fit. With no lead, or one shorter than the head's own
 * wait, it fires now with no preparation.
 */
export declare function askAccent(state: Accents, waiting: Waiting, name: AccentName, feel: AccentFeeling, lead: number | undefined, options?: AccentOptions, random?: (() => number) | null): undefined;
/** Moves the waiting accents on by `dt` seconds and fires the ones that are due. A frame's own lateness comes off the start of the accent. */
export declare function dueAccents(state: Accents, waiting: Waiting, feel: AccentFeeling, dt: number, random?: (() => number) | null): void;
/** The wave the accent in flight has yet to send: seconds until its beat, and whether the head's stroke has begun. Null for none. */
export declare function accentRipple(state: Accents): {
    wait: number;
    begun: boolean;
    up: number;
    across: number;
    speed: number;
} | null;
/** The wave has set off, or been given up. */
export declare function rippleDone(state: Accents): void;
/** True once, when the blink that follows the accent in flight is due. */
export declare function accentBlink(state: Accents): boolean;
/**
 * Says how loud the voice is just now, 0 to 1, or null for a voice with no words. `amount` is how many times its full
 * size the voice's movement is shown at: the feeling's size, in the library. Call it each frame while
 * the figure speaks, and with 0 when it does not.
 */
export declare function voicing(state: Accents, level: number | null, amount: number): void;
/** How loud a voice with no words is, `clock` seconds in: a bump for each syllable, in phrases with a breath between. */
export declare function babble(clock: number): number;
/** Sends every number back to rest from where it is when the activity changes. */
export declare function calmAccents(state: Accents): void;
/** Puts every number at rest at once. For a still. */
export declare function restAccents(state: Accents): void;
/** How far the head and body have travelled under the accent and the voice, down and across. A full-size move is about 1. */
export declare function accentTravel(state: Accents): {
    down: number;
    across: number;
};
/** Moves every number on by `dt` seconds, in small equal steps. */
export declare function accenting(state: Accents, dt: number): void;
/** What the trail does to the loose parts just now. With the trail at rest every number is 0. */
export type Layers = {
    /** Added to how far the colours have travelled across, up and round. */
    flowX: number;
    flowY: number;
    swirl: number;
    /** What the fine spikes' height is multiplied by. 1 at rest. */
    fur: number;
    /** How far the spikes that are up slide across and up, in ball radii. */
    slideX: number;
    slideY: number;
};
export declare const newLayers: () => Layers;
/**
 * Writes the follow-through into `out`. The colour field slides the way the head went, late, and comes back:
 * the slide is an offset on the colours' travel and is never added into it.
 * The fine spikes stand taller while the head is away from rest and dip a little under their height as it settles,
 * and the ones the waves have raised slide the way the head went, as the colours do.
 */
export declare function accentLayers(state: Accents, out: Layers): Layers;
/** The share of its own motion the figure has stopped, 0 to 1. */
export declare const accentPause: (state: Accents) => number;
/** How many times its speed is added to the colours' flow just now. */
export declare const accentPush: (state: Accents) => number;
/**
 * The head's turn to the side with the accent's on top, as a share of its full turn towards the pointer. `own` is the turn it has
 * from the pointer. The two together go no further than a fifth of a turn past a full one, or past `own` when that is further. With no accent it is `own` exactly.
 */
export declare function accentTurn(state: Accents, own: number): number;
/** How far the shoulders have shifted sideways, in units. */
export declare const accentSway: (state: Accents) => number;
/**
 * Keeps a number under `most`, either side of 0. Up to `free` it is returned as it is.
 * Past that the rest is eased in: the number never reaches `most` and never turns a corner. 0 gives 0.
 */
export declare function held(value: number, [free, most]: readonly [number, number]): number;
/** Writes a feeling with the accent's offsets on top into `out`. At rest `out` is the feeling exactly. */
export declare function accented(feeling: Feeling, state: Accents, out: Feeling): Feeling;
export {};
