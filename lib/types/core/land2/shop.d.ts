import type { Goods, Place } from "./types.ts";
export declare const PRICES: Readonly<Record<Goods, number>>;
/** The till of the shop. One program grows here stage by stage, and 20 years later it goes on in the player's own shop. */
export declare const shop: Place;
export declare const own: Place;
