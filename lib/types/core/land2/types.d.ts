import type { Box } from "../python/boxes.ts";
import type { PyToolCall, PyTools } from "../python/interpreter.ts";
import type { Value } from "../python/values.ts";
import type { Action } from "../world.ts";
import type { PersonId } from "./people.ts";
/**
 * «Земля коду 2.0»: each chapter is a place with its own game (a road, a till, bells, a needle, a tower). The rules of
 * a place turn a program and one day into a list of events, the same every time. The scenes in `ui/land2` draw them.
 */
export type PlaceId = "road" | "shop" | "bells" | "cloth" | "fort" | "own";
export type Point = readonly [x: number, y: number];
/** 0 is right, 1 is down, 2 is left, 3 is up. */
export type Dir = 0 | 1 | 2 | 3;
export type Goods = "білий" | "житній" | "бублик" | "мед";
export type Foe = "гоблін" | "факел" | "вівця" | "ватажок";
export type Thread = "червона" | "чорна" | "синя" | "жовта" | "зелена";
/** A customer: what they buy and how much money they give. */
export interface Guest {
    readonly who: PersonId;
    readonly money: number;
    readonly count: number;
    readonly goods: Goods;
}
interface Labelled {
    readonly label: string;
}
export interface RoadDay extends Labelled {
    readonly kind: "road";
    readonly start: Point;
    readonly dir: Dir;
    readonly cells: ReadonlyArray<Point>;
    readonly goal: Point;
    readonly look: "robot" | "tower" | "town";
}
export interface ShopDay extends Labelled {
    readonly kind: "shop";
    /** Who this run serves. */
    readonly queue: ReadonlyArray<Guest>;
    /** Who stands in the line on the picture: the queue and, in the first shop, the customers of the next runs. */
    readonly line: ReadonlyArray<PersonId>;
}
export interface BellDay extends Labelled {
    readonly kind: "bells";
    readonly tune: ReadonlyArray<string>;
    /** «Щедрик» is around the high «до». */
    readonly high: boolean;
}
export interface ClothDay extends Labelled {
    readonly kind: "cloth";
    /** The colour of each stitch of the sample by its cell, `"x,y"`. */
    readonly target: ReadonlyMap<string, Thread>;
}
export interface FortDay extends Labelled {
    readonly kind: "fort";
    readonly wave: ReadonlyArray<{
        readonly who: Foe;
        readonly distance: number;
    }>;
}
export type Day = RoadDay | ShopDay | BellDay | ClothDay | FortDay;
export type RoadEvent = {
    readonly k: "turn";
    readonly x: number;
    readonly y: number;
    readonly dir: Dir;
    readonly from: Dir;
} | {
    readonly k: "step";
    readonly x: number;
    readonly y: number;
    readonly fx: number;
    readonly fy: number;
    readonly dir: Dir;
    readonly good: boolean;
};
/** `at` is the number of the customer in the queue; `earned` is the money of the day so far. */
interface Served {
    readonly at: number;
    readonly earned: number;
}
export type ShopEvent = (Served & {
    readonly k: "ask";
    readonly prompt: string;
    readonly answer: string;
    readonly part: "want" | "kind" | "pay";
    readonly coins: number;
}) | (Served & {
    readonly k: "total";
    readonly sum: number;
    readonly good: boolean;
    readonly last: boolean;
}) | (Served & {
    readonly k: "change";
    readonly change: number;
    readonly good: boolean;
}) | (Served & {
    readonly k: "refuse";
    readonly good: boolean;
});
export interface BellEvent {
    readonly k: "ring";
    readonly note: string;
    readonly good: boolean;
}
export interface ClothEvent {
    readonly k: "stitch";
    readonly x: number;
    readonly y: number;
    readonly color: Thread;
    readonly good: boolean;
}
export type Shot = "fire" | "shoot" | "pour" | "open" | "idle";
/** `i` is the number of the one who came; `hits` are the hits so far, with this one. */
interface AtGate {
    readonly i: number;
    readonly who: Foe;
    readonly distance: number;
}
export type FortEvent = (AtGate & {
    readonly k: "come";
}) | (AtGate & {
    readonly k: Shot;
    readonly hits: number;
    readonly power: number;
    readonly land: number;
    readonly good: boolean;
});
export type LandEvent = RoadEvent | ShopEvent | BellEvent | ClothEvent | FortEvent;
/** An event with the line of the program that made it and the variables at that moment. */
export type Shown<E = LandEvent> = E & {
    readonly line: number;
    readonly boxes: ReadonlyArray<Box>;
};
/** The rules of a place for one run of a program. Each method can stop the run (`fail`). */
export interface World {
    readonly act?: (action: Action) => void;
    readonly input?: (prompt: string, line: number) => string;
    readonly tool?: (call: PyToolCall, line: number) => Value;
    /** What is still missing when the program has ended, or null when the day is done. */
    readonly end: () => string | null;
}
export interface RunOf {
    /** Number of the stage in its place. */
    readonly at: number;
    /** «Свій твір»: no right answer. */
    readonly free: boolean;
}
export type Emit = (event: LandEvent) => void;
export interface Stage {
    readonly name: string;
    readonly about: string;
    readonly hint: string;
    /** The program it opens with. A stage without one opens with the program of the stage before (`before`). */
    readonly start?: string;
    readonly solution: string;
    /** Pieces of code that the player can put in with one touch. */
    readonly chips: ReadonlyArray<string>;
    readonly won: string;
    /** Most commands a program may have. */
    readonly limit?: number;
    readonly tools?: PyTools;
    readonly days: ReadonlyArray<Day>;
}
export interface FreePlay {
    readonly start: string;
    readonly samples: ReadonlyArray<{
        readonly name: string;
        readonly code: string;
    }>;
}
export interface Place {
    readonly id: PlaceId;
    readonly name: string;
    /** What the player learns here, in two or three words. */
    readonly idea: string;
    readonly tools?: PyTools;
    /** The stage of another place whose program the first stage goes on with. */
    readonly after?: readonly [PlaceId, number];
    readonly free?: FreePlay;
    readonly stages: ReadonlyArray<Stage>;
    readonly make: (day: Day, emit: Emit, run: RunOf) => World;
}
export {};
