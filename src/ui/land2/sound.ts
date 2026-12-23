import { NOTES } from "../../core/land2/bells.ts"
import type { LandEvent } from "../../core/land2/types.ts"

/** Sounds of the game. The page makes them itself: there are no files to load. */
export interface Sound {
  /** A browser lets a page sound only after a touch: call it from a click. */
  readonly wake: () => void
  readonly setLoud: (loud: boolean) => void
  /** `high`: the tune is around the high «до». */
  readonly play: (event: LandEvent, high: boolean) => void
  readonly win: () => void
  readonly close: () => void
}

const PITCH: ReadonlyArray<number> = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77]
const HIGH_DO = 1046.5
const QUIET = 0.0001
/** A bell is a few tones at once: how much higher, how loud and how long each is. */
const BELL_TONES = [
  [1, 0.22, 1.6],
  [2, 0.1, 1],
  [2.76, 0.06, 0.6],
  [5.4, 0.03, 0.3]
] as const

export const makeSound = (): Sound => {
  let audio: AudioContext | null = null
  let loud = true

  const tone = (pitch: number, length: number, volume: number, delay = 0, type: OscillatorType = "sine") => {
    if (!loud || audio === null) return
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    const start = audio.currentTime + delay
    oscillator.type = type
    oscillator.frequency.value = pitch
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(QUIET, start + length)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + length)
  }

  const chime = (note: string, high: boolean) => {
    const pitch = high && note === "до" ? HIGH_DO : (PITCH[NOTES.indexOf(note)] ?? HIGH_DO)
    for (const [times, volume, length] of BELL_TONES) tone(pitch * times, length, volume)
  }

  const play = (e: LandEvent, high: boolean) => {
    switch (e.k) {
      case "ring":
        return chime(e.note, high)
      case "stitch":
        return tone(e.good ? 500 + e.x * 40 : 140, 0.08, 0.08, 0, "triangle")
      case "step":
        return tone(e.good ? 240 : 110, 0.07, 0.1, 0.1, "triangle")
      case "turn":
        return tone(420, 0.08, 0.06, 0, "triangle")
      case "ask":
        return tone(1200, 0.15, 0.1, 0.7)
      case "total":
      case "change":
        return tone(e.good ? 1500 : 180, 0.3, 0.12, 0.2)
      case "refuse":
        return tone(e.good ? 420 : 160, 0.3, 0.12, 0.2)
      case "come":
        return tone(220, 0.25, 0.1, 0.1, "triangle")
      case "fire":
        tone(160, 0.2, 0.2, 0.2, "square")
        return tone(70, 0.5, 0.3, 1.2, "sawtooth")
      case "shoot":
        tone(900, 0.08, 0.1, 0.48, "triangle")
        return e.good ? tone(200, 0.25, 0.16, 0.84, "square") : undefined
      case "pour":
        for (const delay of [0.2, 0.35, 0.5]) tone(700 - delay * 500, 0.2, 0.08, delay)
        return
      case "open":
        tone(180, 0.3, 0.12, 0.1, "sawtooth")
        return e.good ? tone(520, 0.3, 0.1, 0.8, "triangle") : undefined
      case "idle":
        return tone(110, 0.7, 0.16, 0.2, "sawtooth")
    }
  }

  return {
    wake: () => {
      // A browser without sound plays the game in silence.
      if (typeof AudioContext === "undefined") return
      audio ??= new AudioContext()
      void audio.resume()
    },
    setLoud: (next) => {
      loud = next
    },
    play,
    win: () => [0, 2, 4].forEach((n, i) => tone(PITCH[n] ?? HIGH_DO, 0.5, 0.12, i * 0.12)),
    close: () => {
      void audio?.close()
      audio = null
    }
  }
}
