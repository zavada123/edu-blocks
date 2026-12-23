<h1 align="center">edu-blocks</h1>

<p align="center">
  <b>A game-based block programming trainer for grades 3–6, with Scratch 3-style blocks.</b><br>
  Students program a ninja through a winter village, carry firewood, catch fish and earn stars. Programs are graded by a small deterministic interpreter that also runs on the server.
</p>

<p align="center">
  <a href="https://github.com/zavada123/edu-blocks/actions/workflows/pages.yml"><img alt="Build and deploy" src="https://github.com/zavada123/edu-blocks/actions/workflows/pages.yml/badge.svg?branch=main"></a>
  <a href="https://zavada123.github.io/edu-blocks/"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-2ea44f?logo=githubpages&logoColor=white"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black">
</p>

<p align="center">
  <a href="https://zavada123.github.io/edu-blocks/"><b>Live demo</b></a> ·
  <a href="https://github.com/zavada123/edu-blocks/actions/workflows/pages.yml"><b>CI &amp; deploys</b></a> ·
  <a href="#installation">Installation</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#api">API</a>
</p>

<p align="center">
  <a href="https://zavada123.github.io/edu-blocks/"><img src="docs/screenshot.png" alt="edu-blocks: a pixel-art winter village with a ninja next to a Scratch-style block program" width="800"></a>
</p>

## Why

Young students meet programming through Scratch, but a free-form Scratch project is hard to grade. `edu-blocks` keeps the exact look and wording of Ukrainian Scratch 3 blocks and wraps them in short levels with a clear goal and a reason for it: the stove went out, so fetch the firewood; the tea needs water, so walk to the well. A level gives 1–3 stars, and shorter programs earn more. The same check runs in the browser and on your server, so the student always sees the grade the server will give.

