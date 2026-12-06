# Princess Rainbow's Animal Rescue — Game Spec

A phone-first browser game designed by a 5-year-old and her dad. Princess Rainbow rides her alicorn, Magical, to rescue 10 baby animals and bring them home to her castle.

- **Player:** a 5-year-old who knows her letters and sounds but can't read sentences yet. Everything must be spoken aloud.
- **Platform:** a static web page (HTML, CSS, vanilla JS) with no build step, hosted on GitHub Pages. Played in a phone browser and added to the home screen.
- **Current state:** v1 is a single `index.html` with level 1 (the jaguar) complete. This spec covers everything from v2 to the finished game.

---

## 1. What exists today (v1)

| Area | Status |
|---|---|
| Title screen | Rainbow, Princess Rainbow on Magical, pulsing Play button, "Grown-ups: hold to reset" (2-second hold clears progress) |
| Map | Castle island, jungle island (jaguar), and 9 cloud-covered "?" islands. Tapping a cloud says someone is hiding there |
| Flight | Magical follows the finger with an offset above it so the finger doesn't hide her. Stars only count when they touch Magical (no magnet). Catch 8, counted aloud. Endless stars, no fail state |
| Level 1: baby jaguar | Camera starts on the crying jaguar, then pans down. Tap each glowing branch so the horn's rainbow beam swings it away (4 branches). Then 3 pets on the jaguar: the tear stops, it smiles, and it hops onto Magical behind the princess |
| Celebration | Spinning rays, confetti, "You rescued the jaguar!", "Go home" button |
| Castle | Friends row (10 slots), jaguar on a cushion, buttons Eat / Pet / Play / Nap (early-reader words, also spoken) |
| Misses | Taps must hit the real target. A miss plays a soft "boop", and every 2nd miss repeats the hint aloud |
| Narration | Web Speech API plus a caption bubble, and a speaker button that repeats the last line |
| Sound effects | Made with the Web Audio API (no audio files): sparkle, notes, whoosh, purr, meow, boing, fanfare, lullaby |
| Save | `localStorage['rainbow-rescue'] = {rescued:[ids]}` |

### v1 code structure (inside `index.html`)
- `go(scene)` fades between `<section class="scene">` elements, increments a global `token`, and calls `ENTER[scene]()`.
- `later(fn, ms)` and `tween(ms, step, done)` check `token`, so they die when the scene changes. **Every timer and animation must go through these.**
- `say(text)` handles speech and the caption. `SFX.*` holds the sound effects. `rider()`, `jag(state,id)`, `jagFace()`, `castleArt()` and `cloudQ()` return SVG markup strings.
- Animal states are CSS classes on the animal's `<g class="jag">`: default is sad, `calm` hides the tear, `happy` shows the smile and blush, `sleepy` shows closed eyes.
- The tree level is one SVG world (viewBox `0 0 400 1800`), scaled to the screen width (capped at 0.62 × the height), with a camera that uses `translateY`.

---

## 2. Design rules (apply to every screen)

1. **No reading required.** Every instruction is spoken and shown in the caption. Buttons are pictures plus one short word (3–5 letters) she can try to read.
2. **One finger, big targets.** Buttons are at least 56 px. Puzzle targets are at least 60 px on a 390 px-wide phone.
3. **Taps must hit the real target.** A miss gives a soft boop, and every 2nd miss speaks a hint naming the target ("Tap the glowing branch!").
4. **No losing, no timers.** Nothing fails. If she's idle for about 10 s, speak a gentle hint. Moving targets move slowly and keep coming back.
5. **Short levels.** Each rescue takes about 2–4 minutes from map to castle.
6. **Lots of joy.** Sparkles, rainbow beams, cheers and varied praise. Never use negative words. "That's blue! Find red." is fine.
7. **Narration style.** Lines of 12 words or fewer, one instruction per line, warm and simple.
8. **Grown-up controls** stay hidden behind a press-and-hold.
9. **Original art only.** All characters are original SVG. Nothing may resemble a branded or trademarked character.
10. **Reduced motion:** keep the existing `prefers-reduced-motion` rule. The game must still be playable with it on.

