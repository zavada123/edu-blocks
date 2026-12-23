import type { PlaceId } from "./types.ts";
/** The story: who speaks before and after each stage, and the page of the Book that the stage gives back. */
export type Speaker = "baba" | "robot" | "knight" | "panas" | "solomia" | "child" | "chief" | "buts" | "kyrylo" | "halia" | "tale" | "who" | "book";
export declare const SPEAKERS: Readonly<Record<Speaker, string>>;
/** Pictures that take the place of the field while somebody speaks. */
export type PictureId = "village" | "book" | "guard" | "stand" | "night" | "morning" | "cave" | "stove" | "years";
/** The picture of a line stays until another line names the next one, or null for the field. */
export type Line = readonly [who: Speaker, words: string] | readonly [who: Speaker, words: string, picture: PictureId | null];
export interface StageStory {
    readonly before: ReadonlyArray<Line>;
    readonly after: ReadonlyArray<Line>;
    readonly page: string;
}
export interface Chapter {
    readonly title: string;
    /** What the player wants to find out in this chapter. */
    readonly question: string;
    readonly stages: ReadonlyArray<StageStory>;
}
export declare const STORY: Readonly<Record<PlaceId, Chapter>>;
