import { type Box } from "../python/boxes.ts";
import type { Place, PlaceId, RunOf, Shown, Stage } from "./types.ts";
/** The places in the order of the story. */
export declare const PLACES: ReadonlyArray<Place>;
export declare const placeOf: (id: PlaceId) => Place;
export declare const isPlaceId: (id: string) => id is PlaceId;
export declare const stageOf: (place: Place, at: number) => Stage;
/** The stage whose program the next one goes on with: in a growing game it can be in an earlier place. */
export declare const before: (place: Place, at: number) => readonly [PlaceId, number] | null;
/** The program a stage opens with: its own, or the solution of the stage before. */
export declare const startOf: (place: Place, at: number) => string;
/** How many commands a program has: a loop or an `if` is one, and so is each command inside it. Null: it has a mistake. */
export declare const commandsOf: (source: string) => number | null;
/** What happened on one day. */
export interface DayResult {
    readonly ok: boolean;
    /** What went wrong, or null. */
    readonly text: string | null;
    readonly line: number | null;
    /** The mistake is in the code itself, not in what the program did. */
    readonly inCode: boolean;
    readonly events: ReadonlyArray<Shown>;
    /** The variables when the program ended. */
    readonly boxes: ReadonlyArray<Box>;
    readonly printed: ReadonlyArray<string>;
}
/** Runs a program on every day of a stage. It stops at the first day that the program does not pass. */
export declare const judgeLand: (place: Place, source: string, run: RunOf) => ReadonlyArray<DayResult>;
/** True when the program passes every day of the stage. */
export declare const passes: (place: Place, at: number, source: string) => boolean;
