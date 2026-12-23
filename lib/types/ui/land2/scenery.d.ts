import { type Brush } from "./brush.ts";
/** Parts of the village that more than one picture shows. */
export declare const drawBelfry: (b: Brush, x: number, y: number, ringing: boolean, t: number) => void;
export declare const drawWindmill: (b: Brush, x: number, y: number, turn: number, lit: boolean) => void;
/** Three houses. A lit house has light in it and smoke over the chimney. */
export declare const drawHouses: (b: Brush, lit: boolean, t: number) => void;
/** The sky from `top` to `low`, and two hills. */
export declare const drawLand: (b: Brush, top: string, low: string, hills: string) => void;
