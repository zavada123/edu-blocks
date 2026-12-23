import { type Value } from "../python/values.ts";
import type { Day, Emit, RunOf, World } from "./types.ts";
/** The run stops because the day went wrong, not because the program has a mistake in its code. */
export declare class Stop {
    readonly text: string;
    constructor(text: string);
}
export declare const fail: (text: string) => never;
export declare const oneArg: (call: string, args: ReadonlyArray<Value>, line: number, sample: string) => Value;
export declare const noArgs: (call: string, args: ReadonlyArray<Value>, line: number) => void;
export declare const wholeNumber: (call: string, value: Value, line: number) => number;
type DayOf<K extends Day["kind"]> = Extract<Day, {
    readonly kind: K;
}>;
/** The rules of a place get only the days of their own kind. */
export declare const rulesFor: <K extends Day["kind"]>(kind: K, make: (day: DayOf<K>, emit: Emit, run: RunOf) => World) => (day: Day, emit: Emit, run: RunOf) => World;
export {};