---

## 3. Characters

**Princess Rainbow** (done in v1): blonde hair with a long braid tied with a pink bow, gold crown with gems, purple top, rainbow-striped skirt. She always rides Magical.

**Magical:** a white alicorn (she/her) with a rainbow mane and tail, pink-to-blue gradient wings that flap, and a gold spiral horn. Her horn shoots a 6-stripe rainbow beam.

**The animals are all babies:** big heads, round bodies, big eyes. Each one needs:
- A full-body SVG (160×160 box) with the states sad, calm, happy and sleepy, using the same class pattern as `jag()`.
- A face icon (100×100 box) for the map and the friends row.
- A short sound made in Web Audio.

| # | Baby | Art notes | Sound |
|---|---|---|---|
| 1 | Jaguar | v1 art. Make the head slightly bigger so it reads as a baby. Rosettes with a center dot | meow |
| 2 | Flamingo | Fluffy light-pink chick, curved little beak, thin legs | soft honk |
| 3 | Panda | Round cub, black eye patches, ears and arms | squeak |
| 4 | Giraffe | Calf with tiny ossicones, patchy coat, a shorter neck than an adult | soft hum |
| 5 | Peacock | Peachick with a tiny crest. Its tail is gray until painted | chirp |
| 6 | Cheetah | Cub with a fluffy silver mane down its back (true to life), black tear lines, spots | chirp-purr |
| 7 | Tiger | Cub with orange and black stripes and white cheeks | mini roar |
| 8 | Arctic seal | Fluffy white harp seal pup with huge black eyes | "arf" |
| 9 | Leopard | Cub with rosettes and **no** center dot, which tells it apart from the jaguar | mew |
| 10 | Wolf | Gray fluffy pup with big ears | tiny howl |

---

## 4. Progression: one new cloud after each rescue

- Levels unlock **in order**. Only the next level's island opens after a first-time rescue.
- Map islands follow a snaking path from bottom to top. Draw a dotted rainbow path between islands in level order.

| Level | Island position (left%, top%) | Habitat color |
|---|---|---|
| 1 Jaguar | 50, 73 | jungle green |
| 2 Flamingo | 82, 59 | pink lagoon |
| 3 Panda | 50, 59 | bamboo green |
| 4 Giraffe | 18, 59 | savanna gold |
| 5 Peacock | 18, 44.5 | flower lavender |
| 6 Cheetah | 50, 44.5 | grassland yellow-green |
| 7 Tiger | 82, 44.5 | misty teal |
| 8 Arctic seal | 82, 30 | ice white-blue |
| 9 Leopard | 50, 30 | rocky tan |
| 10 Wolf | 18, 30 | snowy night blue |
| Castle | 50, 15 | — |

Each island has one of these states:
- **Locked:** cloud with "?". Tapping it says: "Someone is hiding in the clouds! Let's help the baby {next animal} first."
- **Open:** habitat art, the animal's face peeking out, a red "!" badge, and a bounce animation.
- **Rescued:** habitat art, the face, a heart badge. It can be replayed, and a replay never changes progress.

**Unlock moment:** the first time the map opens after a new unlock, the cloud on the new island drifts away with a sparkle and a whoosh. The game then says: "Look! A cloud floated away. The baby {animal} needs our help!"

---

## 5. Difficulty curve

Each level has its own settings, defined in a `LEVELS` table. Tune them by playtesting with her.

