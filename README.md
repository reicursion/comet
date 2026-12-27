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
> **Comet isn't built yet.** This page describes the plan, and the pictures are sample screens. See [the full plan](https://claude.ai/artifact/1RWtAPcjTBJ1EADqKsjc6F) and [the screens you can tap through](https://claude.ai/artifact/MvK58KneT5GPQDJ6S2Pv6N).

## Contents

<details open><summary><b>Using Comet</b></summary>

- [Study](#study-)
- [Modes](#modes-)
- [Memory](#memory-)
- [Modules, quizzes and exams](#modules-quizzes-and-exams-)
- [Add cards](#add-cards-)
- [Sounds and EXP](#sounds-and-exp-)

</details>
<details><summary><b>Extras</b></summary>

- [Works with Orbit](#works-with-orbit-)
- [Privacy](#privacy-)

</details>
<details><summary><b>For building the app</b></summary>

- [What gets built first](#what-gets-built-first-)
- [How this repository is organized](#how-this-repository-is-organized-)
- [How updates will go live](#how-updates-will-go-live-)

</details>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Study <img src="docs/readme/icon-study.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/study-dark.webp"><img src="docs/readme/study-light.webp" width="620" alt="The home screen and a flashcard, with sample cards"></picture></p>

1. Open Comet and press <kbd>Start a round</kbd>. A round is 10 cards.
2. Try to answer before you look.
3. Do another round, or stop there.

- **Missed cards** come back in the same round, so you get another try.
- **Questions get harder as you learn.** A new card starts with choices to pick from. Once you know it, you type the answer.
- **Stars:** star a card anywhere, even in the middle of a round, and study only those later.
- **Missed a few days?** Nothing piles up. The next round is still 10 cards, with the most useful ones first.

There are no hearts, streaks or leaderboards.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Modes <img src="docs/readme/icon-modes.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/modes-dark.webp"><img src="docs/readme/modes-light.webp" width="620" alt="The list of modes and a multiple choice question, with sample cards"></picture></p>

Study a subject, a module, an exam or your starred cards in any of these:

| Mode | What you do |
| --- | --- |
| **Mixed** | Get a bit of every mode in one round |
| **Flashcards** | Flip the card, then pick <kbd>Again</kbd>, <kbd>Almost</kbd> or <kbd>Got it</kbd> |
| **Multiple choice** | Pick from four answers |
| **Fill in the blank** | Type the word missing from a sentence |
| **Identification** | Read the meaning and type the term |
| **True or false** | Decide if a term and its meaning belong together |
| **Matching** | Pair terms with their meanings |

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/type-dark.webp"><img src="docs/readme/type-light.webp" width="620" alt="Fill in the blank and matching, with sample cards"></picture></p>

**Typed answers** don't mind capital letters or small typos. If you were right but it says wrong, press <kbd>I was right</kbd>.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Memory <img src="docs/readme/icon-memory.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/memory-dark.webp"><img src="docs/readme/memory-light.webp" width="620" alt="The forgetting curve and the cards ahead, with sample numbers"></picture></p>

Comet estimates how well you remember each card and brings it back shortly before you'd forget it. A card you know well comes back after longer and longer gaps. One you miss comes back soon.

- **The curve** shows how much you'd likely remember today, and how that changes with and without reviews.
- **Fading first:** the modules you're closest to forgetting are at the top, with one button to review them.

The numbers are estimates, and they get better the more you answer. They come from [FSRS](https://github.com/open-spaced-repetition), a free and open method for timing reviews.

### Cards ahead

A graph of about how many cards you'd do on each of the next 7 days, or in each of the next 4 weeks.

- **Tap a bar** to see that day's cards by subject.
- **Time** is estimated too, from how fast you usually answer.
- **Heavy days are evened out.** Cards from a day you skipped are spread over the days ahead.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Modules, quizzes and exams <img src="docs/readme/icon-exams.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/exams-dark.webp"><img src="docs/readme/exams-light.webp" width="620" alt="The modules in a subject and an exam, with sample cards"></picture></p>

1. Open a subject and add a folder for each **module** or chapter.
2. Add a **quiz or exam** with its name and date.
3. Tick the modules it covers. Now you can study only those cards.

- A module can be in more than one quiz or exam. Its cards are never copied.
- After the date passes, the quiz or exam moves out of the way. The modules and cards stay.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Add cards <img src="docs/readme/icon-make.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/make-dark.webp"><img src="docs/readme/make-light.webp" width="620" alt="Making cards from notes, and a card with a picture, with sample cards"></picture></p>

Write your notes the way you already do. You don't need to mark or format anything.

1. Pick the subject and module.
2. Choose where the cards come from.
3. Press <kbd>Make cards</kbd>. Google's Gemini reads the notes and suggests cards.
4. Check them, fix or remove any, and save.

| Your notes | How to add them |
| --- | --- |
| **Obsidian** | Pick one or more note files, or paste the text |
| **PDF** | Pick the file |
| **PowerPoint** | Pick the file. If the slides are mostly pictures, save them as a PDF first |
| **Anything else** | Type the card yourself |

**Pictures** are optional, on either side of a card. Take a photo, choose a file or paste a screenshot.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Sounds and EXP <img src="docs/readme/icon-sounds.svg" width="26" alt="">

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/done-dark.webp"><img src="docs/readme/done-light.webp" width="310" alt="The end of a round, with sample numbers"></picture></p>

- **EXP:** 10 for a right answer and 5 for trying, in every mode.
- **Levels** never go down, even after days away.
- **Sounds:** every part of the app has its own, and everyday taps are quieter than answers.
- **Want it quiet?** On each device, choose all sounds, only answers and rounds, or none.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## Works with Orbit <img src="docs/readme/icon-orbit.svg" width="26" alt="">

- **One account:** you sign in with your Orbit email and password.
- **Subjects** are the ones in Orbit's Study, with the same short names and colors.
- **Study time:** each round is added to Study's Stats under its subject.
- **Exam dates** come from Orbit's Countdown.
- **A button in Study** opens that subject's cards. This part needs a small Orbit update.

## Privacy <img src="docs/readme/icon-lock.svg" width="26" alt="">

- Your cards are saved in your own account, not in this repository.
- Notes go to Gemini only when you press <kbd>Make cards</kbd>.
- Never put notes, class files, keys or personal entries in this repository.

> [!WARNING]
> On Gemini's free tier, [Google can use what you send, and people may review it](https://ai.google.dev/gemini-api/terms). Use it for class notes, **not private ones**.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

## What gets built first <img src="docs/readme/icon-build.svg" width="26" alt="">

1. **First version:** subjects from Orbit, modules, quizzes and exams, cards from your notes and files, every mode, pictures, stars, the forgetting curve, cards ahead, sounds and EXP, and time in Orbit's Stats.
2. **More from Orbit:** the button in Study, exam dates filled in from the Countdown, and more of an exam's cards as it gets closer.

## How this repository is organized <img src="docs/readme/icon-code.svg" width="26" alt="">

| Folder | What's in it |
| --- | --- |
| `docs/screens/` | The source of the sample screens |
| `docs/readme/` | The pictures on this page |
| `web/` | The app itself, once it's built |

## How updates will go live <img src="docs/readme/icon-update.svg" width="26" alt="">

1. A change to `web/` is merged into `main`.
2. GitHub runs the checks and puts the new version online, the same way as Orbit.

This gets set up when the first version is ready. GitHub will only be able to update Comet's website, not your saved cards or Orbit.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/line-dark.svg"><img src="docs/readme/line-light.svg" width="560" alt=""></picture></p>

<p align="center"><sub>The pictures show sample cards and numbers.</sub></p>
