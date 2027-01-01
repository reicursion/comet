<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg"><img src="docs/readme/banner-light.svg" width="860" alt="Comet: flashcards for every class"></picture></h1>

<p align="center">
<a href="#study-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-study-dark.svg"><img src="docs/readme/tab-study-light.svg" width="84" alt="Study"></picture></a>
<a href="#modes-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-modes-dark.svg"><img src="docs/readme/tab-modes-light.svg" width="84" alt="Modes"></picture></a>
<a href="#memory-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-memory-dark.svg"><img src="docs/readme/tab-memory-light.svg" width="84" alt="Memory"></picture></a>
<a href="#modules-quizzes-and-exams-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-exams-dark.svg"><img src="docs/readme/tab-exams-light.svg" width="84" alt="Exams"></picture></a>
<a href="#add-cards-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-make-dark.svg"><img src="docs/readme/tab-make-light.svg" width="84" alt="Add cards"></picture></a>
<a href="#sounds-and-exp-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-sounds-dark.svg"><img src="docs/readme/tab-sounds-light.svg" width="84" alt="Sounds"></picture></a>
<a href="#works-with-orbit-"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tab-orbit-dark.svg"><img src="docs/readme/tab-orbit-light.svg" width="84" alt="Orbit"></picture></a>
</p>

Comet is a flashcard app for daily studying. It turns your own class notes into cards, lets you study them in different ways, and brings each card back before you forget it. It's a separate app that works with [Orbit](https://hello-orbit.web.app)'s Study tab.