| # | Stars to catch | Star speed (screen widths per second) | Catch radius `R = rs·f + ss·0.25` (f) | Bumper clouds | Puzzle difficulty |
|---|---|---|---|---|---|
| 1 Jaguar | 8 | 0.22 | 0.25 | 0 | 4 fixed targets |
| 2 Flamingo | 8 | 0.23 | 0.25 | 0 | 5 hiding spots |
| 3 Panda | 8 | 0.24 | 0.24 | 0 | 5 targets, counting |
| 4 Giraffe | 9 | 0.25 | 0.23 | 0 | 4 slowly drifting targets |
| 5 Peacock | 9 | 0.26 | 0.23 | 1 | 6 targets, naming colors |
| 6 Cheetah | 9 | 0.27 | 0.22 | 1 | 4 steps in order, plus a choice |
| 7 Tiger | 10 | 0.28 | 0.22 | 1 | 7 targets in order, with distractors |
| 8 Seal | 10 | 0.29 | 0.21 | 2 | 5 drifting targets in order |
| 9 Leopard | 10 | 0.30 | 0.21 | 2 | 6 colors in order, choosing among wrong ones |
| 10 Wolf | 10 | 0.30 | 0.20 | 2 | numbers 1–5 in order, slowly drifting |

- `rs` is Magical's width on screen and `ss` is the star's width.
- **Bumper clouds:** gray puffy clouds drift across during the flight. Touching one gives Magical a gentle bounce and a "boing". It never costs stars.
- **Grown-up "Easier" switch** (behind the reset hold area): brings back v1-style help, meaning a star magnet, taps that count anywhere, and Magical drifting to stars when she's idle. The default is Off.

---

## 6. The shared level loop

Each level uses the same flow and the same shared helpers, so new levels are mostly art plus one puzzle function.

1. **Map:** tap the open island.
2. **Fly:** catch N stars over that level's scenery: sky gradient, hills color and extras (snowflakes for 8 and 10, fireflies and northern lights for 10, a sunset for 9).
3. **Arrive:** the camera finds the sad baby, which cries out with its sound. Then the puzzle intro line plays.
4. **Puzzle:** the level-specific part (section 7). The next target glows. Hints follow the miss rule.
5. **Comfort:** 3 taps **on the baby**. After the 1st, the tear stops ("Aww. That feels nice."). After the 2nd, it smiles ("Look! The baby {animal} is smiling!"). After the 3rd: "The baby {animal} feels safe now. Hop on!"
6. **Hop on:** the baby jumps in an arc onto Magical's back, behind the princess, and rides along.
7. **Celebration:** rays, confetti, and "You rescued the baby {animal}!" The button reads "Name me!" the first time and "Go home" on replays.
8. **Naming** (first rescue only, section 8).
9. **Castle:** the new baby sits on the cushion and the friends row updates.

**Why can't Magical just fly there?** Each story gives a reason, and the narration says it once.

---

## 7. Level specs

Every tappable target has `data-hit="<id>"` so the tests can find it.

### Level 1: Baby jaguar (done, update to the baby art)
- **Scene:** jungle tree. The baby jaguar is on a high branch, crying.
- **Story:** stuck up in the tree, and branches block Magical's path.
- **Puzzle:** 4 branches, alternating sides. Tap the glowing branch, the horn beam swings it away, and Magical flies up to the next one.
- **Learning:** cause and effect.

### Level 2: Baby flamingo, pink lagoon
- **Story:** lost in the tall reeds and too scared to come out.
- **Puzzle:** 5 reed clumps. Tapping one parts the reeds and shows a friend: a frog (ribbit), a butterfly, a duckling, or a turtle. The baby is always in the **3rd** clump she taps, so the hide-and-seek actually happens. Pick a different clump each time; it doesn't have to be the 3rd one on screen.
- **Lines:** "The baby flamingo is hiding in the reeds. Tap the reeds to peek!" / "Ribbit! Just a frog. Keep looking!" / "Peekaboo! You found the baby flamingo!"
- **Food at the castle:** shrimp. Fun fact line: "Shrimp make flamingos pink!"
- **Learning:** looking carefully, persistence.

