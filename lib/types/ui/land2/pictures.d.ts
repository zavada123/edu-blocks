import type { PictureId } from "../../core/land2/story.ts";
import { type Brush } from "./brush.ts";
/** `emptyPage`: the last page of the Book, which the player writes. */
export declare const paintPicture: (b: Brush, id: PictureId, t: number, emptyPage: boolean) => void;
