# Bharat Quest (India Skill Trail)

A map of India you travel like a game. Pick any of the 29 states — nothing is locked — and learn
its six skills: **cooking** (a 3D kitchen with five dishes of the state), **language** (a phrasebook
spoken by Sarvam's voices), **farming** (a 3D field of the state's crop), **dance**, its
**fighting art or traditional sport** (3D fighting, Thoda archery) and **reading** (a legendary
work read in a 3D reading room).

29 states · 174 skills · 22 languages · 10 Sarvam products · all games in three.js

**Live app**: https://india-skill-trail.lovable.app

Built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/95667380-eeae-5852-9cdf-c3f21696848c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Sarvam APIs in this app

Every Sarvam call runs in a TanStack Start server function, so the key never reaches the browser.
Add the secret in Lovable → More → Secrets (or `.env` locally):

```
SARVAM_API_KEY=...
```

| Where in the app                          | Sarvam product                   | What it does                                            | Code                                  |
| ----------------------------------------- | -------------------------------- | ------------------------------------------------------- | ------------------------------------- |
| Lesson panel → Listen                     | Bulbul v4 Flash (text to speech) | Reads lessons and phrases aloud, one voice per language | `src/lib/bulbul.ts`                   |
| Lesson panel → "Read in another language" | Mayura + Sarvam-Translate        | Translates a lesson into any of 23 languages            | `src/lib/translate.ts`                |
| Phrasebook → mic button                   | Saaras v4 (speech to text)       | "Say it" — hears a phrase and scores how close it was   | `src/lib/saaras.ts`                   |
| "Ask the Guru" chat button                | Sarvam 105B (chat)               | A guide that answers questions about the trail          | `src/lib/guru.ts`                     |
| Chat mic button                           | Saaras v4                        | Turns a spoken question into text                       | `src/lib/saaras.ts`                   |
| Studio → Scan a page                      | Sarvam Vision (Document AI)      | Reads a photo, scan or PDF into text                    | `src/lib/vision.ts`                   |
| Studio → Translate a document             | Document Translation             | Translates a PDF/Word/sheet/slides file, layout kept    | `src/lib/doc-translate.ts`            |
| Studio → Dub a video                      | Dubbing (Content Studio)         | Dubs a short clip with the speaker's voice, plus SRT    | `src/lib/dubbing.ts`                  |
| Studio → Your voice                       | Instant Voice Cloning            | Speaks a line in the traveller's own voice              | `src/lib/voice-clone.ts`              |
| Floating voice-agent widget               | Voice Agents (Samvaad)           | Optional call/chat widget                               | `src/components/VoiceAgentWidget.tsx` |

The Voice Agents widget stays off until its four ids from the Voice Agents dashboard (Deploy with
code → Embed) are set as Vite environment variables:

```
VITE_SARVAM_AGENT_API_KEY=...
VITE_SARVAM_AGENT_APP_ID=...
VITE_SARVAM_AGENT_ORG_ID=...
VITE_SARVAM_AGENT_WORKSPACE_ID=...
```

## 3D cooking game

Every place's cooking lesson is played in 3D (three.js) instead of read-and-quiz. Each state
has five authentic dishes of its own to pick from (`src/data/dishes.ts`); pick one, turn the
stove knob to light the gas, tap the ingredient each step asks for, lift and tilt the oil
bottle to pour, stir with the spoon, then turn the flame down to low and let it simmer.
Finishing a dish marks the cooking skill learned.

- Dishes (five per state): `src/data/dishes.ts`
- Rules and steps: `src/lib/cooking-game.ts` (tested in `src/test/cooking-game.test.ts`)
- The scene and the game panel: `src/components/cooking3d/CookingGame.tsx`
- Dish picker and the cooking tab: `src/components/cooking3d/CookingSection.tsx`, wired from
  `src/components/PlacePanel.tsx`

## 3D fighting game

Each place's fighting art (or traditional sport) is a real-time 3D bout on a mud akhada. You
move with WASD or the arrow keys (or the on-screen pad), punch with J, kick with K and hold L
to block; the rival moves, blocks and fights back. Both fighters have health bars; win the
bout to mark the skill learned.

- Each art's weapon, move names and mat colour: `src/data/fighting-arts.ts` (Gatka with a
  wooden stick, Sqay and Kalaripayattu with sword and shield, Kushti and Aki Kiti bare-handed)
- Rules and numbers: `src/lib/fight-game.ts` (tested in `src/test/fight-game.test.ts`)
- Fighter model and poses: `src/components/fighting3d/fighter-model.ts`
- The arena, HUD and controls: `src/components/fighting3d/FightGame.tsx`
- Wired in from `src/components/PlacePanel.tsx` when the skill is fighting

## 3D farming

Each state's farming lesson is a 3D scene of its own crop: cotton rows with a tractor (Telangana),
an apple orchard (Himachal), saffron beds (Kashmir), a forest camp (the rest), with four things to
do in order — plough, sow, water, harvest. The crop and its colours live in `src/data/crops.ts`;
the scene is `src/components/farm3d/FarmGame.tsx`.

## Thoda — 3D archery

Himachal Pradesh's Thoda, the Baisakhi archery contest, is a 3D range: move the crosshair over
the straw target's legs and click to loose a blunt arrow. A hit below the red knee line counts
(and the target hops and kicks its legs to dodge), a hit above the knee is a foul, and three
hits out of five arrows win the round.

- Rules: `src/lib/thoda-game.ts` (tested in `src/test/thoda-game.test.ts`)
- The range and the panel: `src/components/archery3d/ThodaGame.tsx`

## Reading — the 3D reading room

Reading is the sixth skill on every place. The legendary works of a state (three per state,
in `src/data/books.ts`) open in a 3D reading room — brick wall, tall windows, bookshelves,
plants, and a table with an open book. Click the book, read through the works one page each,
and the reading skill is learned.

- Works: `src/data/books.ts` · reading lesson: `src/lib/reading.ts` (tested in
  `src/test/reading.test.ts`)
- The room: `src/components/library3d/LibraryGame.tsx`