### Level 3: Baby panda, bamboo forest
- **Story:** hungry because all the bamboo is gone.
- **Puzzle:** 5 tiny sprouts. Tapping the glowing sprout sends the horn beam, and the sprout grows tall with a pop. The game counts aloud and shows the big numeral (1–5). After all 5, the panda munches happily.
- **Lines:** "The baby panda is hungry, but the bamboo is gone! Tap a sprout to make it grow." / "One!" … "Five! Yum, lots of bamboo!"
- **Food:** bamboo.
- **Learning:** counting to 5 and recognizing numerals.

### Level 4: Baby giraffe, savanna
- **Story:** the watering hole dried up into cracked mud, and the baby is thirsty.
- **Puzzle:** 4 gray clouds drift slowly left and right; these are moving targets. A tapped cloud turns rainbow and rains, and the pond fills in 4 stages.
- **Lines:** "The watering hole is empty! Tap the clouds to make rain." / "Splish splash!" / "The pond is full! Drink up, baby giraffe!"
- **Food:** leaves.
- **Learning:** tapping moving targets.

### Level 5: Baby peacock, flower garden
- **Story:** its tail feathers lost their colors, and it's sad.
- **Puzzle:** 6 gray tail feathers. Tap the glowing feather and it fills with a color, which the game names: "Red!" "Orange!" "Yellow!" "Green!" "Blue!" "Purple!" Then the tail fans open with sparkles.
- **Food:** berries.
- **Learning:** color names.

### Level 6: Baby cheetah, grassland
- **Story:** it has a thorn in its paw and can't walk.
- **Puzzle:** a sequence in order:
  1. Tap the sore paw (it zooms in).
  2. Tap the thorn (the horn beam gently lifts it out).
  3. **Choose a bandage:** stars, hearts or rainbow.
  4. Tap the paw to put the bandage on.

  The bandage she picks stays on the cheetah in the castle.
- **Lines:** "Ouch! The baby cheetah has a thorn in its paw." / "Tap the thorn to take it out." / "Pick a bandage!" / "All better!"
- **Food:** dinner bowl.
- **Learning:** following steps in order, caring.

### Level 7: Baby tiger, misty forest
- **Story:** lost in tall grass and fog, too far in for Magical to see.
- **Puzzle:** a trail of 7 paw prints that scrolls sideways. Only the next print glows, and tapping it lights the next one. Butterflies flutter as harmless distractors: tapping one makes it flutter, and it doesn't count as a miss. At the end, the grass parts to show the cub.
- **Lines:** "The baby tiger is lost in the tall grass. Follow the paw prints!"
- **Food:** dinner bowl.
- **Learning:** following a sequence left to right.

### Level 8: Baby Arctic seal, icy ocean
- **Story:** it floated away on a tiny piece of ice and is scared of flying, so it needs an ice path to scoot back to shore where Princess Rainbow waits.
- **Puzzle:** 5 ice blocks bob and drift. Tap the glowing one and it slides into the next gap in the path. Then the seal scoots across, one bounce per block.
- **Lines:** "The baby seal floated away! Tap the ice to build a path." / "Scoot, scoot, scoot!"
- **Food:** fish.
- **Learning:** sequence plus moving targets.

### Level 9: Baby leopard, rocky mountain at sunset
- **Story:** stuck on a ledge across a gap and too scared to jump onto Magical. It needs a bridge.
- **Puzzle:** 6 colored stones (red, orange, yellow, green, blue, purple) scattered in a shuffled order. The game asks for each color in rainbow order: "Tap red!" A correct tap adds that stripe to the bridge. A wrong tap wiggles the stone, and the game says: "That's blue! Find red."
- **Food:** dinner bowl.
- **Learning:** colors and rainbow order, choosing among options.

### Level 10: Baby wolf, snowy forest at night
- **Story:** lost in the dark, and Magical can't see where to fly.
- **Puzzle:** 5 numbered stars drift slowly in the sky. "Find number 1!" A correct tap lights a glowing beam to the next star. A wrong tap twinkles that star, and the game says: "That's 3. Find 2!" When all 5 are lit, the path shines down to the pup, which does a tiny howl.
- **Food:** dinner bowl.
- **Learning:** numerals 1–5.

