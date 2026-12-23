import { type RefObject } from "react";
import type { Place, Shown } from "../../core/land2/types.ts";
import type { Box } from "../../core/python/boxes.ts";
import type { Sound } from "./sound.ts";
/** Plays the run of a program on the field: event by event, day by day. */
/** What the field shows now. It changes many times a second, so it is not a state of React. */
export interface Motion {
    readonly past: ReadonlyArray<Shown>;
    readonly now: Shown | null;
    /** When `now` started (`performance.now()`), and how long it goes, in milliseconds. */
    readonly since: number;
    readonly length: number;
    readonly over: boolean;
}
export type Tone = "plain" | "good" | "bad";
export interface Message {
    readonly text: string;
    readonly tone: Tone;
}
export interface RunView {
    readonly running: boolean;
    readonly day: number;
    /** Whether each day that has been played is right. */
    readonly marks: ReadonlyArray<boolean>;
    readonly line: number | null;
    readonly wrong: boolean;
    readonly boxes: ReadonlyArray<Box>;
    readonly message: Message;
}
export interface Run {
    readonly view: RunView;
    readonly motion: RefObject<Motion>;
    readonly start: (source: string) => void;
    /** Plays the tune of a stage of bells as it must sound. */
    readonly listen: () => void;
    readonly stop: (message: string) => void;
    readonly say: (message: Message) => void;
    /** The program has changed: the marks in it are of the old one. */
    readonly forget: () => void;
}
export declare const useRun: (options: {
    readonly place: Place;
    readonly at: number;
    readonly free: boolean;
    readonly calm: boolean;
    readonly sound: Sound;
    readonly hello: string;
    /** Every day is right. Gives the words for the player. */
    readonly onDone: () => string;
}) => Run;