The student-facing interface is in Ukrainian. It was built for [EduProstir](https://eduprostir.com), a Ukrainian learning platform. The demo's crystal rewards and small hero shop are only an example: in EduProstir the server awards them.

## Features

- **Real Scratch 3 blocks:** the same shapes and the same Ukrainian names ("повторити", "якщо … то", "інакше", "повторити до", "не", "коли прапорець натиснуто"), so students move to real Scratch easily.
- **Hero blocks:** "step forward", "turn left", "turn right", "take", and the sensing questions "wall ahead?", "anything here?", "reached the goal?".
- **One concept per level:** every level unlocks only its own blocks.
- **Animated runs on a canvas:** the hero walks, swings, lifts what it takes, bumps into walls and falls into traps; enemies walk up, raise their weapons and strike. The block that makes each action lights up.
- **A time line under the field:** pause, a step back or forward, a slider to any moment of the run, and the speed from ×0.5 to ×4. The block of the action on the field lights up as the student steps through, so they see what each block did.
- **Story scenes** (`scene`): any season, a path, pond ice or a bridge, items and a goal, and houses around. Pixel art from Tiny Swords (see below). The item and goal ids are the old ones; the game names and draws them as Tiny Swords has them: `crystal` gold, `wood` firewood, `apple` mushrooms, `fish` meat, `key` an arrow, `campfire` campfires that light up, `carrot` pumpkins, `egg` lambs; the goals `flag` a signpost, `well` a spring, `grandma` and `home`.
- **A meadow around every level** doubles the cells on the map; it is scenery only.
- **XP and hero levels:** a run gives XP for the level tier (`tier`: intro, practice or challenge), for each star and for a pass at the first try. The hero gets only the part above the best earlier run, so replays give nothing to farm.
- **Clear feedback:** the hero hit an obstacle, the program ended too early, the loop never ends. Each level has a ladder of three hints (`hints`: a nudge, the idea, a frame of blocks with gaps), opened one at a time in the verdict, and a level that brings a new block gives the hero a thing (`gift`): boots for «крок уперед», a drum for «повторити». They speak of blocks, so a course level played in Python keeps its single `hint` (`speaksTo`). On a level with «лічильник», «Змінні» under the blocks show the counter as the run plays (`counterBoxes`).
- **Mobile-first layout:** field on top, blocks below, a palette without the category column, drag blocks with a finger.
- **Large mode** for grade 3.
- **Coins and a hero shop:** a run gives coins for the level tier and each star (only above the best earlier run). Four heroes open with the hero level (ninja, robot, rover, bee), and six more are sold for 60–250 coins (knight, eskimo, forest girl, traveller, samurai, gold knight). Your app keeps the coins and the purchases.
- **Хутір 2.0, a farm to automate** (`farmDay`, `runFarmDay`, `checkOrder`): a farm that stays from day to day. A working day is a run of a fixed number of turns (`turns`): the worker does the student's program, usually a loop for ever, wood grows again on the cut trees (`regrow`) and a sown pumpkin ripens on its bed (`grow`, «посіяти», «тут порожня грядка?», `hero.sow()`, `hero.bed_empty()`). What reaches the barn is the yield (`farmReport`, by kind and by turn). Orders of the village ask for a yield in one day on three different days; «Ефективно» asks for it sooner and «Універсально» on a bigger farm, so a better algorithm, not more days, opens the beds, the basket, the long day and the cart. See «Farm» below.
- **Хутір, the hero's estate** (`estateDay`): the student writes a morning routine once, and every new day checks it on a new map: other apples are ripe, the end of the yard is snowed in, the hens lay or not. Days come from passed levels, the harvest pays coins, and upgrades for coins (more trees, a carrot bed, a hen house) make a routine learned by heart stop working.
- **Python code, as in Tynker or CodeCombat** (`edu-blocks/python`): the same levels with a code editor instead of blocks. `hero.move()`, `while not hero.at_finish():`, functions, variables and lists; the line the hero acts on lights up, and every mistake is explained in Ukrainian with its line.
- **«Python: перші кроки»** (`pythonLevels`, `pythonStartChapters`, `courseChapters("python")`, `chapterLabel`): six small chapters only for Python, before the course, for students who have never written code: «Команди героя» (the hero moves from the first line, `print` is one more command, and «Виправ робота» has the three usual mistakes), «Змінна» (a variable, explained once as a box with a name; the first levels have the commands already written), «Рахуємо», «Що лежить у змінній» (words, whole numbers, numbers with a dot, True/False), «Питаємо» (`input()` with answers in words) and «Слова чи число» (`3 + 4 = 34?`, `int`, `float`, `str`, small problems). Each level brings one idea in a lesson of two or three short sentences (`lesson`) and its own starter code (`starter`); a word such as «змінна» or «метод» comes only after the student has seen the thing. Each level has a ladder of hints (`hints`: a nudge, the idea, a frame with gaps), opened one step at a time in the verdict, and a level that brings a new command gives the hero a thing (`gift`). Under the code, «Змінні» show the variables of the program as the run plays (`Frame.boxes`, `RunResult.boxes`, `boxesOf`): `5` and `"5"` look different. `input()` gets its answers from the level (`inputs`, per field), so with fields of other answers the answer cannot be written in by hand. `uses` makes a level pass only when the program uses a variable, `print`, `input`, `int`, `float` or `str`, and `prints` asks for a printed line. Reference solutions are in `pythonSolutions`.
- **«Продовжити звідси»:** when a program simply ends before the goals, the student can go on from where the hero stopped with a new piece instead of starting over. The pieces are joined into one program and judged from the start, so the server checks the same program. More than one piece gives at most 2 stars (not in the first chapter), and on the estate it is work by hand: no bonus of a full day.
- **Storehouse and trips** (`H` on the map, `capacity`, the goal `store`): the hero carries at most `capacity` things, puts them down with «віднести на склад» on the storehouse, and asks «руки повні?» and «тут склад?». One program must make as many trips as each field needs.
- **Moving enemies** (`walk: "patrol"` with a `route`, `sees: "line"`): a patrol walks its route round and round; a guard that sees the hero in its row or column, not through walls, shows «!» and comes for them. «зачекати» lets the hero stand a turn, so a program can wait for an enemy and strike it.
- **Levers and gates** (`L` lever off, `l` lever on, `G` gate): a gate is shut like a wall until every lever is on. «потягнути важіль» switches the lever under the hero, so pulling one that is already on shuts the gates again. «тут важіль?» and «важіль увімкнено?» let a program pull only the levers that are off: «якщо тут важіль? і не важіль увімкнено?».
- **«тут ‹…›?»** (`itemIs`, `hero.item_is("carrot")`): a question with a drop-down of the item kinds on the level (`itemsAt`, then `item`). The goal `{ type: "pick", item }` asks to take every item of that kind and leave the others.
- **Broken robot levels** (`broken`): the level opens with a program that has a mistake, and the student finds and fixes it.
- **«Правда чи ні»:** a chapter where a condition is built from parts with «і», «або» and «не».
- **«Як це в Python»** under the blocks: the student's blocks as Python code, updated with each block.
- **Several fields per level** (`fields`): one program must pass two or three maps, so memorized steps do not work and the student writes a real algorithm.
- **Deterministic grading:** an interpreter that follows Scratch 3's execution order, tested against the TurboWarp VM on hundreds of random programs.

## Installation

Install straight from GitHub and pin a commit. The built package is committed in `lib/`, so nothing is compiled on install.

```bash
npm install github:zavada123/edu-blocks#<commit>
```

`edu-blocks/react` already bundles the Scratch VM and the block editor, so your bundler needs no extra configuration. Peer dependencies: `react` and `react-dom` 19 or newer.

Block icons live in `edu-blocks/blocks-media/`. Copy them to your site's public folder and pass that path as `media`.

## Usage

### Describe a level

A level is a `Level`: the map, the available blocks and the goal. No code is needed.

```ts
import type { Level } from "edu-blocks/core"

const level: Level = {
  id: "g4-repeat",
  grade: 4,
  title: "Повторення",
  task: ["Збери всі п'ять кристалів.", "Спробуй блок «повторити»: так програма буде коротшою."],
  // # wall, . floor, S start, c crystal, F flag. The hero starts facing right (dir changes that).
  map: ["#############", "#S.c.c.c.c.c#", "#############"],
  blocks: ["move", "collect", "repeat"],
  goals: [{ type: "crystals" }],
  // Most blocks allowed for three and for two stars. The "when flag clicked" hat is not counted.
  stars: { three: 4, two: 10 },
  hint: "Знайди дії, які повторюються: «крок, крок, зібрати». Поклади їх у «повторити»."
}
```

- **Goals** (`goals`): `crystals` (take every item on a `c` cell), `finish` (stand on the `F` cell), `enemies` (beat every enemy), `store` (take every item and put it down on the storehouse `H`), `pick` (take every item of one kind, leave the rest).
- **Hands** (`capacity`, optional): how many things the hero carries at once. «взяти» with full hands takes nothing.
- **Scene** (`scene`, optional): `theme` (`summer`, `winter`), `ground` (`path`, `ice`, `bridge`), `item` (`crystal`, `wood`, `apple`, `fish`, `key`, `campfire`), `finish` (`flag`, `well`, `grandma`, `home`) `props` (`house`, `woodshed` with `x`, `y` in cells), and pictures from the asset packs (`sprites`, `itemLook`, `finishLook`; see [Pictures from asset packs](#pictures-from-asset-packs)). It changes only the looks and the goal text, never the rules.
- **Blocks** (`blocks`): `move`, `turnLeft`, `turnRight`, `collect`, `store`, `wait`, `pull`, `wallAhead`, `onCrystal`, `atFinish`, `handsFull`, `atStorehouse`, `onLever`, `leverOn`, `itemIs`, `repeat`, `forever`, `repeatUntil`, `if`, `ifElse`, `not`, `and`, `or`.

#### Several fields

A level can have more than one field (`fields`, up to four in all). One program must pass every field, so a student cannot memorize the steps of one map: they write an algorithm with loops and conditions.

```ts
const level: Level = {
  // ...the first field: map, dir, enemies, maxSteps and scene of the level
  map: ["#######", "#S...F#", "#######"],
  fields: [
    // Another map. dir, enemies, maxSteps and scene come from the level when the field does not give them.
    { map: ["#########", "#S.....F#", "#########"] }
  ]
}
```

The game screen shows a tab for each field. After a run, every tab shows ✓ or ✗, and the verdict names the first field that failed. `judgeProgram` and `judgePython` run the program on every field: the run passes only when all fields pass, and it gives the stars and the frames of the first field that failed (or of the first field when all pass). `result.field` is the field the result belongs to, and `result.fields` holds `true` or `false` for each field. A level with one field returns its result without these two properties.

`judgeField` and `judgePythonField` run one field, `judgeFields` and `judgePythonFields` return a result for each field, `levelFields(level)` gives each field as a `Level` of its own, and `combineFields` merges the results.

#### Broken robot

A level can open with a program that has a mistake (`broken`): the student runs it, sees what goes wrong and fixes it. Reading someone else's code and finding the bug is a skill of its own. The task tells what the robot had to do; the stars count as usual.

```ts
const level: Level = {
  // ...
  broken: { steps: [{ repeat: 5, body: ["move", "move", "collect"] }] }  // one campfire too few
}
```

`<EduBlocks>` puts the broken blocks into the editor and `<EduPython>` puts its Python code (`brokenSource`) into the code editor, unless the app gives a saved program. `brokenProgram(level)` gives the blocks. The level kit reports a broken program that passes the level or uses blocks outside the palette. The course has one such level in each of the chapters of loops, conditions, the until loop and custom blocks.

Every built-in level has a reference solution in `src/levels/solutions.ts`, and a test checks that it earns three stars, so a level without a working solution never ships. Another test (`solveLevel`) searches every order of the hero actions of each level's palette, so a level its blocks cannot pass (a campfire level without «розпалити», too few steps, a turn the palette lacks) fails the build.

The «взяти» block reads by the level's items: «розпалити» for campfires, «зловити» for fish. Only the words change; the opcode and Python `hero.collect()` stay the same.

### Render the editor

```tsx
import { EduBlocks } from "edu-blocks/react"
import "edu-blocks/style.css"

<EduBlocks
  key={level.id}
  level={level}
  skin="ninja"
  media="/blocks-media/"
  program={savedProgram}
  onComplete={(report) => sendToServer(report)}
/>
```

An empty level title (`title: ""`) is not shown, so your app can render the task text itself.

### Grade on the server

A program is the `blocks` object of a sprite from a Scratch 3 `project.json`. The server should not trust `passed` and `stars` from the browser: it checks the program and counts the stars itself, and only then awards crystals.

```ts
import { judgeProgram, levels } from "edu-blocks/core"

const result = judgeProgram(level, report.program)
result.passed  // all goals met
result.stars   // 0–3
result.reason  // null, "crashed", "goalsNotMet", "tooLong", "noStart" or "badProgram"
```

Coins work like XP: they come from the best run of each level, so the app needs to store only the best stars and the bought heroes.

```ts
import { coinsFor, heroesCost, levelCoins, levels, walletOf } from "edu-blocks/core"

coinsFor(level.tier ?? "intro", result.stars)                       // 10 / 15 / 25 for the tier + 5 per star
const coins = walletOf({ earned: levelCoins(levels, bestStars), spent: heroesCost(ownedHeroes) })
```

`canBuyHero(hero, heroLevel, owned, coins)` tells whether the shop sells a hero now, and `heroOpen(hero, heroLevel, owned)` whether the student may play it.

The estate (Хутір) works the same way: the app keeps only the upgrades, the day number, the coins of the best run of each day and the routine.

```tsx
import { canStartDay, estateDay, estatePalette, heroesCost, levelCoins, levels, upgradesCost, walletOf } from "edu-blocks/core"

const day = estateDay({ upgrades, day: n }, estatePalette(passedLevels))  // the level of day n
<EduBlocks key={day.level.id} level={day.level} estate={{ day, best: dayBest[n] ?? 0 }} program={routine} onProgramChange={keepRoutine} onComplete={(r) => keep(n, r.coins)} />
canStartDay({ upgrades, day: n }, passedLevels.length)                    // one day per passed level, three to start
const coins = walletOf({ earned: levelCoins(levels, bestStars), income: sumOfDayBests, spent: heroesCost(owned) + upgradesCost(upgrades) })
```

A day is a ring of paths: from the door along the orchard, down the far end of the yard, back along the carrot bed and up past the hen house. The harvest pays 2 coins for an apple, 3 for a carrot, 4 for an egg and 5 for a full day; a failed run pays for what the hero took (`estateHarvest`). `ESTATE_UPGRADES` lists the upgrades with their prices; `canBuyUpgrade`, `buyUpgrade` and `upgradesCost` do the shop. The same day number gives the same map on any computer. A day is drawn as a Sunnyside farm (`estateLook`): a tile map with path edges painted by the terrain brush, the farmhouse over the door, the orchard over the top path, a carrot bed whose carrots are sown again the day after they are picked and grow until ripe (`carrotFrames`), the hen house beside the nests, and a meadow with trees and a pond. The farm is drawn for the biggest estate, so the house, the hen house and the pond stay in place from day to day and after every purchase; the plots not bought yet show on it (dug places for trees, seeds where the bed begins, timber where the hen house will stand). The map has one look for every season, so winter and autumn lay a tint over it.

### «Продовжити звідси»

The pieces are never run apart. Each run joins the pieces done so far and the new one (`joinPrograms` for blocks, `joinSources` for Python), judges the joined program from the start and plays only the frames after the earlier pieces (`continuedResult`). The judge is deterministic, so a piece that ran to its end gives the same frames as the start of any program that goes on after it; a test cuts the solution of every level into pieces and checks this.

The button shows only when `canContinue` allows it: the run ended with `goalsNotMet`, the level has one field, it is not a «Зламаний робот» level, and in blocks it has no custom block or counter. After a crash, a trap, no steps or hearts left, or a run too long, the student starts over. `piecesStars` caps the stars at 2 for more than one piece outside the first chapter, `estateHarvest(day, result, pieces)` pays no full day bonus for more than one piece, and the first try bonus needs one piece. «Зібрати в одну програму» over the editor puts all the pieces in it as one program.

The report's `program` (or `source`) is the joined program and `pieces` says how many pieces it was written in, so the server needs no change: it judges `program` as before. While there are pieces, `onProgramChange` and `onSourceChange` are not called: the app keeps the program the student had before.

XP uses the same pure functions on both sides. Count `firstTry` from your own record of earlier failed runs:

```ts
import { heroLevelOf, xpFor, xpGain } from "edu-blocks/core"

const xp = xpFor(level.tier ?? "intro", { stars: result.stars, firstTry })  // tier XP + 5 per star + 10 for the first try
const gain = xpGain(xp, bestXpOfThisLevel)                 // only the part above the best earlier run
heroLevelOf(totalXp)                                        // { level, from, next }
```

`judgeProgram` is a small interpreter for the level blocks with no Scratch VM: it is synchronous, takes milliseconds and does not need `scratch-vm` on the server. The browser uses the same function, so the student sees exactly the server's result. It follows Scratch 3's execution order: every "when flag clicked" script is its own thread, and threads take turns running one loop iteration each.

Programs are limited to 300 blocks, the blocks of the level and 1,000 hero actions. An infinite loop is stopped by a step count rather than a timer, so the result is the same on a server and on a slow phone. A broken program (blocks linked in a cycle) is stopped too.

## API

| Entry point | Contents |
|---|---|
| `edu-blocks/react` | The `EduBlocks` component, the hero roster `HEROES` with `heroOpen`, and the `EduBlocksProps`, `BlocksReport`, `HeroXp`, `Hero` and `Skin` types |
| `edu-blocks/python` | The `EduPython` component (Python code instead of blocks) and its `EduPythonProps` and `PythonReport` types. It loads neither the Scratch VM nor the block editor |
| `edu-blocks/land2` | The `CodeLand2` component («Земля коду 2.0»: a story in six chapters where a Python program runs a shop, bells, a needle and a tower), `decodeLand2`, `encodeLand2` and `NEW_LAND2_SAVE`. The rules are in `src/core/land2/`, the drawing in `src/ui/land2/`. The page gives the address of the asset packs (`packs`) and keeps the progress (`initial`, `onSave`) |
| `edu-blocks/core` | Built-in `levels` and `solutions`, the hero roster `HEROES`, `judgeProgram`, `judgePython`, the field functions (`levelFields`, `judgeFields`, `judgePythonFields`, `combineFields`), `brokenProgram`, `brokenSource`, `programSource`, `readProgram`, `PYTHON_METHODS`, `checkProgram`, `adviseRun`, the level kit, the XP functions, the world model and limits. No React and no VM, safe for Node |
| `edu-blocks/style.css` | Styles of the game screen, with its fonts inside (about 150 kB) |
| `edu-blocks/blocks-media/*` | Block icons to serve from your site |

### `<EduBlocks>` props

| Prop | Description |
|---|---|
| `level` | The level. To show another one, change the component `key` |
| `skin` | Hero look: an id from `HEROES`, `ninja` by default |
| `large` | Bigger blocks and field for grade 3 |
| `program` | A saved program: the student continues where they left off |
| `media` | Path to the block icons, with a trailing slash |
| `speed` | Milliseconds per hero action at ×1, 400 by default; the student changes the speed on the time line |
| `xp` | The hero's XP before the run: `{ total, best }`, where `best` is the best XP of this level. The result then shows the gain and the bar to the next hero level |
| `estate` | A day of the estate: `{ day, best }`, where `day` is from `estateDay` (pass `day.level` as `level`, the same object while the day lasts) and `best` is the coins of the best run of this day. The result shows the harvest instead of stars and XP |
| `onComplete(report)` | After every run: `levelId`, `passed`, `stars`, `blocks`, `reason`, `firstTry`, `xp`, `coins`, `harvest` (on a day of the estate), `pieces` (1, or more after «Продовжити звідси») and the `program` itself, all pieces joined |
| `onProgramChange(program)` | After every block change, for apps with their own Check button |
| `onMap()` | Shows «← Мапа» in the bar over the game, to go back to the course |
| `onNext()` | Shows «Далі →» in the result of a passed run, to open the next level |
| `progress` | Stars of the passed levels by level id: the bar marks the passed levels of the chapter |
| `onSkinChange(skin)` | The hero's portrait in the bar opens the choice of heroes: every hero of `HEROES`, the ones the hero level has not opened yet as shadows. The app keeps the choice and passes it back as `skin` |
| `coins` | The student's coins before the run: `{ total, best }`, where `best` is `coinsFor` of the best stars of this level. The bar shows the coins and a passed run shows what it added |
| `ownedHeroes` | The heroes the student bought |
| `onBuyHero(hero)` | Makes the choice of heroes a shop: a hero with a price shows «Купити за N» when the hero level is reached and the coins are enough. The app keeps the purchase and passes back fewer `coins` and more `ownedHeroes`. Without it heroes with a price are not offered |

### Game screen

Both components draw the same screen in a pixel frame of wood, parchment and slate: a bar with the chapter, its levels
and the hero's level and XP; the field with its time line and buttons; the task with goals that tick as the hero meets
them; the editor; and the result over the field. The colours, fonts and parts are tokens in
[`src/ui/theme.css`](src/ui/theme.css). The screen fills the height of its box (at least 520 px); in a box lower than
760 px the task and the code bar get smaller, and in a window narrower than 760 px the parts stand in one column.

### Enemies and bosses

A level can put enemies on floor cells with `enemies` and give the hero `hearts` (3 by default). The game stays
turn-based: after each hero action (a turn too) every enemy takes its turn.

```ts
enemies: [
  { kind: "goblin", x: 4, y: 1, walk: "across", sight: 2 }, // walks left and right, comes when the hero is 2 cells away
  { kind: "bear", x: 6, y: 3, boss: true, hp: 3, sight: 3 }  // a boss: bigger, shows its hit points, hits back while struck
],
hearts: 3,
goals: [{ type: "enemies" }, { type: "finish" }]
```

- `walk`: `stand`, `across` or `updown` while the hero is far. `sight` (X): within X steps the enemy walks up to the
  hero, around walls too; 0 means it never comes.
- An enemy next to the hero swings, and on its next turn hits for one heart. A blow stops a plain enemy's swing, not a boss's.
- Blocks `attack` («вдарити») and `enemyAhead` («попереду ворог?»). Walking into an enemy is a crash; no hearts left is the
  fail reason `defeated`.
- Kinds: `slime`, `spirit`, `goblin`, `skull`, `flame`, `bear`, `toad` (goblins of Tiny Swords in colours, see `ENEMY_ART` in `src/ui/art.ts`).

### Hero API and run frames

Every way of programming drives the hero through one API in `edu-blocks/core`, so the game does not depend on the
language: the block interpreter, the Scratch VM and the Python interpreter all use it.

| Export | What it is |
|---|---|
| `HERO_ACTIONS` | The actions: `move`, `turnLeft`, `turnRight`, `collect`, `attack` |
| `HERO_SENSORS` | The questions and how the world answers them: `wallAhead`, `onCrystal`, `atFinish`, `enemyAhead`, `trapAhead` |
| `newSession(level)`, `heroAct(level, session, action, source)`, `heroSense(session, sensor)` | Run a level step by step: `heroAct` returns `true` once the run is over |

Each frame of a `RunResult` has the `action`, its `outcome`, the `blockId` that made it, the `world` after it, the
`goals` met so far (in the order of `level.goals`) and the `events` in the order they happened: `heroMoved`,
`heroTurned`, `heroBumped`, `heroFell`, `heroTired`, `itemTaken`, `nothingToTake`, `heroSwung`, `enemyHit`,
`enemyDown`, `enemyMoved`, `enemyWindUp` and `heroHurt`. An animation can play the events instead of guessing them
from two worlds. On a level with the counter a frame also has `counter`, the value after the action, and a frame of a
Python run has `line`, the line of the program that made it.

### Python

`<EduPython>` plays the same levels with Python code. The field and the time line are the same; the code editor
(CodeMirror) shows the methods of the level above the code, and a tap puts one at the cursor. Its props are those of
`<EduBlocks>` with `source` (a saved program) and `onSourceChange(source)` instead of `program`,
`onProgramChange` and `media`; `onComplete` gets `source` and `size` instead of `program` and `blocks`.

```tsx
import { EduPython } from "edu-blocks/python"
import "edu-blocks/style.css"

<EduPython key={level.id} level={level} source={saved} onComplete={(report) => sendToServer(report)} />
```

On the server, grade the text with `judgePython(level, report.source)`: it returns the same `RunResult` as
`judgeProgram`, with `line` for a mistake and `output` for what the program printed.

Under the blocks of `<EduBlocks>`, «Як це в Python» shows the student's program as Python code and follows each
change of the blocks: a bridge from blocks to text. Its open or closed state stays in the browser. The code comes from
`programSource(level, program)`, which reads the blocks back (`readProgram`) and writes them as `toPython` does. An
empty condition is `False`, as Scratch reads it, and only the first «коли прапорець натиснуто» script is shown,
because a Python program has one.

| The hero in Python | Block |
|---|---|
| `hero.move()`, `hero.move(3)` | крок уперед |
| `hero.turn_left()`, `hero.turn_right()` | поворот ліворуч / праворуч |
| `hero.collect()`, `hero.attack()` | взяти, вдарити |
| `hero.wall_ahead()`, `hero.item_here()`, `hero.at_finish()`, `hero.enemy_ahead()`, `hero.trap_ahead()` | the questions |

A level opens the methods of its blocks; any other method is a mistake that says so. The language is the part of
Python a course needs, run by a small interpreter in TypeScript (`src/core/python`), with no Pyodide: numbers, texts,
`True`/`False`/`None`, lists with `append` and `pop`, `if`/`elif`/`else`, `while`, `for … in`, `break`, `continue`,
`def` with `return` and `global`, `and`/`or`/`not`, chained comparisons, and `range`, `len`, `print`, `input`, `type`, `abs`, `min`,
`max`, `sum`, `str`, `int`, `float`, `bool`, and the text methods `upper`, `lower` and `strip`. A number is one JavaScript number: `type()` calls a
whole number `int` and any other `float`, so `6 / 2` prints `3`, not `3.0`. Words such as `import` or `class` get a message that the course does not need them.

A run is limited to 200,000 interpreter steps, 100 nested calls and 1,000 hero actions, so an endless loop ends with
`tooLong` the same way on a server and on a phone. Stars count the program like its blocks (`programSize`): a
statement, a call, a variable and an operator are one each, numbers and texts are free, and `while not …:` is one
«повторити до». The tests check that every level's solution and hundreds of random programs, written as blocks and
as Python, play the same frames and earn the same stars.

### Farm

`edu-blocks/core` keeps the farm as pure functions; your app stores a `FarmState` (`NEW_FARM` to start).

```ts
import { checkOrder, farmPalette, finishDay, NEW_FARM, openOrders, recordOrder, runFarmDay } from "edu-blocks/core"

const blocks = farmPalette(farm, learnedBlocks)
// A trial run: show result.frames on the field, report under it. The farm does not change.
const { level, result, report } = runFarmDay(farm, { language: "python", source }, blocks)
// A working day: the yield goes to the barn and the next day comes.
farm = finishDay(farm, report)
// An order: 0 not done, 1 «Виконано», 2 «Ефективно», 3 «Універсально».
const order = openOrders(farm)[0]
const { grade } = checkOrder(farm, order, { language: "python", source }, blocks)
farm = recordOrder(farm, order, grade)
```

The farm is a ring of paths: the barn in the farmhouse at the top-left corner, the forest along the top path and, once built, a bed under each tree on the bottom path. The map letters are the usual ones and `b` (an empty bed), `B` (a sown bed) and `R` (a ripe pumpkin on a bed); `growingAt` lists the cells where a thing is still growing in the morning. The orders (`FARM_ORDERS`) are checked by tests with reference programs: the ring of the whole farm, a shuttle along the forest row that brings more wood, and a ring that takes only pumpkins. Blocks, Python and the Scratch VM give the same day.

### Counter and custom blocks

Two palette names bring Scratch blocks beyond the hero:

- `"counter"`: «надати лічильник значення», «змінити лічильник на» and the (лічильник) reporter, as «Змінні» in
  Scratch. There is one variable, `eb-counter`; it is 0 at the start of every run. «повторити (лічильник)» takes the
  count once, when the loop starts.
- `"procedure"`: the «визначити» hat of one custom block and its call, as «Мої блоки». The name comes from
  `level.procedure` («мій блок» by default). The student does not make new blocks or arguments; a block may call
  itself. «Без оновлення екрана» is refused, since in Scratch it depends on the clock.

In code, `buildProgram` takes `{ set: n }`, `{ change: n }`, `{ repeat: "counter", body }` and `"call"`, and a second
argument with the custom block: `buildProgram(["call", "call"], { name: "обійти", body: [...] })`. The interpreter
keeps a stack of frames for each script, as the VM does, and the tests compare it with the VM on random programs that
use both.

### Level editor and level kit

`editor.html` (link «Редактор рівнів» in the demo) is a visual level builder:

- **Map:** the left button paints (path, wall, item, trap, goal, start, a house, a woodshed, villagers, enemies), dragging paints a line, and the right button erases what is on top of a cell: an enemy, a villager, a picture, a house; an item, a trap or the goal turns back into path. The browser menu never opens over the map. The meadow around the level takes pictures too. Ctrl+Z / Ctrl+Shift+Z undo and redo.
- **Asset library:** every pack the build serves (`assets/*/manifest.json`), by kind (tiles, big props, decor, people, animals, enemies, bosses, items, crops, weapons, effects), with a search. A picture becomes the brush: a picture on the field, a villager or an enemy with that look, or the look of the level's items or goal. A tileset opens as a sheet: drag over it to cut one tile or a whole house, bridge or fence and stamp it on the map.
- **Pictures on the map:** each with its animation, direction, layer (flat ground or a standing object), mirror, order and a nudge by half a cell.
- **Checks as you go:** what keeps the level from being played, and where its text and its field disagree (`storyIssues`: a task that sends the hero home without a house, «apples» while the items are crystals, enemies or a bridge the field lacks, the wrong season).
- **Can the palette pass it:** `paletteIssues` searches for a way with the hero actions of the palette and the step limit, and flags «якщо» without a question or a question with nowhere to go.
- Try the level in the trainer (a passed run can set the three-star limit), and copy it as code for `src/levels/index.ts` or as JSON. Work is kept in the browser.

#### Pictures from asset packs

A level can use any picture of the packs by reference `"<pack>:<sprite id>"`, such as `"ninja-adventure:animal/cat"`. They are only looks: the rules stay with the map, so a house the hero must not cross stands on wall cells.

```ts
scene: {
  sprites: [
    { asset: "ninja-adventure:tileset/house", x: 2, y: -3, tiles: [0, 0, 4, 4] }, // 4×4 tiles of a tileset from the cell's top-left corner
    { asset: "ninja-adventure:prop/boat", x: 6, y: 5 },                            // stands on the cell; plays its idle clip
    { asset: "ninja-adventure:animal/cat", x: -1, y: 2, clip: "walk", flip: true }  // the meadow is fine too
  ],
  itemLook: "ninja-adventure:item/apple",       // items on `c` cells look like this
  finishLook: "sunnyside:prop/windmill",        // the goal on `F` looks like this
  npcs: [{ who: "villager", x: 0, y: 1, look: "ninja-adventure:character/boy" }]
},
enemies: [{ kind: "slime", x: 4, y: 1, look: "ninja-adventure:enemy/beast" }]
```

A sprite has optional `clip`, `dir`, `layer` (`ground` lies under everything, `object` stands and hides what is behind it; tiles and animated terrain are ground by default) and `flip`. The field loads a pack when a level needs it, from `./packs/<pack>/manifest.json`; a site that keeps the packs elsewhere calls `setAssetBase(url)` from `edu-blocks/react` or `edu-blocks/python` once. `checkLevel` and the server check ignore pictures, so grading never depends on them.

A sprite with `frame` shows one still frame (a stage of a growing crop, a hen standing still) instead of a clip.

#### Hand-drawn tile maps

A scene can carry a map drawn from a tileset, as in [Tiled](https://www.mapeditor.org/), in place of the meadow, trees and bushes the field adds on its own (`scene.tilemap`). Each layer is a list of tile numbers row by row: 0 is empty, tile n is cell n − 1 of the tileset (Tiled's numbering with the first gid 1). The `kind` of a layer says how it is drawn:

- `ground`: flat, under everything, drawn once (grass, soil, water, paths).
- `objects`: each tile is drawn with the hero, the props and the sprites, sorted by row, so the hero walks behind a fence or a house on a higher row and in front of one on a lower row.
- `above`: over the hero (roofs, tree crowns).

```ts
scene: {
  tilemap: {
    tileset: "sunnyside:tileset/16px",
    width: 24, height: 16,          // x, y: the level cell of its top-left cell, 0, 0 by default
    layers: [
      { name: "ground", kind: "ground", data: [/* 24 × 16 numbers */] },
      { name: "objects", kind: "objects", data: [/* … */] },
      { name: "above", kind: "above", data: [/* … */] }
    ]
  }
}
```

The field then shows exactly the cells of the map, in its own shape. The map is only looks: where the hero can go is still the `map` of the level. `tilemapIssues(level)` (part of `checkLevel`) reports layers of the wrong length as errors, and warns when the map does not cover the level or when `objects` tiles stand on cells the hero can walk. The demo has the farm mockup as a level: `?level=farm-mockup`.

A layer with `when: "coop"` waits for that upgrade of the estate: the field skips it until `tilemapFor(map, upgrades)` keeps it for the upgrades the student has bought.

#### Map from Tiled

Tile maps are drawn in [Tiled](https://www.mapeditor.org/) and turned into a level with one command. [`tiled/`](tiled) holds the Sunnyside tileset for Tiled (`sunnyside-16px.tsx`) and the farm mockup (`farm.tmj`).

The tileset has three terrain brushes (Wang sets, *Terrain Sets* in Tiled): **Стежка**, **Рілля** and **Вода**. They come from the autotiles of the Sunnyside GameMaker project. Paint with them and Tiled puts the edges and the diagonal corners itself, so the game computes nothing. Cut a corner off a pond or a field and the brush bevels it.

What the map needs:

| In Tiled | Becomes |
|---|---|
| A tile layer named `walk` (or `прохідність`, or with the property `role` = `walk`) | The `map`: a painted cell is a cell the hero can walk, everything else is `#` |
| Other tile layers | `scene.tilemap` layers. The kind comes from the property `kind` or the name (`objects`, `above`), else `ground`. The property `upgrade` (string) becomes `when` |
| Point objects of type `start` (property `dir`), `finish`, `item` | `S`, `F` and `c` on the map; they must stand on `walk` cells |
| Point objects with the property `sprite` (`"sunnyside:animal/cow"`), plus optional `frame`, `clip`, `flip`, `layer` | `scene.sprites` |
| Map properties `id`, `title`, `task` (lines), `blocks` and `goals` (comma lists) | The level's fields. The goal defaults to the finish, plus the items when there are any |

The map uses one tileset from the packs and 16×16 tiles. Tiled's flips are dropped with a warning. Then:

```sh
npm run tiled -- tiled/farm.tmj --name farmMockup > src/demo/farm-mockup.ts
```

The command prints the errors and the advice of `checkLevel` to stderr. On an error it writes nothing and exits with 1. In code, `levelFromTiled(json, { tileset })` from `edu-blocks/core` does the same for the parsed `.tmj`. The level editor shows a level with a tile map but does not edit the tiles: those are changed in Tiled.

The package ships the public packs in `edu-blocks/assets/<pack>/` (without sounds), so a site can serve them as its own `packs/` folder. The demo build copies `assets/<pack>/` to `dist/packs/` with a `packs/index.json` list for the editor (sounds are left out). Packs that may not be published (see `assets/README.md`) are added only at build time: set `EDU_BLOCKS_PRIVATE_ASSETS` to a folder of pack folders, and `npm run dev` or `npm run build` serves them too. The public GitHub Pages build never sets it.

The same tools are in `edu-blocks/core` for scripts and servers:

| Function | What it does |
|---|---|
| `emptyMap(w, h)`, `setTile(map, x, y, tile)`, `resizeMap(map, w, h)`, `tileAt(map, x, y)` | Make and change a map; one start and one goal are kept |
| `checkLevel(level)` | Errors that keep a level from being played (no start, items cut off by walls, a goal without its block…) and warnings |
| `tilemapIssues(level)`, `layerTiles(map, layer)`, `tilesOfKind(map, kind)`, `tilemapFor(map, upgrades)` | What is wrong with a hand-drawn tile map, its tiles in level cells, and the map with the bought upgrades |
| `levelFromTiled(json, { tileset })` | A level from a Tiled map (`.tmj`): see [Map from Tiled](#map-from-tiled) |
| `storyIssues(level)` | Advice where the text of a level and its field disagree: a house, the items, the goal, enemies, a bridge, the season |
| `assetRefsOf(level)`, `packsOf(level)`, `parseAssetRef(ref)` | The pack pictures a level uses and the packs it needs |
| `solveLevel(level)`, `paletteIssues(level)` | The shortest list of the palette's hero actions that passes the level (or `impossible`), and the palette checks of the editor |
| `plainRoute(level)` | A route without loops that passes the level, or `null` |
| `levelSource(level)` | The level as code for `src/levels/index.ts` |
| `adviseRun(level, program, result)` | Advice after a run: what is missing and what is extra in this program |

## Development

```bash
npm install
npm run dev        # demo at http://localhost:5173 (?level=g4-if&solve opens a level with its solution, /editor.html is the level editor)
npm test           # core and reference-solution tests (Vitest)
npm run build      # type check and build the demo into dist/
npm run build:lib  # build the package into lib/ (commit lib/ with your changes)
```

Every push to `main` runs the tests and deploys the demo to GitHub Pages: see the [workflow runs](https://github.com/zavada123/edu-blocks/actions/workflows/pages.yml).

## License and third-party code

The package code is [MIT](LICENSE). The MIT licence covers only the code: the fonts, pictures and sounds keep their own licences, listed below. To reuse a part of this repository, check its licence here first. It uses:

- [TurboWarp scratch-vm](https://github.com/TurboWarp/scratch-vm) — the engine the editor keeps the program in. It is bundled into `edu-blocks/react`; `edu-blocks/core` does not need it. Licensed under MPL-2.0; the package does not modify the engine.
- [scratch-blocks](https://github.com/scratchfoundation/scratch-blocks) 1.3.0 — the block editor. Licensed under Apache-2.0, block translations under BSD-3-Clause. TurboWarp's fork of scratch-blocks is GPL-3.0, so it is not used.

The fonts are [Tiny5](https://github.com/Gissio/font_tiny5), [Golos Text](https://github.com/googlefonts/golos-text) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the SIL Open Font License 1.1 ([`src/ui/fonts`](src/ui/fonts)); the package has only their Latin and Cyrillic letters.

The whole game is drawn with [Tiny Swords](https://pixelfrog-assets.itch.io/tiny-swords) by Pixel Frog: the old version (Update 010, the file «TS_old version_CC0 Licensed» on its page) is public domain (CC0) and lives in [`assets/tiny-swords/`](assets/tiny-swords/LICENSE.md). The newer Free Pack 2025 may not be redistributed, so it is not in this repository. [`src/ui/art.ts`](src/ui/art.ts) says which sprite draws which thing of the game (heroes, goblins, villagers, items, the goal, houses, bushes, trees and the ground). When the build serves the private Free Pack 2025 as `tiny-swords-free` (`EDU_BLOCKS_PRIVATE_ASSETS`), any sprite it has under the same id is drawn from it instead; the ground stays from the public pack. Weather, hearts and traps are drawn in code.

The [`assets/`](assets/README.md) folder is the game's asset library with a manifest per pack (category, frame grid and animation clips of every picture, read with `frameAt` from `edu-blocks/core`): the full Ninja Adventure pack (CC0), [Farming crops 16x16](https://opengameart.org/content/farming-crops-16x16) by josehzz (CC0) and [Sunnyside World](https://danieldiggle.itch.io/sunnyside) by Daniel Diggle. Sunnyside World is not under the MIT licence: it may be shared only as part of educational material with a link to its page, and may not be repackaged, resold or used to train AI (see [`assets/sunnyside/LICENSE.md`](assets/sunnyside/LICENSE.md)).

`npm run build:lib` writes the license texts of every bundled package (and of their dependencies) to [`lib/THIRD-PARTY-LICENSES.txt`](lib/THIRD-PARTY-LICENSES.txt); a site that serves `lib/` should serve this file too.

Scratch, the Scratch logo, the Scratch Cat and other Scratch characters are trademarks of the Scratch Foundation; this trainer does not use them and is not affiliated with the Scratch Foundation or MIT.