---

## 8. Naming the babies

- **When:** right after the first rescue of each baby, via the "Name me!" button. If a baby is rescued but has no name, which applies to the existing jaguar save, ask on the next castle visit.
- **Screen:** the happy baby large, and the line "What should we name the baby {animal}?"
  - A big text field: 32 px text, autofocused from the button tap so the phone keyboard opens.
  - A big **Done ✓** button (disabled while the field is empty) and a small **Skip** button.
- **Done:** the game says "Hi, {name}! Welcome to the castle!", sparkles, and goes to the castle.
- **Skip:** the name becomes "Baby {Animal}".
- **Rename:** a small pencil button beside the name tag in the castle reopens the same screen.
- **Validation:**
  - Trim, collapse repeated spaces, and allow at most 16 characters.
  - Allow letters (including accented ones), digits, spaces, `'` and `-`.
  - Display it with `textContent` only, never `innerHTML`.
- **Use the name everywhere after naming**, for example "{name} loves dinner!", "{name} is taking a nap", and the map line "{name} is safe at the castle!"
- **Stretch goal: big ABC keyboard.** An on-screen A–Z keyboard with huge keys that says each letter's sound when tapped, so she can type the name herself. It should offer the native keyboard too.

---

## 9. Castle (all the babies)

- **Friends row:** 10 slots in level order. Rescued babies show their face, and the rest show "?" clouds. Tapping a face puts that baby on the cushion with its **name tag** above.
- **Eat / Pet / Play / Nap** work for every baby:
  - Eat uses that baby's food art (table below) with chomp sounds.
  - Pet shows hearts and plays its sound.
  - Play rolls a ball that the baby pounces on. The seal balances the ball on its nose instead.
  - Nap brings night, closed eyes, floating Zzz and a lullaby.

| Baby | Food |
|---|---|
| Jaguar, Cheetah, Tiger, Leopard, Wolf | dinner bowl |
| Flamingo | shrimp |
| Panda | bamboo |
| Giraffe | leaves |
| Peacock | berries |
| Seal | fish |

- **Finale:** the first time all 10 are rescued, a **castle party** plays automatically. All the babies gather in the courtyard, with fireworks, a song and a "Party" sticker. Tapping any baby plays its sound and a little hop. After that, a 5th castle button, **Party**, replays it.

---

## 10. Save data (v2)

```js
localStorage['rainbow-rescue'] = {
  v: 2,
  rescued: ['jaguar', ...],          // first-time rescues, in order
  unlocked: 2,                       // highest open level (1-based)
  names: { jaguar: 'Sunny' },        // typed names
  bandage: 'hearts',                 // cheetah's chosen bandage
  partySeen: false,
  seenUnlock: 2,                     // last unlock animation shown on the map
  easier: false                      // grown-up switch
}
```

- **Migrating from v1** (`{rescued:[...]}`): set `v:2` and `unlocked = rescued.length + 1`, and fill in the other fields with defaults.
- Wrap every read and write in try/catch. The game must still run without storage, with progress lasting only for the session.
- "Grown-ups: hold to reset" clears everything, names included.

---

## 11. Narration and future voices

