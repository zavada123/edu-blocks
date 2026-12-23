import type { Place, PlaceId } from "./types.ts";
/** What the player has done. The page keeps it as text (`encodeLand2`, `decodeLand2`). */
export interface Land2Save {
    /** The program of each stage by its key (`stageKey`, `freeKey`). */
    readonly codes: Readonly<Record<string, string>>;
    /** Keys of the stages that are done. */
    readonly won: ReadonlyArray<string>;
    /** Keys of the stages whose talk the player has seen. */
    readonly seen: ReadonlyArray<string>;
    /** Where the player was last time. */
    readonly last: {
        readonly place: PlaceId;
        readonly at: number;
    } | null;
    /** Every stage is open, to look at the game without playing it through. */
    readonly allOpen: boolean;
}
export declare const NEW_LAND2_SAVE: Land2Save;
export declare const stageKey: (place: PlaceId, at: number) => string;
export declare const freeKey: (place: PlaceId) => string;
export declare const isWon: (save: Land2Save, place: PlaceId, at: number) => boolean;
export declare const isStageOpen: (save: Land2Save, place: PlaceId, at: number) => boolean;
/** A chapter opens after the one before it, so nobody starts in the middle of the story. */
export declare const isPlaceOpen: (save: Land2Save, place: Place) => boolean;
/** The first stage of the place that is not done yet, or its last one. */
export declare const furthest: (save: Land2Save, place: Place) => number;
/** Reads a kept save. Text that is not a save, or a part of it that is broken, counts as a new one. */
export declare const decodeLand2: (text: string | null) => Land2Save;
export declare const encodeLand2: (save: Land2Save) => string;
