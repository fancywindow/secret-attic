# secret-attic
Restore the Sparkees' magic with adventures from the human world

**Play:** https://fancywindow.github.io/secret-attic/

On an iPad: open the link in Safari, tap Share → Add to Home Screen, then always launch it from the Secret Attic icon. It runs full-screen, and progress saves on that iPad.

## How it's made
The whole game is one self-contained file, `index.html`, built from the pieces in `src/`:

- `sprites.js` – Zoe's pixel sprites and hair styles
- `engine.js` – palette, drawing helpers, save data, music and sound effects
- `world.js` – the stage, Zoe and the Sparkees, dialog, transitions, input
- `art.js` – the hallway, stairs, forest and library paintings, chapter-one items and icons
- `art2.js` – answer and family icons, book covers, the art studio and bathroom paintings, new room items, photo-to-pixel-art
- `art3.js` – food icons, the kitchen, the Reading Tower, library construction
- `quests.js` – all quest text: reading quests, art quests, family members, routines and room presents
- `flow.js` – save upgrades, quest picking, presents, and the magic effects every room shares
- `scenes.js` – the hallway, stairs, forest and library
- `scenes2.js` – the art studio (Dot) and the bathroom (Bubbles)
- `scenes3.js` – the kitchen (Chef Noodle), the Reading Tower (Pip), and walking home
- `main.js` – overlays (mirror, quest pages, pickers, camera, sink), title screen, startup
- `main2.js` – the present picker, the quest-in-progress card, and Greg's Magic Map
- `art4.js` – the Music Room painting, the drum kit and other music presents, prize icons
- `scenes4.js` – the Music Room (Bonk), drum sounds, the practice flow
- `qa.js` – QA mode: the test game, the test plan and its shortcuts
- `main3.js` – the practice timer, "my own idea" cards, Epic Quests, and the grown-ups pages
- `fonts/` – Andika (reading text, made for beginning readers) and Pixelify Sans (names and signs), embedded into the page
- `template.html` – page markup and styles

## Adding quests
Reading, art, and food quests are plain text in `src/quests.js`. Add an entry to `READ_QUESTS`, `ART_QUESTS` (mark it `size: 'doodle'` or `'project'`), or `FOOD_QUESTS` (copy an existing one), rebuild, and it joins the pool. The bigger the pools, the longer before a quest repeats. Presents live in `ITEMS` in the same file. Zoe's progress is stored on the iPad and carries over between updates.

## How the days work
- **Three new quests a day in each room.** Quests that were on the board yesterday sit out today, done or not, and the ones she has gone longest without seeing come back first. A skipped quest does come around again about a week later.
- **My own idea.** Each room's quest board (and the music stand) has one "I did something else, all on my own!" a day. She types what she did, gets a present, and the words show up on the grown-ups' page.
- **The Music Room.** One quest, every day: practice drums for 10 minutes (`PRACTICE_MIN` in `src/quests.js`). The music stand runs a timer that counts by the clock, so it keeps going while the iPad sleeps. "I already practiced" and "I had my drum lesson" also count. Practice brings back the drum kit one piece at a time.
- **Epic Quests.** On the title screen, tap Grown-ups → Epic Quest. Pick a chapter book (one star per chapter), drum practice days (stars light by themselves), or anything else, plus a real-world prize and an optional deadline. One runs at a time. It appears as a gold button in the game; when she finishes she gets a golden ticket, and a grown-up presses and holds on it once the prize is handed over.
- **Grown-ups → What has she been doing?** A day-by-day list of quests, practice, own ideas and Epic Quest steps. Everything is on the honor system.

## Testing a release (QA mode)
Open **https://fancywindow.github.io/secret-attic/?qa** on any device. QA mode:

- plays in its own test game, so the real one is never touched, even on the same device
- starts with every room already open, so there is no intro to sit through
- adds a blue **QA** button (bottom left) with this release's test plan: a checklist, a shortcut for each step, "Skip to tomorrow", "Ring the timer now", jumps to each room, and "Reset the test game"

The title screen shows the build time in the corner (in normal mode too), so you can tell which version a device is running. For each release, replace `QA_PLAN` at the top of `src/qa.js` with the steps worth checking. To undo a release, revert its merge commit on GitHub; saves are never deleted by an update.

To rebuild after editing anything in `src/`, run `python3 build.py` and commit the new `index.html`.