- Move every spoken line into **`lines.js`** as `{ key: "text with {name} / {animal} slots" }`, and call `say('key', vars)`.
- Today, `say()` uses the Web Speech API: it picks an English voice (Samantha, Karen, Moira, Tessa, Google US English, Aria, Jenny, Zira, in that order), at rate 0.9 and pitch 1.15.
- **Planned upgrade:** better audio. One option is recording family voices (Princess Rainbow's lines by her, the rest by a parent). The other is pre-generating lines with a TTS service (ElevenLabs, OpenAI, Google) as MP3s in `/audio/<key>.mp3`.
  - `say()` plays the file when one exists and falls back to TTS otherwise. Lines with a `{name}` slot always use TTS, or join a recorded line to a TTS name.
  - On GitHub Pages (HTTPS), a grown-up "Record voices" mode using `MediaRecorder` is possible. This **does not** work inside a claude.ai artifact.
- **Voice picker** in the grown-up area: list `speechSynthesis.getVoices()` (English only), preview each, and save the choice.

---

## 12. Technical plan

### Suggested file layout (ES modules, no build step)
```
index.html            shell: SVG <defs>, scene containers, topbar, caption
css/game.css
js/main.js            boot, go(), shared controls, ENTER registry
js/core.js            token, later, tween, save (v2 + migration), SFX, say()
js/lines.js           all narration
js/levels.js          LEVELS table: id, order, island pos, habitat, fly knobs, food, sound
js/art/rider.js       Princess Rainbow + Magical
js/art/animals/*.js   one module per baby: body(state,id), face()
js/art/scenes.js      habitats, castle, clouds, map islands
js/scenes/map.js | fly.js | celebrate.js | naming.js | castle.js | party.js
js/levels/<id>.js     each exports enter(ctx), the level's puzzle only
js/helpers/fx.js      beam(), sparks(), hearts(), floaty(), comfort(), hopOn()
tests/play.py         Playwright playthrough
```
- ES modules need a server. Run locally with `python3 -m http.server`, because `file://` won't load modules.
- **Trade-off:** the multi-file version can't be pasted into a claude.ai artifact as is. That's fine now that it lives on GitHub Pages.

### Lessons from v1 to keep
- **iOS speech:** the very first `speechSynthesis.speak()` must happen inside a tap handler, which is why Play speaks directly. Later calls can come from anywhere.
- **iOS speech:** `cancel()` followed immediately by `speak()` can drop the new line, so wait about 90 ms after cancelling.
- **Audio:** resume the `AudioContext` on every `pointerdown` on the stage. On iPhone, the silent switch mutes Web Audio.
- **SVG animation:** CSS-animated SVG groups need `transform-box: fill-box`. Never put a CSS transform on an element that also has a `transform` attribute; wrap it in a `<g>` instead.
- **Tap targets:** keep hit rectangles *outside* animated groups. A hit rect inside a group changes the group's bounding box, which shifts its rotation origin.
- **Moving the camera:** move it with `transform` on one large SVG world. Don't use scrolling.
- **Gradients:** reference shared gradients from the hidden `<defs>` SVG. That SVG must not be `display:none`, or the gradients break.
- **Timers:** clear any `setInterval` when `token` changes (see the nap Zzz loop).
- **Text input:** use 16 px or larger so iOS doesn't zoom in.

### Testing
- Debug hooks are available only with `?debug` in the URL: `window.__game = { go, save, setLevel }`.
- The Playwright script (phone viewport 390×760) plays every level. It steers Magical onto stars by reading their positions, taps `data-hit` targets, checks one miss tap, and confirms the celebration, naming and castle screens. It fails on any console error.
- Before shipping, play-test each new level on a real iPhone or Android phone with sound on.

---

## 13. Build order

1. **M1 Foundation:** split into modules, `lines.js`, save v2 + migration, sequential unlock with the cloud-lift moment, snaking map path, naming screen, baby jaguar art update, debug hooks + test harness.
2. **M2 Levels 2–4:** flamingo, panda, giraffe, plus per-level flight scenery and difficulty settings.
3. **M3 Levels 5–7:** peacock, cheetah (with the saved bandage choice), tiger.
4. **M4 Levels 8–10:** seal, leopard, wolf, plus bumper clouds.
5. **M5 Castle:** multiple babies, name tags and rename, per-baby food and sounds, the party finale.
6. **M6 Extras:** voice picker, the Easier switch, the ABC keyboard, recorded or pre-generated voice lines.

Ship each milestone to GitHub Pages so she can play it, then adjust based on her reactions.

## 14. Still to decide
- Voice upgrade route: family recordings, pre-generated TTS, or both.
- The party song and whether she wants a "Party" sticker book.
- Anything she wants to change once she plays each level.