> [!IMPORTANT]
> **Comet is at [hello-comet.web.app](https://hello-comet.web.app).**

## Contents

<details open><summary><b>Using Comet</b></summary>

- [Study](#study-)
- [Modes](#modes-)
- [Memory](#memory-)
- [Modules, quizzes and exams](#modules-quizzes-and-exams-)
- [Add cards](#add-cards-)
- [Obsidian notes](#obsidian-notes-)
- [iPhone and iPad app](#iphone-and-ipad-app-)
- [Sounds and EXP](#sounds-and-exp-)

</details>
<details><summary><b>Extras</b></summary>

- [Works with Orbit](#works-with-orbit-)
- [Privacy](#privacy-)

</details>
<details><summary><b>For building the app</b></summary>

- [What comes next](#what-comes-next-)
- [How this repository is organized](#how-this-repository-is-organized-)
- [How updates go live](#how-updates-go-live-)
- [First setup](#first-setup-)

</details>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Study <img src="docs/readme/icon-study.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/study-dark.webp"><img src="docs/readme/study-light.webp" width="620" alt="The home screen and a flashcard, with sample cards"></picture></p>

1. Open Comet and press <kbd>Start studying</kbd>. A set is 10 cards. When starting is hard, press <kbd>Just 5 minutes</kbd> beside it: a small round, sized to how fast you answer, that ends by itself after about 5 minutes.
2. Try to answer before you look. The choices wait until you press <kbd>Show options</kbd>.
3. Press <kbd>Next 10 cards</kbd> to go on until everything ready is done, or <kbd>Stop here</kbd>.

- **Jump back in** on Home has the modules you studied last, with a due-today count when reviews are waiting. The ring shows how much of a module you've studied at least once, and a star means all of it. The three dots take one off the list, archive it or delete it.
- **Five tabs** take you around: <kbd>Home</kbd>, <kbd>Subjects</kbd>, <kbd>Exams</kbd>, <kbd>Stats</kbd> and <kbd>Notes</kbd>. On a laptop they sit in a collapsible icon rail on the left (collapsed by default, with a button at the bottom to expand labels). Your Level and a quick search bar (<kbd>/</kbd>) sit at the top of Home, along with a 14-day FSRS memory curve once you've studied some cards. Prefer the classic layout? Turn off <kbd>New layout (beta)</kbd> in <kbd>Settings</kbd>.
- **Want the whole deck?** On a module, subject or exam, choose <kbd>All</kbd> under **Modes** to go through every card. You can stop anytime. Next time, the cards you haven't done that day come first.
- **Order:** under **Modes**, choose <kbd>Shuffled</kbd> or <kbd>In order</kbd>, the order the cards have in your modules. Comet remembers your choice for every round.
- **Missed cards** come back a few cards later, until you get them right. Only your first answer counts for your memory.
- **After each set**, a line shows when those cards will come back, and how the gaps grow.
- **Got it wrong?** You see what the answer you picked really means, and a short why if the card has one.
- **Guessed it?** When you're right by luck, press <kbd>I guessed</kbd> under the answer. The card comes back in the same set and is scheduled sooner, like one you didn't know. In **Matching**, the button is <kbd>I guessed that one</kbd>.
- **Don't know it?** Press <kbd>I don't know</kbd> instead of guessing, in any mode. You see the answer right away. On flashcards, that's <kbd>Again</kbd>.
- **Why you missed it:** under a wrong answer, you can tap <kbd>Didn't know it</kbd>, <kbd>Mixed it up</kbd> or <kbd>Misread it</kbd>. See [Memory](#memory-) for what it adds up to.
- **Questions get harder as you learn.** A new card starts with choices to pick from. Once you know it, you type the answer.
- **Stars:** star a card anywhere, even in the middle of a round, and study only those later.
- **Keyboard:** <kbd>Space</kbd> flips, the numbers answer, <kbd>Enter</kbd> goes on, <kbd>S</kbd> stars, <kbd>G</kbd> marks a guess and <kbd>D</kbd> says you don't know.
- **No internet?** Comet still opens, and what you answer syncs later. Making cards needs internet.
- **Missed a few days?** Nothing piles up. The next set is still 10 cards, with the most useful ones first.

There are no hearts, streaks or leaderboards.

### On a laptop

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/laptop-dark.webp"><img src="docs/readme/laptop-light.webp" width="620" alt="A subject on a laptop, with its exams and modules beside the list of subjects, with sample cards"></picture></p>

On a laptop, or an iPad held sideways, every page of the new layout fits in one window, in two columns. The page itself doesn't scroll. When a column has more than fits, only that column does.

- **Home:** what to study, this week and your memory on the left. Exams, the modules you studied last and your subjects on the right.
- **Subjects:** your subjects on the left, and the one you press on the right, with its modules beside <kbd>Study what is ready</kbd>, its modes, exams and forgetting curve.
- **Exams:** your exams on the left, the day by day plan on the right. An open exam has its plan and modes beside your scores.
- **A module:** its modes and cards on the left, its path and memory on the right.
- **Notes:** your notes by subject on the left, the open note on the right.
- **Add cards:** your notes on the left, and the new cards on the right as they're made.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Modes <img src="docs/readme/icon-modes.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/modes-dark.webp"><img src="docs/readme/modes-light.webp" width="620" alt="A module with its modes and a multiple choice question, with sample cards"></picture></p>

Every subject, module and exam shows its modes right on the page. Press one to start. Choose sets of 10 or all the cards above them, and tick <kbd>Starred cards only</kbd> to leave out the rest. The big button is the **Mixed** one:

| Mode | What you do |
| --- | --- |
| **Mixed** | Get a bit of every mode in one round |
| **Flashcards** | Flip the card, then pick <kbd>Again</kbd>, <kbd>Almost</kbd> or <kbd>Got it</kbd> |
| **Multiple choice** | Pick from four answers |
| **Select all that apply** | Find everything that belongs on a list. Each tap says right away if it's one of them |
| **Fill in the blank** | Type the highlighted words, or the one missing from a sentence |
| **Identification** | Read the meaning and type the term |
| **True or false** | Decide if a term and its meaning belong together |
| **Matching** | Pair terms with their meanings |
| **Mix-ups** | See two terms you confused side by side, say how they differ, then tell them apart. It fills up as you pick wrong answers, and a pair leaves once you get it right often enough |
| **Listen** | Your device reads the question, waits while you think, then reads the answer. You set how long it waits and how fast it talks. It doesn't change when cards come back. Keep the screen on while it plays |
| **Situations** | Answer up to ten new short cases, written by Gemini from your cards. Press <kbd>Submit</kbd> to see your score, the right answers and a why for each |

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/type-dark.webp"><img src="docs/readme/type-light.webp" width="620" alt="Fill in the blank and matching, with sample cards"></picture></p>

**Cards that don't fit a mode** are left out of it. Fill in the blank, for example, needs a highlighted key term, and Select all needs a list. You can add both to a card yourself.

**Rather see the choices at once?** Turn off <kbd>Think of the answer first</kbd> in <kbd>Settings</kbd>.

**Typed answers** don't mind capital letters or small typos. If you were right but it says wrong, press <kbd>I was right</kbd>.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Memory <img src="docs/readme/icon-memory.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/memory-dark.webp"><img src="docs/readme/memory-light.webp" width="620" alt="The forgetting curve and the cards ahead, with sample numbers"></picture></p>

Comet estimates how well you remember each card and brings it back shortly before you'd forget it. A card you know well comes back after longer and longer gaps. One you miss comes back soon.

- **The curve** shows how much you'd likely remember today, and how that changes with and without reviews.
- **Why you miss things** counts your reasons and lucky guesses, from rounds and practice tests, and says what would help most. It's here and on each exam. The <kbd>Practice</kbd> button under it starts a round with the terms you confuse.
- **For one subject**, open it. Its forgetting curve for the next 14 days is on the page, with <kbd>Review fading</kbd> for what you're closest to forgetting.
- **For one module**, open it and press <kbd>Memory</kbd>. The line jumps back up at each review and then falls more slowly. The dashed line is how it would have gone without them.
- **Fading first:** the modules you're closest to forgetting are at the top, and <kbd>Review the fading ones</kbd> starts a round with them.

The numbers are estimates, and they get better the more you answer. They come from [FSRS](https://github.com/open-spaced-repetition), a free and open method for timing reviews.

### Cards ahead

In <kbd>Stats</kbd>, beside Memory.

A graph of about how many cards you'd do on each of the next 7 days, or in each of the next 4 weeks.

- **Tap a bar** to see that day's cards by subject.
- **Time** is estimated too, from how fast you usually answer.
- **New cards** count too, up to 10 a day.
- **Heavy days are evened out** a little, so reviews don't all land on the same day.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Modules, quizzes and exams <img src="docs/readme/icon-exams.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/exams-dark.webp"><img src="docs/readme/exams-light.webp" width="620" alt="The modules in a subject and the path in a module, with sample cards"></picture></p>

1. Open a subject and press <kbd>Add a module</kbd> to make a folder for each **module** or chapter, with its number and name.
2. Press <kbd>+</kbd> beside Quizzes and exams, or in the <kbd>Exams</kbd> tab. Type a name and day, or tap one from Orbit's Countdown.
3. Tick the modules it covers. Now you can study only those cards.

- Modules are in their subject's color, with how much of each you've studied.
- **Done with a module for now?** Tap the pencil on it, then <kbd>Archive module</kbd>. It keeps its cards but stays out of your rounds. Find it under Archived in its subject, and press <kbd>Bring back</kbd> anytime.
- **The path** splits a module into topics, one planet each, in an order that makes sense to learn. Press one to study it, or <kbd>Continue the path</kbd> for the next one. Nothing is locked, a finished topic keeps its check, and the review at the end mixes everything. New cards from Gemini join the path by themselves. For cards you already have, open <kbd>Path</kbd> and press <kbd>Make the path</kbd>.
- A module can be in more than one quiz or exam. Its cards are never copied.
- In the two weeks before it, its cards come up first in your rounds.
- After the date passes, the quiz or exam moves to Past ones. The modules and cards stay.

### Get ready for an exam

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/prepare-dark.webp"><img src="docs/readme/prepare-light.webp" width="620" alt="An exam with its plan, and the study plan day by day, with sample cards"></picture></p>

Open a quiz or exam. The top always has today's part, and one button to start it.

- **Study plan** goes through every new card first, module by module. The days after that are only review, with a predicted exam when there's time for one. The day before is free, with nothing to study. If you miss a day, the rest is spread out again.
- **Plan for all exams**, on top of <kbd>Exams</kbd> when you have two or more, puts every exam in one list. They share the days, so new cards don't pile up. The nearest exam comes first, and the day before any exam is free for all of them. 
- **This week** on Home has a small box for each of the next seven days, today first: *New* cards, a *Test* (predicted exam), *Review*, *Free* or *Exam*. On a phone the boxes show only the icons. Press a day to see what it holds. Today has a <kbd>Start</kbd> button for each part, and <kbd>All days</kbd> opens the whole plan. It shows when a quiz or exam has a plan, or is less than a week away.
- **Predicted exam** is a practice test of 20, 40 or 60 questions in the style of a board exam: mostly short situations, and some that check the idea behind them. You can add identification. Gemini writes it from the cards the exam covers. Add old quizzes, slides or notes, and it follows their style.
- **Quick drills** are 5 questions on your weakest topics.
- **Timed practice** has the time you set. It uses your cards and earlier predicted exams, so it works without Gemini. Pick a choice and it goes on to the next question by itself. Press <kbd>Back</kbd> to change one. When the time is up, you can still finish.
- **Likely topics** come with a reason, such as being in the old quiz. They're a guess, never certain.
- **Refresher sheet** has the ones you get wrong most often, from your rounds, practice tests and Situations, with the answer and why. Press <kbd>Print or save as PDF</kbd>, or <kbd>Save for Obsidian</kbd> for a note where each answer stays folded until you open it. To leave Situations out, turn off <kbd>Count Situations misses in the refresher sheet</kbd> in <kbd>Settings</kbd>.
- **Your real score:** from the day of the exam, type it under **How did it go?** You see how close Comet's estimate was, and estimates for that subject's other exams say how far off they usually are. Tick the topics that were hard, and they come first in your next <kbd>Quick drills</kbd>.
- **Your score** shows after your first practice test, as an estimate. You can change the goal, and see how you did by topic.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/sheet-dark.webp"><img src="docs/readme/sheet-light.webp" width="620" alt="A practice question beside an answer sheet with shaded circles, with sample questions"></picture></p>

**The answer sheet** is beside the question on a laptop or iPad. On a phone, press <kbd>Sheet</kbd>.

1. Shade a circle with a pen, a finger or a click. Tap a number to jump to that question.
2. Cross out wrong choices with the <kbd>×</kbd> button (or right-click), press <kbd>Flag</kbd> to mark a question to revisit, press <kbd>Guess</kbd> so even lucky right guesses show up in your Refresher sheet and Quick drills, or press <kbd>I don't know</kbd> to leave it without guessing. Your score then also shows how much you really knew.
3. On a laptop or iPad, write in the dotted space with your pen. Every question has its own notes.
4. Press <kbd>Submit</kbd>. You see your score, the right answers in green and a why for each.
5. <kbd>Make cards</kbd> turns the ones you missed into cards.

Your answers are saved as you go, so you can leave and come back.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Add cards <img src="docs/readme/icon-make.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/make-dark.webp"><img src="docs/readme/make-light.webp" width="620" alt="Making cards from notes, and a card with a picture, with sample cards"></picture></p>

Write your notes the way you already do. You don't need to mark or format anything. If you do, exam, important and question callouts, ★, bold text and !! tell Gemini what matters most.

1. Pick the subject and module. For a new module, type its name. It's made when you save.
2. Choose <kbd>Notes</kbd>, <kbd>File</kbd> or <kbd>Type</kbd>.
3. Press <kbd>Make cards</kbd>. Google's Gemini reads the notes and suggests cards, while a bar and a small live view show how far it is and each card it's making. You can use the rest of Comet meanwhile: a small pop-up shows the progress, and tells you when the cards are ready.
4. Untick or fix any, then save. Repeats are left out for you.

Facts that belong together stay on one card, and a list is one card with bullets. Many cards ask why, how, or how two things differ, so you learn to understand and not only memorize. Each comes with a short why and believable wrong choices.

| Your notes | How to add them |
| --- | --- |
| **Obsidian** | Press <kbd>File</kbd>, then <kbd>Choose from Obsidian</kbd>, and tick the notes. Or paste the text, or pick note files (.md) |
| **PDF** | Pick one or more files, up to 14 MB each |
| **PowerPoint** | Pick the file (.pptx). If the slides are mostly pictures, save them as a PDF first |
| **Word** | Pick the file (.docx) |
| **Anything else** | Type the card yourself |

**Choose from Obsidian** works on a computer, in Edge or Chrome, and in the [iPhone and iPad app](#iphone-and-ipad-app-). You pick your Obsidian folder once, though a browser may ask again now and then. To see all your notes, use the <kbd>Notes</kbd> tab below.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/cards-dark.webp"><img src="docs/readme/cards-light.webp" width="620" alt="Cards with highlights and bullets, and a select all question, with sample cards"></picture></p>

**Highlight key terms** by selecting words on an answer in a module, then <kbd>Highlight</kbd>. They're hidden when you study in Fill in the blank. Do the same to remove one.

**Bold, italic, bullets and steps** are buttons above the text when you add or change a card.

**Pictures** are optional, with the question or with the answer. Take a photo, choose a file or paste a screenshot. Press <kbd>Hide parts of image</kbd> to draw up to five tap-to-reveal boxes over labels on a diagram.

**To find a card**, search across all modules from <kbd>Subjects</kbd>, or open a module and search inside it. The oldest cards come first. Press <kbd>Oldest</kbd> to switch to the newest.

**Hard to remember & mixed-up cards:** cards you miss 4 or more times get a **Hard to remember** badge (and a <kbd>Hard</kbd> filter in the module) so you can simplify them or split them. Multiple-choice misses also remember which term you mixed a card up with and show it when you edit the card. You can also turn on <kbd>Tighter review gaps for upcoming exams</kbd> in <kbd>Settings</kbd>.

**To change a card**, open its module and tap it. There you also see how well you remember that one. You can also move it to another module or delete it. If it's too long, <kbd>Break into smaller cards</kbd> asks Gemini to split it, and you check the new ones before they replace it. A module holds up to 500 cards.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Obsidian notes <img src="docs/readme/icon-notes.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/notes-dark.webp"><img src="docs/readme/notes-light.webp" width="620" alt="The Notes tab and an opened note, with sample notes"></picture></p>

1. On a computer with Edge or Chrome, or in the [iPhone and iPad app](#iphone-and-ipad-app-), open <kbd>Notes</kbd> and press <kbd>Choose the folder</kbd>. Pick the main folder of your vault.
2. Your notes are grouped by subject. Press a subject to see its notes from A to Z (Ch2 before Ch10), then press a note to read it.
3. Press <kbd>Make cards</kbd>. The note is already chosen, with a new module named after it. Or press <kbd>Use a module I have</kbd>.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/lapnote-dark.webp"><img src="docs/readme/lapnote-light.webp" width="620" alt="A sample note on a laptop, drawn with the Aster theme and the Astrolabe plugin"></picture></p>

**Notes look like they do in your Obsidian.** Comet reads the look from your own vault each time:

- Your **theme**, its colors and fonts, your **CSS snippets**, and what you picked in the **Style Settings** plugin. It's light or dark with Comet.
- **Plugins that draw blocks in a note**, such as Astrolabe, run here too, with their styles. Plugins that only add menus, panels or editing tools have nothing to draw. If one can't start here, a line under the note names it, and its blocks show as text.
- Callouts, folded callouts, properties, check boxes, tags, pictures, formulas, footnotes, and notes shown inside a note. Press a link to open that note in Comet.
- It's for reading. To edit, press <kbd>Open in Obsidian</kbd>. Mermaid diagrams show as text, and pictures from the web show as a link.
- Without internet, in the iPhone and iPad app, or when you picked a folder inside your vault, you get Comet's own simpler look.

**Finding a note:** if your folders say the semester, such as *3rd Year / 1st Semester*, a list on top shows one semester at a time. If they don't, it follows the same terms as <kbd>Subjects</kbd>. Folders that aren't a subject in Orbit keep their own name. Search looks through every semester.

Each note shows where it stands:

| Label | What it means |
| --- | --- |
| **No deck** | No cards were made from it yet |
| **Linked** | A module has cards from it. Press <kbd>Open module</kbd> or <kbd>Study module</kbd> |
| **Updated** | You changed the note after its cards were made. <kbd>Update cards</kbd> adds what is new and leaves out repeats |

- **Ultra summarize** asks Gemini for a short review sheet of the note. It's saved in a **Summary** folder beside the note, so it also shows up in Obsidian. If there is one already, Comet asks before replacing it.
- **Open in Obsidian** opens the same note there, to edit it. Comet never changes your own notes.
- **A module remembers its notes.** Press the name after <kbd>From Obsidian</kbd> on top of the module to read it.
- **Astrolabe:** Comet understands its DSM cards, cases, tables, flowcharts and the text on boards, and Gemini gets their words without the layout settings. Before you make cards, a line says what was found.
- **In a browser on an iPhone or iPad,** the folder can't be opened. The tab shows the notes your modules came from, with <kbd>Open module</kbd> and <kbd>Open in Obsidian</kbd>.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## iPhone and iPad app <img src="docs/readme/icon-phone.svg" width="26" alt="">

A small app that shows the same Comet, so updates arrive in it by themselves. It adds what a browser on these devices can't do:

- **Your Obsidian folder:** the <kbd>Notes</kbd> tab, <kbd>Choose from Obsidian</kbd> and <kbd>Ultra summarize</kbd> work like on a computer. Press <kbd>Choose the folder</kbd> once and pick your vault, in **On My iPhone**, **On My iPad** or **iCloud Drive**.
- **Listen:** the screen stays on while cards are read, and you hear them with the phone on silent.
- **Printing:** <kbd>Print or save as PDF</kbd> opens the iOS print screen.
- **Links:** `hello-comet://m/` and `hello-comet://go/`, with a module's id behind them, open that module or start a round.

**Which iPhones and iPads:** iOS 15.4 or later. On a small iPhone, like the 2016 iPhone SE, Comet uses tighter spacing so more fits. Other devices don't change.

The app can read only the folder you choose, and can save only the summaries you ask for.

**To put it on a device,** you need a Mac with Xcode, signed in with an Apple Account. A free one is enough. Plug in the iPhone or iPad, unlock it, and run `ios/install.sh`. With a free account the app opens for 7 days, and running the same file again renews it. Your cards stay in your account.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Sounds and EXP <img src="docs/readme/icon-sounds.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/done-dark.webp"><img src="docs/readme/done-light.webp" width="310" alt="The end of a round, with sample numbers"></picture></p>

- **EXP:** 10 for a right answer and 5 for trying, in every mode.
- **Levels** never go down, even after days away.
- **Sounds:** every part of the app has its own, and everyday taps are quieter than answers.
- **Want it quiet?** In <kbd>Settings</kbd>, choose <kbd>All</kbd>, <kbd>Only rounds</kbd> or <kbd>None</kbd> for each device.
- **Don't want EXP?** You can hide it in <kbd>Settings</kbd>.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Works with Orbit <img src="docs/readme/icon-orbit.svg" width="26" alt="">

- **One account:** you sign in with your Orbit email and password.
- **Subjects** are the ones in Orbit's Study, with the same short names and colors. Home and <kbd>Subjects</kbd> show this term's. Choose another term in the box above them, or <kbd>All terms</kbd>.
- **Decks in Study:** Orbit lists your modules in its Study tab and opens them here.
- **Study time:** each round is added to Study's Stats under its subject. If Orbit's study timer is running, that already counts it, so it isn't added twice.
- **Exam dates** can follow Orbit's Countdown. Change the date there and Comet follows.

## Privacy <img src="docs/readme/icon-lock.svg" width="26" alt="">

- Your cards are saved in your own account, not in this repository.
- Only you can open them. **Save a copy** in <kbd>Settings</kbd> keeps your own backup, and you can bring it back there.
- Notes go to Gemini only when you press <kbd>Make cards</kbd> or <kbd>Ultra summarize</kbd>, and cards only when you press <kbd>Make the path</kbd>, <kbd>Make my predicted exam</kbd> or <kbd>Situations</kbd>.
- From your Obsidian folder, Comet reads the names and dates of your notes. It opens only the ones you press or tick, and a picture or note that one of them shows. It also reads your theme, snippets and plugins, to draw a note in a closed-off page that has no internet and can't reach your login, cards or files. Nothing of it is uploaded, and keys in a plugin's settings are left out. The one thing it saves there is a summary, when you ask for it.
- A module keeps the names of the notes its cards came from, in your account. The notes themselves stay in your folder.
- Comet has no secret key. It reaches Gemini through Firebase, and a check stops an update when a key is found in the code.
- Never put notes, class files, keys or personal entries in this repository.

> [!WARNING]
> On Gemini's free tier, [Google can use what you send, and people may review it](https://ai.google.dev/gemini-api/terms). Use it for class notes, **not private ones**.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## What comes next <img src="docs/readme/icon-build.svg" width="26" alt="">

Nothing is planned right now. New ideas are collected first, then built together.

## How this repository is organized <img src="docs/readme/icon-code.svg" width="26" alt="">

| Folder | What's in it |
| --- | --- |
| `web/public/` | The app itself |
| `web/` | The setup and update scripts |
| `ios/` | The iPhone and iPad app, and the script that installs it |
| `tests/` | The checks. `tests/run.sh` runs all of them on a practice database |
| `docs/readme/` | The pictures on this page. `tests/run.sh pictures` retakes the screens |
| `docs/screens/` | The source of the first sample screens |

## How updates go live <img src="docs/readme/icon-update.svg" width="26" alt="">

1. A change to `web/` is merged into `main`.
2. GitHub runs the quick checks and puts the new version online.
3. Comet switches to it by itself at a quiet moment, never during a round or a practice test. If you're in the middle of something, press <kbd>Update</kbd> when it says a newer Comet is ready.

No key is saved anywhere. GitHub can update websites in the Firebase project, and the update names only Comet's address. It can't reach your saved cards or anything in Orbit's database.

## First setup <img src="docs/readme/icon-build.svg" width="26" alt="">

Only once, in [Google Cloud Shell](https://shell.cloud.google.com/?project=orbit-94510):

1. Upload [`web/setup-comet.sh`](web/setup-comet.sh).
2. Run `bash setup-comet.sh`. It makes the web address, connects this repository and turns on Gemini's free tier.
3. Send Claude the last line it prints.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

<p align="center"><sub>The pictures show sample cards and numbers.</sub></p>
