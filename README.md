# Mighty Mini Missions

**Purpose**: a *screen-to-world launcher* for Max — tap once, pick a mission, then go play.

## Publish to GitHub + Netlify

### 1) Create a GitHub repo and push this folder
From `mighty-mini-missions/`:

```bash
git init
git add .
git commit -m "Initial Mighty Mini Missions app"
git branch -M main
git remote add origin https://github.com/<your-username>/mighty-mini-missions.git
git push -u origin main
```

### 2) Connect in Netlify
1. Go to [Netlify](https://app.netlify.com/) and click **Add new site** -> **Import an existing project**.
2. Choose **GitHub** and select `mighty-mini-missions`.
3. Build settings:
   - **Base directory**: *(leave blank)*
   - **Build command**: *(leave blank)*
   - **Publish directory**: `.`
4. Click **Deploy site**.

### 3) Open from any device
- Netlify gives you a URL like: `https://mighty-mini-missions-xyz.netlify.app`
- Open that URL on phone/tablet/computer.
- Optional: in Netlify, set a custom subdomain (Site settings -> Domain management) so it is easier to remember.

### Important note about image generation
- The app deploys as a static site on Netlify.
- The "Generate Illustration" button uses `/api/image`, which currently exists only in `server/server.js` for local use.
- On Netlify, core mission features work normally; illustration generation will show the fallback message unless you later add a Netlify Function.

## Joyce: weekly report, daily ideas, and learning (Slack)

Joyce is the family's Slack helper. Every Friday afternoon she posts a report with, for each child: what they mastered, what was tricky, and what to introduce next. During the week, tell her what you notice in everyday life and she'll fold it into the report. Ask her for ideas, correct her, and she learns, but only with your OK.

### Telling Joyce what you notice
Post in the report channel (or message Joyce directly) and include the child's name:
- "Max counted coins on his own at the farmers market"
- "Gabi recognized the word STOP on a stop sign"
- "Max and Gabi sorted all the laundry together"

Joyce replies in a thread to confirm. Family chatter in the channel that isn't about a child's learning, and isn't to her, gets no reply. Names come from `netlify/lib/kids.mjs`.

### Asking Joyce
Mention her in the channel (`@Joyce`) or message her directly:
- "What should we do today?" or "Any ideas for Gabi this morning?" gives one short activity per child, based on their next milestones, what's been tricky in the games, and what you've noticed.
- "How is Max doing with his learning?", "What is Gabi struggling with?", "Does he need my help with anything?" or "What games does she like?" answers like a teacher talking with a parent: what they've recently mastered, what they're still working on, where to focus, and (from which games they keep coming back to over the last 4 weeks) what they seem to enjoy. No counts or scores unless you ask for specifics.
- "What did the kids work on today?", "Did Max play this week?" or a follow-up like "Which words did he miss?" looks back at the games in detail: who played, which skills, how many tries, what was right on the first try, and when each child last played. It answers from synced game data only, so play on an offline tablet shows up once it's back online.
- "What have you learned?" lists her lessons and abilities. "Forget the worksheet lesson" or "stop the morning posts" undoes one.

### How Joyce learns (always with your OK)
Joyce never adopts anything new on her own. She posts a suggestion with **Approve** / **Not now** buttons, and nothing changes until you click Approve. If you click Not now, she won't bring it up again unless you ask.
- **Lessons**: when you correct her or tell her a preference ("Gabi hates worksheets", "keep Connor's ideas under 5 minutes", reply "that's not right" to the report), she offers to remember it as a lesson. Approved lessons shape every report and suggestion.
- **New abilities**: when you ask for something new she could do from the data she already has ("send me the activity every morning", "a reading summary on Fridays"), she proposes an ability: written instructions she follows, which can run on request, every weekday morning, or after Friday's report. Abilities can only read the kids' profiles, game progress, your observations, milestones, and the last report. They can't change anything or reach anything else, and need no code.
- **Code changes**: when something needs the app itself to change ("track handwriting practice"), she proposes it. On approval she starts a [Cursor cloud agent](https://cursor.com/agents) that makes the change and opens a pull request on GitHub, then posts the link in the same thread. Nothing reaches the site until you merge it.
- **Weekly look-back**: after the Friday report she reviews the last four weeks of conversations with her (not general family chat) and, if she sees a clear pattern such as repeated requests or things she couldn't do, proposes at most one new ability or change. Most weeks she proposes nothing.

What she has learned lives in Netlify Blobs (`joyce/memory.json` in the `progress` store). The built-in abilities ("How they're doing", "Activity for today", and "What they practiced") are in `netlify/lib/joyce-memory.mjs`.

### How it works
- Every game logs each answer (`progress.js`): which child, which skill, which item, and whether it was right on the first try. Train Set finds, Monster Maker feelings, and completed Missions count as practice only (no right/wrong).
- The child is whoever is picked on the Mighty Mini Missions home screen on that device. Coin Record Run opens on that child too, and credits whichever player is selected in the game.
- Answers queue on the tablet and sync to `/api/progress` (a Netlify Function that saves to Netlify Blobs). Offline play syncs the next time the app is opened online.
- Fridays at 3pm Central, `netlify/functions/joyce-clock.mjs` (runs hourly, in your time zone) starts the report: it combines game data with your observations and Joyce's lessons, asks OpenAI to write it up, and posts it to Slack. If OpenAI fails, a plain version is sent instead.
- Slack messages and button clicks go to `/api/joyce`, which checks Slack's signature and hands the work to a background function (`joyce-work.mjs`), since thinking can take longer than Slack waits. The logic is in `netlify/lib/joyce-brain.mjs`.

What the report counts as:
- **Mastered**: an item (a word, a letter, a math fact) right on the first try the last 3 times, and at least 75% of the time overall.
- **Working on**: a skill under 70% first-try this week (5+ tries), or an item missed more than half the time.
- **Try next**: the next unmet goals from the K-2 monthly milestones spreadsheet, plus the next game step from `netlify/lib/curriculum.mjs`.
- **Milestones met**: Joyce credits a spreadsheet milestone when game data or one of your observations clearly shows it, and stops suggesting it after that.

### Milestones and kids
- `netlify/lib/kids.mjs` says which spreadsheet sheets guide each child (for example, Max uses 2nd-grade Math and 1st-grade ELA). Update it as the kids grow.
- After editing the spreadsheet, regenerate `netlify/lib/milestones.mjs`:

      python3 netlify/tools/import_milestones.py "/path/to/Kindergarten-Second Grade Monthly Milestones.xlsx"

### One-time setup
1. Push to GitHub so Netlify deploys the functions. Note your site address (like `https://mighty-mini-missions-xyz.netlify.app`).
2. **Create Joyce in Slack**: go to [api.slack.com/apps](https://api.slack.com/apps) → **Create New App** → **From a manifest** → pick your family workspace. Paste `netlify/slack/joyce-manifest.json`, replacing `YOUR-SITE` with your site address, and create the app.
3. Click **Install to Workspace**. When asked where to post, choose the report channel.
4. In the report channel, type `/invite @Joyce` so she can read what you post there.
5. **Netlify environment variables** (Site configuration → Environment variables):
   - `SLACK_WEBHOOK_URL`: Slack app → **Incoming Webhooks** → the webhook URL for your channel
   - `SLACK_BOT_TOKEN`: Slack app → **OAuth & Permissions** → Bot User OAuth Token (starts with `xoxb-`)
   - `SLACK_SIGNING_SECRET`: Slack app → **Basic Information** → Signing Secret
   - `OPENAI_API_KEY`: your OpenAI key
   - `REPORT_SECRET`: any long password you make up (protects the preview link)
   - `JOYCE_APPROVERS`: your Slack member ID (Slack → your profile → ⋮ → Copy member ID), so only you can approve what Joyce learns. Separate several with commas.
   - `JOYCE_TABLET_KEY`: a long password you make up. The Android app sends it with each help request. It is separate from `REPORT_SECRET`.
   - `CURSOR_API_KEY`: for code changes only. Create one at [cursor.com/dashboard](https://cursor.com/dashboard) → API Keys, and connect GitHub in Cursor so its agents can open pull requests on this repo.
   - Optional: `OPENAI_MODEL` (default `gpt-4o-mini`), `REPORT_TIMEZONE` (default `America/Chicago`), `REPORT_HOUR` (default `15`), `JOYCE_MORNING_HOUR` (default `7`), `JOYCE_REPO_URL` / `JOYCE_REPO_BRANCH` (default this repo's `main`), `CURSOR_MODEL`
6. Redeploy in Netlify (Deploys → Trigger deploy) so the functions pick up the variables.
7. On each tablet, open Mighty Mini Missions once and tap that child's name.
8. Test Joyce: post "Max tested Joyce" in the channel (she should reply in a thread), then message her "what should we do today?".

If you created the Slack app from an older manifest, update it from the manifest again (with the same `YOUR-SITE` replacement), then click **Reinstall to Workspace**. Newer versions add **Interactivity** (for the Approve buttons), the `users:read` permission (so Joyce knows who's talking), and `files:read` (so she can open files you send her).

### School breaks

Tell Joyce in Slack (a DM, or the channel with @Joyce) when there's no school: "no school Dec 21 to Jan 1, Christmas break", "Gabi's sick today", "taking Friday off for Max's birthday", "we're on vacation next week". She confirms the days and who's off. Leave out names and it's everyone.

On a break day:

- **Today with Joyce** says no school and shows that child's free games and a move card, with nothing required and no cold check.
- When everyone is off, Joyce skips the morning notes and the game-gap check.
- When Max is off all week, she skips the Friday AdaptedMind reminder.
- When everyone is off all week, Friday gets one line instead of a report. The next report covers everything since the last one.
- In a partly-off week, the report knows which days were breaks, so a quiet stretch isn't read as a struggle.

Plans change: "actually we're doing school tomorrow" or "Gabi's better, she'll do school Thursday" puts those days back. "What breaks are coming up?" lists them. A sick day told a few days late still counts for that week's report. Breaks are kept in Blobs at `joyce/breaks.json` (`netlify/lib/school-breaks.mjs`).

### Sending Joyce files

Send Joyce a file in a direct message, or in a channel message that names her: a PDF (like an app's progress report), a photo of a worksheet, a forwarded email, or a text file. She reads it and saves what it says about each child for Friday's report. Files in channel messages that don't name her are never opened. If she can't open a file, she says why instead of dropping it. Opening files needs the Slack app's `files:read` permission.

### AdaptedMind in Friday's report

Joyce can't sign in to AdaptedMind, and no AdaptedMind password is stored. Two things bring its reports to her inbox (`/api/joyce-inbox`), and each becomes a note for Max's Friday report:

- **Recent lessons, weekly (one tap):** open `/joyce-inbox/` on the site once per device, paste the inbox key, and add the **Send to Joyce** button to your bookmarks (drag it to the bookmarks bar, or on a phone copy its code into a bookmark's address). Each week, open [AdaptedMind's recent lessons](https://www.adaptedmind.com/performance-panel/lessons/recent) signed in as usual and tap the bookmark. The page's text goes to Joyce. You can also copy the page and paste it on `/joyce-inbox/`.
- **Daily Progress Update emails (automatic):** a Google Apps Script in your Gmail sends each new email's text every hour. Setup steps are at the top of `tools/joyce-inbox/adaptedmind-email.gs`.
- **Friday reminder:** if the recent lessons haven't come in by 1pm Friday, Joyce DMs you the link, before the 3pm report.

Setup: add `JOYCE_INBOX_KEY` in Netlify (a long password you make up, for example from `openssl rand -hex 24`), redeploy, then use the same key on `/joyce-inbox/` and in the Gmail script. Optional: `JOYCE_NUDGE_HOUR` (default `13`).

### Joyce on the Android tablets

For local development in Codex, Cursor, or a terminal, see [the Android build and test guide](joyce-tablet/README.md).

A round picture of Joyce floats over other apps (Reading.com, Adapted Mind, and the rest). The child taps her, the screen freezes, and they tap a word or draw around a problem. They can talk at the same time. She talks it through in a natural voice. A letter with more than one sound, or a silent e, becomes the hint. The child answers, and she continues until they reach the word together. Each moment is saved as an observation Friday's report already reads: what they pointed at, the hints, whether she said the answer, and whether they tapped **I got it**. The screenshot itself is not stored.

The app is `joyce-tablet/`. Install `joyce-tablet/app/build/outputs/apk/debug/app-debug.apk` on each Onn tablet (Files or Chrome → allow install from that app). Android 8 or newer.

On the tablet, a grown-up:

1. Opens **Joyce**, taps the child's name, and enters the site address and `JOYCE_TABLET_KEY`. **Test the key** should say the key works. Redeploy the site after adding the key.
2. Taps **Turn Joyce on** and allows Joyce to show over other apps.
3. Taps **Allow screen pictures**. That opens Accessibility. Turn Joyce on there once. If the switch is gray, open Apps, tap the three dots on Joyce, and allow restricted settings. Family Link may ask for a parent. After that, a child can tap her without the share button. Until that switch is on, the first tap in a learning block still asks Android to share the screen.

Then the child taps her picture, points, and talks, or taps **Ask Joyce** without speaking. Joyce answers when they pause. The play button repeats her hint. A new mark starts a new question, and the check button (**I got it**) returns immediately to the learning app. If the microphone is busy or permission is off, tapping still works. Connor's iPad can't run this. The same app works on his Android tablet later: pick his name on that device.

**Get the newest Joyce**, on the grown-up screen, reads `joyce-latest.json` on the site. That file names the version and a download link. The link can be a Google Drive share link (set sharing to anyone with the link) or `/downloads/joyce.apk` on this site. If the version is newer, the tablet downloads it and Android asks to install. Allow Joyce to install unknown apps when the tablet asks. Family Link may still ask a parent for that one setting.

Tutoring and picture-interpretation fixes on the website take effect on the next request without an APK download. Updates to the Android overlay itself still use **Get the newest Joyce**.

### Today with Joyce

Joyce leads the Learning Land block. Each child opens **Today with Joyce** at the top of their Mighty Mini Missions home screen. Joyce greets them and shows the day's cards: a lesson she teaches, a game, a short movement mission, and, for Max, Reading.com and AdaptedMind.

- **Max** keeps finishing Reading.com. After the lesson, Joyce asks which number he finished. Lesson 120 is a celebration, and Friday's conference asks you about his next reading lane before anything replaces it. AdaptedMind stays on smart practice. Coin Record Run covers coins.
- **Max's First Grade gaps** come before Second Grade work. Stephanie marked every First Grade goal of the milestones spreadsheet on 2026-11-08 (`netlify/lib/baselines.mjs`: 33 met). The Friday report's goals for Max stay in First Grade for each subject until that subject's First Grade goals are all met, then move to Second Grade for that subject alone (Bible already has). A goal also counts as met when Joyce's steps tagged with it are learned. His board works on the gaps: a word-study card after Reading.com (Word Workshop for compound words, contractions, and nouns/verbs/adjectives; Joyce's lesson for building sentences), and a First Grade math card on Monday, Wednesday, and Friday (Penguin Pond for skip counting, odd and even, and bar graphs; Joyce's lesson for solid shapes), with regrouping in Moon Crates on Tuesday and Thursday until the math gaps are done. Skip counting and 3D shapes start as a three-question cold check; a miss sends them back to practice. Every other writing day, after the letter and word, Max tells a short story out loud and writes one sentence from it.
- **Max's writing** is a fourth stop every school day, after math. Joyce draws one lowercase letter stroke by stroke, with a green dot where the pencil starts, and says each stroke. Max writes it three times on paper, then one short word made only of letters he has already done. Letters come in families that start the same way (c o a d g q, then l t i j, r n m h b p, u y v w, e s f k x z), one new letter a day. Then he looks at his own page: **Yes, they fit** or **Not yet**. Three fits in a row moves him from big boxes to small boxes to lines, and the cheer channel says so, so you can look at that page. Two "not yet" in a row moves him back one size. Print the paper from the card's **Grown-up: print writing paper** link or `/writing-paper/?size=big` (`small`, `lines`). Each card logs one Handwriting practice (no right or wrong) for Friday's report. The letters are in `netlify/lib/handwriting.mjs`.
- **Writing on the screen.** Joyce's writing card has the paper right on it, so nothing needs printing: the child writes under the letter Joyce draws, then sees that same page when Joyce asks if the letters fit. Real paper still works, and the print link stays. **My Writing** (`/writing-pad/`) is the same paper for writing anything: big boxes, small boxes, or lines, five pencils, an eraser, and undo. It's on every child's home screen, on the cards screen, and on the finished-for-today screen. Pages save by themselves under **My pages**, on that tablet only. A stylus or a finger works; once a stylus touches, a resting hand is ignored. The paper lives in `writing-paper/pad.mjs` and the saved pages in `writing-paper/pages.mjs`. Free writing logs one "Free writing" practice a page, with no right or wrong.
- **Gabi's** daily reading and math are Joyce's, and they follow the Kindergarten sheet of the milestones spreadsheet month by month (`CHAINS.gabi` in `netlify/lib/classroom.mjs`; every step names its sheet goal). She is through Reading.com lesson 34, so September and October reading (letters and sounds) start as met, and November's CVC blending is met too: she read every Otter Slide word, with stars, before the game reported to Joyce (Stephanie, 2026-11-24; `netlify/lib/baselines.mjs`). Otter Slide stays in her bonus rotation as review. Reading: short-vowel words in Otter Slide (November; vowels in the game's order a, o, i, u, e), sight words in Word Tree and The Cat (December), then sh/ch/th, blends, more sight words, and stories (January). Math: counting to 10 and number names (September), counting to 20 and patterns (October), more and fewer and adding within 5, then 10 (November). Otter Slide reports each word's first try to Joyce, credited to that word's vowel. A step is skipped when its goal is already met another way: Stephanie's baseline, or a goal Friday's report credited from an observation. Her bonus game changes each school day, picked from games for goals she has reached and never the game already on her board. Reading.com and AdaptedMind stay installed.
- **Connor** follows the Kindergarten Readiness Checklist (`netlify/lib/readiness-checklist.mjs`); Stephanie's 2026-11-09 marks are his starting record (`netlify/lib/baselines.mjs`: 19 of 33 met). His reading stop starts with Letter Lights: letter names in four groups (A to F, G to L, M to R, S to Z), each reporting to its step. Then letter sounds (Jungle Jump for A to F and G to L, which reports his answers; Joyce's lesson for M to Z). Hatch Match picks its own letters and can't report on a group, so it stays a bonus with The Lost Helpers (Lost Helpers on Monday, Wednesday, and Friday; Hatch Match on Tuesday and Thursday). The Moon Path is Lark and Nib S1E1, which he has finished; it is not on his board. Counting stays at 1 to 10 until the three-day rule is met, and the counting card takes turns between Dump Truck and Sundae Stand, one game per school day (`TAKE_TURNS` in `netlify/lib/classroom.mjs`); both report to the same counting steps. Counting to 20 is not on the checklist. The Practice stop is the next checklist item he hasn't shown: Nest Numbers (numbers 1 to 10), then Basket Sort (sorting), each reporting to Joyce; with both learned the stop goes away. His writing card (`netlify/lib/prewriting.mjs`) works from lines down, lines across, circles, C, N, and R to writing CONNOR on big-box paper; two of his own "yes" checks in a row move him on. His Friday report goals come from the checklist, and the Kindergarten sheet starts only after every checklist item is met.
- **Lark and Nib stories** (Connor and Gabi): Monday, Wednesday, and Friday give each child their next episode in `lark-play/episodes.mjs` that they have not finished. A missed story day just waits for the next one, and a finished episode never comes back. With no unfinished episode, the day keeps its usual reading card. The story is the second mission, after counting, so its opening pictures load during counting. Today's story is fixed when the board is first opened. Joyce saves a finish when the story card is checked off, which requires the episode's real completion event after the card was opened. Once a day she also looks through the last few days of events for a finish made outside the card. A finish is participation, not mastery. For 14 days after a finish, the episode's new sounds and words come up about three times as often in Otter Slide, Hatch Match, The Lost Helpers, and Jungle Jump (`shared/focus.js`, from the `focus` action of `/api/classroom`). The child's own first tries in those games still decide mastery.
- **Ethan** gets one short colors or counting card and Train Set. Number Train (a quest for knowing numbers by sight: 1 to 3, then 5, then 10) is one of his games to pick from.
- **Ask Joyce** is a live conversation, capped at 5 minutes, with a daily limit (default 10 minutes, `JOYCE_LIVE_MINUTES_PER_DAY`). Lessons themselves stay turn-based so a noisy room and the bill stay manageable. If her recorded voice isn't available, the tablet speaks instead.

A school day is a **dose**, not a length of time: reading (letters for Connor), math (counting for Connor), a rotating practice game for Connor, writing for Max, and one bonus the child picks, either a game or a short move. Ethan gets one little job and a bonus. The board shows those stops and a **Go** button that opens the next one, so a child doesn't have to choose. A child who works fast and accurately finishes early. A child who drifts simply has less free time.

A checkmark means the work happened:
- A lesson counts once every question has a real answer.
- A game counts once enough answers from that game reach the progress log after the child tapped **Play**: 3 to 10 depending on the game, half that for Ethan. Joyce checks once more a few seconds later, since a game syncs after the child leaves it.
- Max's Reading.com counts once he reports a lesson number higher than the last one. AdaptedMind and move cards are on the honor system.

### Game gaps

Weekday mornings at `JOYCE_MORNING_HOUR`, Joyce checks each child's milestone sheet for the subjects their board teaches (Gabi: Kindergarten Reading and Math; Max: First Grade, then Second Grade, ELA and Math; Connor: the readiness checklist's reading and math, then Kindergarten). For the goal each child is on now and the one after it, a goal with no game is a gap: either Joyce teaches it only as a lesson, or nothing on the path covers it. She DMs the first id in `JOYCE_APPROVERS` (or posts to the report channel if that isn't set) one list of new gaps. Each gap is sent once while the child is heading toward it, and once more when they reach it. The logic is `netlify/lib/milestone-gaps.mjs`; what she's already sent is `classroom/gaps-told` in the `progress` store. To fill a gap, add a step tagged with that goal (and a game for it) to the child's path.

### Step games

Word Tree (Gabi's sight words), Word Workshop (Max's compound words, contractions, and word jobs), Penguin Pond (Max's skip counting, odd and even, and bar graphs), Letter Lights (Connor's letter names), and Dump Truck (Connor's counting to 5 and to 10) share one loop in `play/steps.mjs`. Each level is one of Joyce's steps. A Joyce card opens the game on that step's level, keeps it there, and reports each first try to that step, so the game fills the card and moves the step toward mastery. Opened from the home screen, three clean first tries in a row open the next level, and nothing reports to a step. A picture at the top fills one piece per answer (ornaments on the tree, gifts on the sleigh, fish in the bucket, lights on the string, holes filled in the road). A miss greys out that choice and says what the tapped one was, and the item comes back two problems later. **Hint** (or **Help**) gives a clue and shows something to look at; a try after a hint isn't counted as a clean first try. Dump Truck has no choices to grey out: he taps the rock pile to load one rock at a time and taps **Go**. Extra rocks still land and nothing says the running count. A miss says too many or not enough and leaves the rocks so he can count them and fix the load, and **Count with me** counts the rocks in the truck with him. Each game's look and theme words are in its `skin.mjs`, and its rules in the other files. `play/step-games.test.mjs` checks the word lists match Joyce's, and `play/dump-truck.test.mjs` checks Dump Truck's loads and its turns with Sundae Stand.

### Skill map

Each child has one skill map. Academic steps are the ones on their Today with Joyce path. Essential skills are the first six steps of each skill in the [Skills Builder Universal Framework](https://www.skillsbuilder.org/global/universal-framework): Listening, Speaking, Problem Solving, Creativity, Adapting, Planning, Leadership, and Teamwork.

A skill is not confirmed until it shows up twice.

- **Shown** means the usual mastery rule is met. The path moves on the same day.
- **Confirmed** means a later school day included a one-minute **Show me** check: 3 questions, no teaching first, and at least 2 right. Only the first answer counts. Asking for help leaves that question out. There is at most one check a day. The same check comes back 7 days later, then 21 days later. A short check puts that step back on the board as another look.
- **Essential skills** are confirmed from spotted moments, not from quizzes. Two notes from you, on different days, are enough. Joyce names the step in her reply ("I'm counting this as Teamwork: working together"). Reply **not that** and she takes it off. A child who misses a question and still finishes, or who asks for help and then finishes, can also leave a spot, but two of those same automatic spots do not confirm a step by themselves.
- Children never see essential-skill steps or scores, and nothing is locked behind one. Ethan is not part of essential skills. Say **stop counting essential skills** and Joyce stops.
- New learning games practice one Getting started step (steps 1–4) inside the play. The educator toolkit is `netlify/skills/UF2.0-Toolkit-Educators.pdf`. Games already built stay as they are until that game is changed.

Friday's conference reads the map: confirmed, still to check, slipping, what was spotted, and one off-screen invitation. A cold check missed twice becomes an Approve / Not now decision. The Friday report mentions essential skills only as spotted strengths.

Each lesson starts with Joyce teaching the skill, then the practice. She speaks one line at a time, speaks every question, and **Hear it again** repeats that line. Her picture shows when she is talking. **I need help** replays that teaching, a second tap offers a wiggle break, and a third sends you a note. After that third tap, **Stop this one for today** appears, so a hard skill ends the part instead of stretching the day. If a lesson sits untouched for 2 minutes, Joyce asks once whether they want to keep going. **Back** leaves the card unfinished. **Grown-up** opens a quick math check (no password), then lets you skip that card for today with a short note; the skip clears the day's dose without counting as mastery, and the note shows up in Friday's conference. Joyce never says you are making them do it.

A game card opens the game in a new tab with the child's name and `from=joyce` in the link, so the play is saved under that child whichever child the home screen last picked. At the end of a round the game sends its answers right away and shows one big **Back to Joyce** button (Joyce's picture in Hatch Match), which closes the game tab and returns to the board. Then **I'm done** checks the round. Joyce's spoken lines on this page let go after a time limit, so a voice that never reports it finished can't leave a button dark or a lesson stuck on its last question.

When a child finishes, Joyce says so and shows a couple of their games to play while the others finish. When every child who opened Today with Joyce that day is done, each finished tablet says **Everyone's done. Tablets down. Go play!**, and the cheer channel gets one line saying so.

Cheers go only to `JOYCE_CHEER_CHANNEL` (a Slack channel id), at most a few per child per day, plus Reading.com milestones 100, 110, and 120. Each one names something specific to celebrate, or says a child is truly stuck. The floating Joyce button's "still stuck" moment uses that same channel. Nothing is posted until the channel and bot token are set, and cheers never fall back to the family report channel.

Friday's report is followed by a **parent-teacher conference**. Joyce says what each child finished and what they're on now, and puts big decisions on their own Approve / Not now buttons: a long struggle, a brand-new strand, a shorter day, and Max finishing Reading.com. She keeps moving through the path you already approved. **Not now** is what puts a hold on the next step. Reply in the thread to adjust ("slow Gabi down on blends", "more Pokémon for Max").

One-time setup, on top of the Slack app you already have:

1. Create a channel such as `#joyce-cheers`, invite Joyce with `/invite @Joyce`, and on your phone set that channel to notify you for every message.
2. In Netlify, set `JOYCE_CHEER_CHANNEL` to that channel's id. Optional: `JOYCE_LIVE_MINUTES_PER_DAY` (default 10). Redeploy.
3. In OpenAI billing, set a monthly spending limit.
4. Headsets with microphones help when several kids can hear Joyce at once.
5. On each tablet, open the site, tap the child, tap **Today with Joyce**, and allow the microphone once.

The classroom is a web page, so this does not require a new APK. App links for Reading.com and AdaptedMind live in `netlify/lib/classroom.mjs` (`APPS`) if the tablets open them a different way.

The repeatable episode workflow is in [the episode production recipe](docs/episodes/PRODUCTION.md), with [a next-episode template](docs/episodes/episode-template.md). The Moon Path manuscript, art directions, timing plans, and rebuild tools are retained beside the episode.

### Preview or send a report any time
- Preview (posts nothing): `https://<your-site>.netlify.app/api/report-now?key=<REPORT_SECRET>`
- Send now: add `&send=1`. It appears in Slack within a minute or two, followed by Joyce's weekly look-back. This also starts a new report week, so Friday's report covers only what happens after.

## Design with Sid (Max's game-design coach)

Sid is a voice coach on the phone or tablet, nicknamed for the game designer Sid Meier. Max and Sid start from a blank page and invent the game together. Games and characters Max already plays are fine; Sid still nudges him to add his own twist. There is no starter game to play. When the plan is ready, a grown-up sends it to Cursor, which builds that game and opens a pull request. Nothing joins the games until the pull request is merged.

The first build should make his rules playable. Cute art (round shapes, soft colors, gentle outlines) can come at the end of that build, or as a later pass. Sid does not use the camera. After the built game is on the site, it can leave a short note about how play went, and Sid can talk about that the next time Max calls.

His voice is sent to OpenAI for the conversation. The API key stays on the server. A talk stops itself after 15 minutes. The build asks for the grown-up code again, so talking does not start one.

On Max's game list, the tile is **Design with Sid**. Other profiles do not see it.

### Setup
Add these with the other Netlify environment variables, then redeploy:

- `DESIGN_PARENT_CODE`: a code a grown-up types once on the spare phone. Voice stays unlocked on that phone. Builds ask for it every time.
- `OPENAI_API_KEY` and `CURSOR_API_KEY`: already used by Joyce. The Cursor account that owns the API key must have GitHub connected for `TeamReinagel/mighty-mini-missions`.
- Optional: `JOYCE_REPO_URL` (default `https://github.com/TeamReinagel/mighty-mini-missions`), `OPENAI_REALTIME_MODEL` (default `gpt-realtime-2.1`), `DESIGN_VOICE` (default `ash`, a male voice).

The first time on the phone, a grown-up enters the code. After that Max can tap **Talk with Sid**.

## Today's cards and the mountain

- Picking Max, Gabi, Connor, or Ethan opens **today's cards** (`/classroom/?kid=`): Joyce's assigned work dealt as a hand. One big card is next, the rest fan out beside it, and the bonus is the child's pick. **All games** opens that child's game grid (`/?games=<kid>`).
- **My mountain** (`/map/?kid=`) is the Set Free Map: four trails (Reading, Writing, Math, On my own) climbing Pre-K to 5th grade, with flags at the grade 5 lines. Discoveries (science, places, art and music, home and life) sit beside it.
- **Grown-up marks:** `/map/grown-up/?kid=` (behind a grown-up math question). **Placement check:** `/map/placement/?kid=` (about 5 minutes each for reading and math).
- When a line lights up, the next visit to the cards shows a pop-up with that trail's climb.

## Run it

### Option A (recommended): run the local app server (also enables image generation)
This serves the app **and** (optionally) exposes `/api/image` for safe AI image generation (API key stays on the server).

From the `mighty-mini-missions/server/` folder:

```bash
npm install

# Create mighty-mini-missions/server/.env with your OpenAI key:
#   OPENAI_API_KEY=...
#   PORT=8787

npm run dev
```

Then open:
- `http://localhost:8787/`

### Option B: run a tiny static server (no image generation)
This makes sure `missions.json` loads correctly on all browsers.

From the `mighty-mini-missions/` folder:

```bash
python3 -m http.server 8787
```

Then open:
- `http://localhost:8787/`

### Option C: open `index.html` directly
You can double-click `index.html`. If your browser blocks loading `missions.json` under `file://`, the app will automatically fall back to the built-in `missions-data.js`.

## How to use

### Each child's home screen
- **Who's playing?** shows each child's avatar (`avatars/`). Tapping it opens that child's games.
- The home screen only shows games that practice something the child is working on and suit their level. Everything else is one tap away under **More games**.
- To change it, tap ⚙ → **Manage kids**: set the child's **Level** and check what they're **Practicing now**. The panel previews which games will be on the home screen. Game skills and levels live in `games.js`.

### Missions
- **Mission now**: picks one mission immediately.
- **Give me 2 choices**: shows two options so Max can choose (bounded choice).
- **Quick picks**: jump straight to a category.
- **Try #2 (easier)**: automatically offers an easier mission in the same category (or an “easier remix” if needed).
- **🔊**: reads the mission aloud (turn on in Settings).
- **☆ / ★**: favorites (stored locally on this device only).
- **Print**: printable “Mission Deck” (no-device backup).

## Edit / add missions
Edit `missions.json` (preferred). Refresh the page.

Each mission looks like:

```json
{
  "id": "unique-id-here",
  "category": "build",
  "difficulty": "easy",
  "minutes": "10–20",
  "title": "Mission title",
  "prompt": "What to do…",
  "materials": ["..."],
  "steps": ["..."],
  "siblingStation": "Optional parallel station for littles."
}
```

### Categories
Use one of:
- `build`
- `phonics`
- `math`
- `nature`
- `social`
- `responsibility`
- `writing` (big-to-small letter practice and writing for a real reason: signs for builds, a Pokémon team list, notes to family)

### Difficulty
Use one of:
- `easy`
- `medium`
- `hard`

### Optional templates (for variety)
You can use:
- `{{SOUND}}`, `{{LETTER}}`, `{{N1}}`, `{{N2}}`

These pull from `templateVariables` at the bottom of `missions.json`.

## Design constraints (on purpose)
- No streaks, no leaderboards, no “you missed a day” vibes.
- The goal metric is **time spent off-screen** and **willing re-tries**.
