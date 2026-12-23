/** Drawing on the field of «Земля коду 2.0»: sprites from the asset packs and simple shapes. */
export declare const WIDTH = 720;
export declare const HEIGHT = 420;
/** Every picture of the game by its name here. The files are in the public (CC0) packs of `assets/`. */
declare const FILES: {
    readonly knight: "tiny-swords/units/warrior/blue.png";
    readonly archer: "tiny-swords/units/archer/blue.png";
    readonly goblin: "tiny-swords/units/goblin-tnt/red.png";
    readonly torch: "tiny-swords/units/goblin-torch/red.png";
    readonly chief: "tiny-swords/units/goblin-torch/purple.png";
    readonly sheep: "tiny-swords/resources/sheep.png";
    readonly tree: "tiny-swords/resources/tree.png";
    readonly tower: "tiny-swords/buildings/tower-blue.png";
    readonly "house-blue": "tiny-swords/buildings/house-blue.png";
    readonly "house-yellow": "tiny-swords/buildings/house-yellow.png";
    readonly explosion: "tiny-swords/effects/explosion.png";
    readonly fire: "tiny-swords/effects/fire.png";
    readonly book: "ninja-adventure/items/object/book.png";
    readonly honey: "ninja-adventure/items/food/honey.png";
    readonly coin: "ninja-adventure/items/treasure/gold-coin.png";
    readonly cat: "ninja-adventure/actor/animal/cat/sprite-sheet.png";
    readonly robot: string;
    readonly "face-baba": string;
    readonly "face-robot": string;
    readonly "face-panas": string;
    readonly "face-solomia": string;
    readonly "face-child": string;
};
export type SpriteName = keyof typeof FILES | `person-${string}`;
export type Sprites = ReadonlyMap<string, HTMLImageElement>;
/** Starts loading every picture. `packs` is where the asset packs are. */
export declare const loadSprites: (packs: string) => Sprites;
export type Shape = readonly [x: number, y: number, w: number, h: number];
export interface Brush {
    readonly g: CanvasRenderingContext2D;
    /** The player asked for less motion: snow and flags stand still. */
    readonly calm: boolean;
    readonly rect: (color: string, x: number, y: number, w: number, h: number, r?: number) => void;
    readonly disc: (color: string, x: number, y: number, r: number) => void;
    readonly oval: (color: string, x: number, y: number, rx: number, ry: number) => void;
    readonly text: (words: string | number, x: number, y: number, size?: number, color?: string, align?: CanvasTextAlign, weight?: number) => void;
    /** Words of somebody: the tail of the bubble points to `x`. */
    readonly bubble: (words: string, x: number, y: number, color?: string) => void;
    /** A part of a picture (`from`) in a place of the field (`to`). */
    readonly part: (name: SpriteName, from: Shape, to: Shape, flip?: boolean) => void;
    /** A frame of a sheet of square cells, with its centre at `x`, `y`. */
    readonly frame: (name: SpriteName, cell: number, n: number, x: number, y: number, size: number, flip?: boolean) => void;
    readonly whole: (name: SpriteName, x: number, y: number, scale: number) => void;
    /** A filled outline. */
    readonly shape: (color: string, draw: (g: CanvasRenderingContext2D) => void) => void;
    readonly snow: (t: number, flakes: number, slowness: number) => void;
}
export declare const makeBrush: (g: CanvasRenderingContext2D, sprites: Sprites, calm: boolean) => Brush;
export declare const ease: (p: number) => number;
export declare const lerp: (a: number, b: number, p: number) => number;
/** The frame of a loop of `length` pictures that change every `ms`. */
export declare const beat: (t: number, ms: number, length: number) => number;
export {};
