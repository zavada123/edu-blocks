import type { ClothEvent, Day, LandEvent, Point, Shown } from "../../core/land2/types.ts";
import type { Brush } from "./brush.ts";
/** What a scene draws: the day, the events that are over, and the event that goes on now. */
export interface Look<D = Day, E = LandEvent> {
    readonly day: D;
    readonly past: ReadonlyArray<Shown<E>>;
    /** The event that goes on now. */
    readonly now: Shown<E> | null;
    /** How much of it has gone, from 0 to 1. */
    readonly p: number;
    /** Time for the things that always move, in milliseconds. */
    readonly t: number;
    /** The number of the stage in its place. */
    readonly at: number;
    readonly free: boolean;
    /** The run is over and something is wrong. */
    readonly over: boolean;
    /** The stage is done. */
    readonly won: boolean;
    readonly pointer: Point | null;
    /** The pattern that the player embroidered: it hangs in the shop. */
    readonly towel: ReadonlyArray<ClothEvent>;
}
export type SceneOf<D, E> = (b: Brush, look: Look<D, E>) => void;
