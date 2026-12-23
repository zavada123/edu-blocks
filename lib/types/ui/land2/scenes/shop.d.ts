import type { ShopDay, ShopEvent } from "../../../core/land2/types.ts";
import { type Brush } from "../brush.ts";
import type { Look } from "../look.ts";
/** The till: the knight behind the counter, goods on the shelves, and a queue of customers. */
/** How much the shop has grown: the stages of Panas's shop go from 0 to 3, the stages of the player's own shop from 4. */
export declare const OWN_SHOP = 4;
/** `step` is how much the shop has grown (`OWN_SHOP`). */
export declare const drawShop: (b: Brush, look: Look<ShopDay, ShopEvent>, step: number) => void;
