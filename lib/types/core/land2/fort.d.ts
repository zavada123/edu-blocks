import type { Foe, Place, World } from "./types.ts";
/** Hits that break the shield of the chief. */
export declare const SHIELD = 3;
/** The function that the tower calls each time somebody comes to the bridge. */
export declare const DEFEND = "defend";
export declare const fort: Place;
/** What the tower does by itself around each call of `defend`. */
export interface Gate extends World {
    readonly come: (i: number, who: Foe, distance: number) => void;
    readonly leave: () => void;
}
export declare const isGate: (world: World) => world is Gate;
