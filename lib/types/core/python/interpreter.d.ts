import type { Probe } from "../hero.ts";
import type { Action, StockKind } from "../world.ts";
import { type PythonMethod } from "./api.ts";
import type { Body } from "./ast.ts";
import { type Value } from "./values.ts";
/**
 * Runs the tree of a program. Synchronous and pure apart from the host, so the browser and the server get the same
 * run. Every statement and expression is a step; a program that takes too many stops, so an endless loop cannot
 * hang a tab or the server.
 */
/** Steps of the interpreter in one run. A course program needs a few thousand. */
export declare const MAX_PY_STEPS = 200000;
/** Functions running inside each other. */
export declare const MAX_PY_DEPTH = 100;
/** What the program can reach outside itself: the hero, and the output of `print`. */
export interface PyHost {
    /** The hero acts. Throws `Halt` when the run is over. `globals` are the program's variables at this moment. */
    readonly act: (action: Action, line: number, globals: ReadonlyMap<string, Value>) => void;
    readonly sense: (probe: Probe) => boolean;
    /** «скільки ‹…› у коморі»: what lies in the barn now. */
    readonly count?: (kind: StockKind) => number;
    /** Whether the level opens this method. */
    readonly allows: (method: PythonMethod) => boolean;
    readonly print: (text: string) => void;
    /** The next answer to `input()`, from the level. Throws a `PyError` when there is none. */
    readonly input: (prompt: string, line: number) => string;
    /** Called once when the program stops, for any reason, with its variables at that moment. */
    readonly stopped?: (globals: ReadonlyMap<string, Value>) => void;
    /** Called when the program calls one of its own functions that has parameters, with the values it got. */
    readonly called?: (name: string, args: ReadonlyArray<Value>) => void;
    /** The things of the place besides the hero, with the methods of each: `{ bell: ["ring"] }`. */
    readonly tools?: PyTools;
    /** The program calls a method of such a thing. `globals` are its variables at this moment. */
    readonly tool?: (call: PyToolCall, line: number, globals: ReadonlyMap<string, Value>) => Value;
}
export type PyTools = Readonly<Record<string, ReadonlyArray<string>>>;
/** `bell.ring("до")` as the host gets it. */
export interface PyToolCall {
    readonly tool: string;
    readonly method: string;
    readonly args: ReadonlyArray<Value>;
}
/** The run stops with no error: the hero is done, or the program ran too long. */
export declare class Halt {
    readonly tooLong: boolean;
    constructor(tooLong: boolean);
}
/** The interpreter's work, step by step: it gives the turn away after each action of the hero (`ProgramSteps`). */
type Steps<T> = Generator<void, T, boolean>;
/** Runs a program. It gives the turn away after each action, and stops (`Halt`) when resumed with true. */
export declare const execute: (program: Body, host: PyHost) => Steps<void>;
export {};
