# Lab App — Shared Product, Design & Engineering Specification

> **Reusable reference for building a family of learning Labs**  
> Version: **1.3** · Reference application: **Tense Lab** (December 2026)
> Status: **Implementation contract and one-prompt repository-generation blueprint** (not an already-built starter repository)
> Primary audience: developers, designers and AI coding assistants building the next Lab

## 0. How to use this document

Put this file in the root of each new Lab repository as `LAB_APP_SPEC.md`. For a **new project**, attach only this spec to a build prompt such as **“Create a Biology Lab for grade 7 students in Germany”**. The builder MUST derive a New Lab Brief (§15), choose transparent subject-specific defaults where information is missing, and **generate the actual working repository**—not only a plan, sample UI, or folder list. If the user has supplied a New Lab Brief, it takes precedence for subject-specific details. Family-wide requirements marked **MUST** remain in force unless the brief explicitly documents an approved deviation.

**Deliverable contract:** A new Lab request using this spec means: create the folders, working HTML/CSS/JavaScript, original/editable JSON learning content, content validator, static-build and cache-versioning scripts, GitHub Pages Actions workflow, complete license files, a concise README, and local smoke tests **in the same response/work session**. Bundle the generated project as a downloadable ZIP and, where useful, offer individual core files. Do not stop at proposing how to build it. Do not imply that GitHub has been configured or deployment has run unless those actions actually occurred. See **§17 — One-prompt bootstrap contract**.

This specification is based on the **latest Tense Lab project package inspected for this document**, which has four tabs (Überblick, Test me, Lernstand, Satzlabor), the updated three-button selection presets, mobile two-row navigation and GitHub Pages asset versioning. It captures the **shared intended standard**, not a promise that every current Tense Lab detail has already been extracted into reusable components.

Terminology:

- **MUST / MUST NOT:** product-family invariant.
- **SHOULD:** strong recommendation; deviations need a reason.
- **MAY:** topic-specific choice.
- **Reference implementation:** behavior currently used by Tense Lab.
- **Target standard:** an improvement new Labs should implement even when Tense Lab is not yet fully refactored to it.

The **subject matter, sample questions, correct answers, skills, scoring rules and challenge mechanics** are specific to each Lab; the **design language, navigation system, feedback patterns, accessibility, content-driven architecture, privacy and deployment pipeline** are shared.

---

## 1. Product vision and guardrails

**Mission:** Make difficult school topics approachable for German-speaking students through clear explanations, short interactive activities, and useful feedback. A Lab should feel like a modern learning tool, **not** a toddler game or a traditional worksheet copied to a screen.

**Primary users:** approximately 12–13-year-old students in German schools (beginning with grade 7), who need school topics explained in **accessible German**. In the reference product, Tense Lab, learners are studying **English as a foreign language**, not reading an app intended for native English speakers. German is the language of instruction and support; English is the language being learned and practised. Students in Germany may have different home languages, so do not equate “German-speaking” with a required German mother tongue. Other subjects, languages and ages MAY be supported by changing learning content and language level without changing the product-family shell.

**Experience principles:**

1. **Understand → practise → assess → apply.** Each Lab helps students learn concepts, test recognition, calibrate confidence and apply knowledge in context.
2. **German explains; learners practise the target subject.** UI instructions, conceptual explanations, hints, error feedback and learning strategies MUST use clear, age-appropriate German by default. In Tense Lab, example and exercise sentences MUST use authentic English, with German scaffolding around them. This is a pedagogical requirement, not merely a localization choice; see §7.
3. **Cool, not cringe.** Editorial typography, restrained color, purposeful motion; avoid cartoon mascots, childish badges, confetti explosions, forced slang and nagging gamification.
4. **No punishment for mistakes.** Allow retries, reveal *why* something was wrong, and offer targeted practice.
5. **Works on phones first.** Tap interaction MUST be sufficient; drag-and-drop, hover or precise selection MUST NOT be the only way to play.
6. **Strictly ephemeral in-page session.** All scores, answers, selections, difficulty choices and self-assessment ratings MUST live only in JavaScript memory of the currently loaded page. Reloading, leaving the page or closing its tab starts a completely fresh session. **No** `localStorage`, `sessionStorage`, IndexedDB, cookies, service worker caches, URL/query-encoded progress, remote state or analytics. This is a deliberate user-facing feature, not an implementation accident.
7. **All teaching content is delivered by JSON at page load.** The app MUST fetch version-controlled, UTF-8 JSON files from `./data/` during initialization (not import content as hard-coded JavaScript objects or inline HTML). Adding an exercise of an existing type MUST require editing JSON only. Missing/malformed data must produce a recoverable error, never a broken navigation shell.
8. **Four selectable difficulties.** All graded/practice modules MUST expose **Easy · Medium · Hard · Difficult** (same labels and interaction styling). Difficulty is a real exercise-bank filter and changes cognitive demand, not merely a decorative badge. See §6.7 and §7.6.
9. **Two distinct licensing scopes.** Original educational JSON under `data/` is CC BY-SA 4.0; original application code, CSS, HTML, and first-party assets are **All Rights Reserved**, unless a future explicit license change is approved. Every new repository MUST generate the proper notices and full official CC legal text. See §11.
10. **Static-first, dependable and inexpensive.** Vanilla HTML/CSS/JS and static JSON served by GitHub Pages; no backend needed for the community edition.

**Non-goals for the shared baseline:** authentication, leaderboards across people, cloud profiles, persistent progress, analytics/tracking, paid subscriptions, native apps, heavy frontend frameworks, and dependency-heavy builds. These require explicit product decisions and potentially different hosting.

**Implementation rule for AI builders:** Do not invent optional accounts, saved-progress features, cloud dependencies or extra monetization infrastructure to make a demonstration feel complete. A **fully working static app with original seed content** is the expected output.

---

## 2. Family identity and what changes between Labs

| Element | Same for all Labs | Per-Lab configuration |
| --- | --- | --- |
| Name and wordmark | Editorial Lab geometric/typographic mark, dark + blue `LAB` structure, small warm accent | `Tense Lab`, `Geo Lab`, `Math Lab`, etc.; subject initial/letterform |
| Layout and visual system | **Editorial Lab** positioning, shell, whitespace, tokens, geometric illustration style, components and navigation behavior | Subject-specific abstract hero symbol and restrained accent use |
| Main navigation | Four **conceptual roles**, button/tabs, mobile behavior, selected state | Fourth tab label and optionally explanatory page headings |
| Learning flow | Overview → recognition practice → self-check → contextual Lab | The subject's teaching rules and exercise mechanics |
| Topic selector | Same preset/button styling and active-state behavior | `Basis (N)`/`Schulstoff (N)`, `Alle (M)`, `Reset`; actual counts/topics |
| Difficulty | Four functioning choices: Easy, Medium, Hard, Difficult, persisted only while page is loaded | Subject-specific cognitive demands, bank filtering, initial choice |
| Feedback | Immediate, specific, non-shaming, retryable | Correctness rules and explanations |
| Learner/content language | German as the default instructional/scaffolding language for students in Germany; subject content is taught step by step | Target language/notation for authentic examples (e.g. English in Tense Lab); configurable for future Labs |
| Content | JSON fetched on startup, validated IDs/references, subject content never embedded in app logic | Data schemas, concepts, exercises, German explanations and authentic examples |
| Hosting | GitHub Pages via Actions, static `dist/` | Repository name, page metadata, workflow display name |
| Legal/privacy | `data/LICENSE`: CC BY-SA 4.0; root `LICENSE`: All Rights Reserved notice; no persisted learner state | Rights holder identity, attribution to approved third-party sources |

**Do not hard-code “7” or “13” in a shared component.** Those values describe Tense Lab's current content, not the Lab platform. Derive counts from the topic data. Conversely, **do not introduce `01 02 03 04` prefixes in navigation labels**—these were intentionally removed from Tense Lab. Small editorial section indexes *inside* pages are acceptable.

---

## 3. Shared information architecture and navigation

### 3.1 Four primary navigation roles

Keep these roles and their order. The fourth tab represents domain-specific application and may be renamed.

| Role / stable ID | Tense Lab label | Purpose | Typical content |
| --- | --- | --- | --- |
| `overview` | **Überblick** | Learn and explore | Concept map, quick rules, expandable detail overlays |
| `practice` | **Test me** | Recognition/drill | User-selected topics, difficulty, card/answer game, report |
| `checkin` | **Lernstand** | Self-assessed understanding | Skill × topic matrix, known/practise/open, reveal-answer mini-check |
| `lab` | **Satzlabor** | Applied/problem-solving activity | Cases, clues, contextual tasks, points, feedback, retry |

Other Labs may call the fourth tab **Kartenlabor**, **Formellabor**, **Quellenlabor** or another short meaningful name. Preserve the role, not the English-grammar-specific game. The **first three labels SHOULD remain stable**, unless language testing demonstrates a better name for the entire product family.

### 3.2 Navigation behavior

- Desktop: horizontal top navigation next to the wordmark; active tab has a distinct dark label and blue underline.
- Mobile (up to ~600 px): show **all four** tabs in an accessible **2 × 2 grid** of large button surfaces; never hide the fourth tab off-screen or require horizontal swiping to discover it.
- Tab names appear **without numeric prefixes**. Target labels should fit on a 320 px viewport; allow thoughtful wrapping rather than text clipping if a Lab title is long.
- Only one primary section is visible at a time; visually and programmatically mark the active tab (`aria-current="page"` or an appropriate tab pattern).
- Navigating between tabs MUST preserve the current session's selections and work. A reload MUST clear them.
- Primary navigation MUST be bound independently of asynchronous JSON loading. If a data file fails, the user must still be able to switch tabs and see a helpful error.
- On opening another tab, reset scroll position to its top; keep focus behavior accessible.

### 3.3 Default views

- The first visit lands on **Überblick**.
- A school-focused preset SHOULD be selected for practice when applicable; overview may initially hide advanced items.
- **Lernstand** MAY initially show all topics to communicate scope, as Tense Lab does; document this explicitly per Lab.
- Never force a student to create an account or complete onboarding to begin.

---

## 4. Visual design system

**Design direction:** **Editorial Lab** — a modern learning workbench: an editorial study journal × contemporary web app, with subtle scientific/field-note cues and interactive game mechanics. A Lab looks **structured and intelligent**, feels **energetic when used**, and teaches **clearly**. Subtle paper/off-white background, bold display typography, tidy bordered panels, purposeful subject colors and restrained highlights. Do not copy the subject-specific teacher handout literally; adapt its *information clarity*.

### 4.0 Brand identity contract — Editorial Lab (MUST)

**One-sentence positioning:** *A modern learning laboratory with the visual confidence of a design studio and the engaging interactions of a game.*

**Three-layer rule:** **The interface looks like a lab. The activities feel like a game. The content teaches like a good tutor.** This is the defining cross-Lab identity. The word “lab” means exploring, testing ideas and discovering patterns — **not** literal beakers, microscopes or cartoon scientists on every screen.

**Reference evidence from Tense Lab:** The current identity is a compact typographic wordmark with a slightly tilted, near-black square initial mark; a blue `LAB` accent and small warm punctuation; very large black-and-blue editorial headings; an off-white canvas with fine gray dividers; restrained pastel content tiles; and one geometric hero composition (grid paper, dashed circle, oversized verb letterform and time labels). The games use cards, case files, progress and active selections. This is intentionally not an illustrated-character game. **Treat these as intentional reference traits**, not as subject matter to copy into every Lab.

| Brand dimension | Family-wide visual rule | Do **not** do |
| --- | --- | --- |
| Personality | Curious, confident, smart, approachable, independent; suitable for 12–13-year-olds | Babyish, excessively goofy, corporate/sterile or intimidating |
| Logo | **Typographic/geometric mark**, compact initial or letterform within a simple shape; consistent wordmark proportions and accent placement | Animal/character mascot logo, unrelated per-Lab brand systems, stock education icons |
| Wordmark | Strong dark subject name + recognizable blue `LAB` treatment and small warm-color punctuation; scale responsively | Different font systems, decorative script, playful bubble lettering |
| Canvas | Warm off-white, white panels, thin neutral borders, room to breathe | Full-screen saturated gradients, dark gaming UI as the default, loud decorative backgrounds |
| Color | Shared action blue and semantic tokens; restrained pastel accents for topics and learning states | Every module using unrelated random colors; color without meaning |
| Typography | Bold editorial headings, small tracked uppercase labels, readable German explanations | Comic fonts, excessive all-caps body text, visual noise that competes with reading |
| Graphics | **Abstract, subject-relevant geometric/schematic illustration**: grids, lines, circles, arrows, type, coordinates or shapes | Stock photos, cartoons, emoji-led interface, illustrated avatars or literal lab equipment by default |
| Components | Crisp rectangular cards and panels, purposeful hierarchy, consistent buttons and active states | Inflated pill UI everywhere, heavy skeuomorphism, noisy shadows |
| Gamification | Challenges, selection, progress, evidence, discovery, retry, meaningful feedback | Confetti, coins, treasure chests, forced streaks, childish trophies and pressure tactics |
| Tone | Brief, capable and encouraging, with German learning support | Forced youth slang, infantilizing praise, long English instructions before the student understands them |

**Subject-specific hero artwork:** Each Lab SHOULD have **one** coherent graphic motif built primarily from CSS/SVG and typography, using the same spatial grammar: an ordered grid or geometric field, one oversized topic symbol, and 1–3 small labels/callouts. For example:

- **Tense Lab:** large letterform / verb suffix, time axis, graph-paper background.
- **Math Lab:** fraction blocks, equation fragments, coordinate grid or geometric construction.
- **Geo Lab:** simplified contour lines, compass bearings, coordinates or a schematic map grid.
- **Physics Lab:** force arrows, motion path, vectors or measurement ticks.

These are **motif suggestions**, not required feature or curriculum content. New graphics MAY be simpler on mobile. Do not depend on remotely hosted imagery, and provide appropriate accessible text or mark decorative art as hidden from assistive technology.

**Rules for expressive details:** A slight tilt on a geometric mark, a thin accent underline, small corner labels, gentle card-lift on hover and a restrained highlight can make the interface feel alive. They must not reduce readability or become mandatory for understanding. Prefer purposeful color and subtle motion to whimsical illustration.

**Cross-Lab invariants:** The global wordmark construction, heading typographic scale, semantic color tokens, background/surface style, card geometry, navigation placement, mobile 2×2 tabs, preset and difficulty controls, focus styling, feedback conventions and motion language MUST remain recognizable. **Only** the Lab name, subject motif, conceptual data map, card content, applied-game mechanics and restrained subject accent emphasis vary.

**Acceptance check (MUST):** Put screenshots of two different Labs side by side, with the names temporarily obscured. They should still look like siblings. A learner moving between them should recognize the header, visual hierarchy, buttons, settings and feedback immediately. Equally, a new Lab must not look like a literal clone of the Tense Lab grammar matrix or its verb graphic: the *design grammar* is reused, not the teaching content.

**Do not solve visual identity by adding characters.** If the interface seems dull, improve the quality of the challenge, the clarity of the content, the typographic hierarchy or the subtle interaction feedback before adding decoration.

### 4.1 Canonical tokens (from the current Tense Lab stylesheet)

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#f5f4f0` | App canvas / warm off-white |
| `--panel` | `#ffffff` | Cards, modals, controls |
| `--ink` | `#202526` | Main copy, strong controls |
| `--muted` | `#697071` | Supporting copy |
| `--line` | `#d8dcda` | Quiet dividers and borders |
| `--blue` | `#4569e5` | Brand/action accent, selected state |
| `--blue-weak` | `#e9edff` | Subtle blue backgrounds |
| `--teal` | `#1a967e` | Topic grouping / positive accent |
| `--orange` | `#e58b4d` | Topic grouping / emphasis |
| `--purple` | `#8f72c9` | Topic grouping |
| `--red` | `#cf626c` | Topic grouping / needs attention |
| `--yellow` | `#f8d36b` | Clue highlighting / restrained emphasis |
| `--shadow` | `0 18px 55px rgba(28,34,38,.07)` | Low-contrast panel depth |

Start a new Lab with these token names and values. Add **topic-specific semantic accents** via data/CSS custom properties; keep primary action blue and semantic correctness/error indicators consistent. Meaning must never depend on color alone.

### 4.2 Typography

- Body: `system-ui, -apple-system, 'Segoe UI', sans-serif`, approximately **15 px / 1.55** in the reference implementation.
- Headings / wordmark: `'Trebuchet MS', system-ui, sans-serif`, tight letter spacing (reference approximately `-0.055em`).
- Big editorial hero headings: fluid **~48–90 px** on desktop, scaled down for mobile.
- Eyebrows and section labels: compact uppercase, bold, widely tracked, around 10–12 px.
- Body copy: short paragraphs, line height around **1.55–1.75**; do not make explanatory text tiny just to fit.
- Use **system fonts only** in the baseline: no external font CDN or tracking requests.

### 4.3 Layout, surfaces and buttons

- Centered site shell with a maximum width around **1460 px**.
- Desktop content has generous gutters (reference: **45 px**); mobile reduces gutters to preserve usable reading width.
- Use a consistent hierarchy: eyebrow → hero heading → short introductory line → activity panel → feedback or related content.
- Panels: white surfaces, fine neutral borders, mostly 4–8 px corner radii, subtle or no shadow. Avoid large pill shapes everywhere.
- Buttons: dark or blue for primary actions; outlined/neutral for secondary actions. Reference primary buttons are at least **48 px** tall.
- **Target standard:** touch actions SHOULD have at least **44 × 44 CSS px** of effective hit area; provide generous spacing and visible focus indicators. Existing compact preset controls may need adjustments during future refactoring.
- Modals/dialogs: reusable visual treatment; clear title, obvious close button, Escape support and focus management. On mobile, allow internal scrolling without losing close access.
- Dividers, progress indicators, and micro-labels use the same token palette and spacing rhythm throughout the Lab family.

### 4.4 Motion and tone

- Subtle hover lift, fades and progress changes are enough. Keep transitions brief (~120–220 ms where appropriate).
- Respect `prefers-reduced-motion: reduce`.
- No confetti, mascots, unnecessary sounds, pressure timers or “streak anxiety” by default.
- UI voice: friendly, concise, competent. Feedback can be playful but **never ridicule or shame** mistakes.

---

## 5. Responsive and accessible behavior

**Reference breakpoints:** the present Tense Lab CSS uses several component-driven breakpoints (~1050/1080, 760/700, 600, 430/390/360 px). New Labs SHOULD preserve the resulting behavior while consolidating redundant breakpoints where practical.

| Viewport | Expected behavior |
| --- | --- |
| Wide desktop (`≥1080 px`) | Horizontal nav; hero may be two columns; game case and answer panels may sit side-by-side |
| Tablet (`~700–1079 px`) | Nav may wrap into its own row; settings panels compress, components wrap naturally |
| Mobile (`≤600 px`) | **Four nav buttons visible in a 2 × 2 grid**; single-column reading flow; large touch targets |
| Narrow phone (`320–390 px`) | No clipped tabs or actions; labels fit/wrap, typography scales, activities stay usable |

Accessibility requirements (**MUST** unless infeasible and recorded):

- Semantic HTML headings, `main`, `nav`, labels, fieldsets and real buttons/inputs.
- Fully usable with **keyboard**; focus visible; no pointer-only required action.
- For drag-to-sort activities, provide **tap/click destination controls** or another equivalent non-drag path.
- For evidence/clue marking, buttons or other accessible controls MUST expose selected state and meaningful labels.
- Active presets MUST be evident visually **and** programmatically (`aria-pressed` or equivalent).
- Errors and score updates SHOULD be announced appropriately (`role="alert"`, `aria-live`) without excessive verbosity.
- Correct/incorrect/selected states require text or icon differentiation as well as color.
- Horizontally scrollable complex matrices MAY remain scrollable, but provide an accessible focus target and clear scroll hint. Simple forms and primary navigation MUST NOT overflow horizontally.
- Support browser zoom, text resizing, reduced motion and reasonable contrast. Check WCAG 2.2 AA as a design/testing target rather than asserting automatic compliance.
- At minimum test 320, 375, 430, 768, 1024 and 1440 CSS px, portrait and landscape where relevant.

---

## 6. Shared UI components and behavior contracts

The **design and behavior** of these components are stable across Labs. Implementations may initially live in simple `app.js`/`style.css`; refactoring into modules is optional, not a prerequisite.

### 6.1 Topic presets and selections

- Same three **buttons** in each module offering topic selection:
  - **`Schulstoff (N)`** or, when not tied to school curriculum, **`Basis (N)`** — curated core set.
  - **`Alle (M)`** — all available topics.
  - **`Reset`** — selects/displays **no topics**.
- Count values come from data, **never hard-coded**.
- Highlight the exact matching preset with a dark background/white text; no preset appears active after a custom topic combination.
- Users may manually tick/untick individual topics in practice and contextual Lab activities.
- **Reset never silently clears assessment history.** For Lernstand, “Reset” changes the scope/visible topics only; a separately named **“Markierungen löschen”** with confirmation clears self-assessment ratings.
- An empty topic selection MUST show a useful empty state and MUST NOT launch an empty practice round.
- On the overview page, a compact **`Schulstoff (N)`** filter can remain a switch, matching current Tense Lab behavior. Label it consistently; don't call it “Nur aktueller Schulstoff”.

### 6.2 Learning overview

- Show subject structure in an understandable map, grid or categorized cards, **not necessarily the Tense Lab 3 × 4 matrix**.
- Each card communicates at a glance: **what it is**, **when/why to use it**, **core rule/formula**, and **one example** when sensible. For Tense Lab specifically, preserve the student-facing mental model: **wer?** (subject), **wie?** (verb construction), **wann/wofür?** (time relation and use). The **detailed overlay** contains positive/negative/question patterns, examples, contrasting use and common mistakes; see §7.
- Click/tap opens a more detailed overlay with rules, worked examples, misconceptions and a simple way to close.
- Allow filtering to the learner's current syllabus and, where useful, to categories/columns.

### 6.3 Recognition practice (“Test me”)

- Choose topics and difficulty; randomize an appropriate set of exercises.
- The interaction MUST go beyond revealing the solution: classification, matching, answer choice, typed response or another real decision.
- When using draggable cards, provide a touch/keyboard-friendly equivalent.
- Show total progress plus correct/incorrect counts by topic or challenge type.
- Results reveal *which* answers were wrong and *why*; a student should be able to return to the exercise and try another round.

### 6.4 Self-check (“Lernstand”)

- A configurable **topic × skill** matrix, with skill dimensions determined by the subject (not always Tense Lab's five grammar skills).
- Each cell: **Kann ich**, **Noch üben**, or **Noch offen**. Provide a small independent **mini-check**: think first, then reveal a model answer/example.
- This is explicitly **self-assessment**, not a graded exam; don't infer mastery merely from the student's confidence rating.
- Show counts and a helpful “what to practise next” summary.
- Ratings survive in-app filter/tab changes but disappear on refresh.

### 6.5 Applied Lab (topic-specific challenge)

- One focused mission/case at a time, with clear progress.
- Ask students to **do something meaningful**: solve, identify evidence, explain, combine facts or reason through a scenario.
- Give timely, specific feedback and a retry path. Partial credit is appropriate if a case has independently assessed steps.
- Make helpful hints available without automatically exposing the answer.
- Avoid ambiguous questions; where multiple solutions are legitimate, either accept them or clearly specify the intended context.
- The interaction can change radically by subject. **Satzlabor's “tense + clue + reason” model is an example, not a compulsory engine.**

### 6.6 Reusable application states

Every interactive module should handle: **loading**, **ready**, **empty selection**, **invalid content**, **activity in progress**, **feedback**, **completed**, **recoverable error** and **retry/new round**. Errors must not break global navigation.

### 6.7 Difficulty control contract (MUST)

- **Test me** and the **Applied Lab** MUST provide a clearly labeled, accessible difficulty selector with exactly **Easy / Medium / Hard / Difficult**. It MUST show the currently selected level, support touch and keyboard use, and use the same visual tokens in both modules. Overview and Lernstand do not need a difficulty selector unless their subject-specific activity benefits from one.
- The chosen level MUST affect **which JSON exercises are eligible**, and the difficulty's cognitive demands must follow §7.6. Random choice must be balanced across the selected topics. Do not silently substitute exercises at another level; clearly explain when a selection has no eligible content.
- The initial/default level SHOULD be `easy` unless the Lab Brief specifies otherwise; each exercise has an explicit machine-readable level, not an inferred one.
- Changing a level before beginning a round MUST update the eligible question pool; changing it mid-round MUST require a clear new-round action or defer until the next round, rather than silently mixing difficulties.
- Difficulty selection is part of **ephemeral session state**; it MUST reset to the documented default on a full page reload. Changing tabs during the same page load may preserve it.
- A content validator MUST confirm that each exercise's level belongs to the allowed four values and that every selectable topic/level combination is either supported by real items or handled honestly as unavailable (see §8.5).

---

## 7. Learner language, content design, difficulty and pedagogy

> **Family-wide pedagogical invariant:** The Lab is made for **German-speaking school students learning a subject**, not subject experts or native speakers of the target language. **The explanations must meet students where they are.** A beautiful interface with poorly scaffolded learning content does not meet the Lab standard.

### 7.1 Learner and language contract (MUST)

**Reference situation — Tense Lab:** A student at a German secondary school, approximately grade 7, is learning **English as a foreign language**. The student's German supports comprehension; **English is the object of study**, not the assumed language for lengthy instructions.

- **German for teaching:** Write navigation, instructions, learning goals, concept summaries, hints, success/error explanations, reflection prompts and study guidance in **clear, natural German**. Address students directly with **du**; use correct but approachable wording. Do not write a German sentence that is merely a literal translation of an English UI phrase.
- **Target language for practice:** Use authentic, grammatically accurate **English sentences** for Tense Lab's examples, questions and text cases. Keep relevant English grammar names (e.g. *Simple Present*, *Past Progressive*) so they match the classroom and handout. At first contact, give a short German description rather than replacing established grammar terms.
- **Purposeful language switching:** Use English where students **need to see or produce English**; use German where they **need to understand the explanation or instructions**. Do not indiscriminately translate every English practice sentence: a translation may reveal a tense, a clue or the correct answer. Offer optional vocabulary support only when it does not solve the question for them.
- **Concept before terminology:** Explain what an idea means before presenting a long technical label, exception list or abstract rule. Teach new terminology in context. Do not assume knowledge of grammatical terms like *participle*, *auxiliary* or *infinitive* unless briefly defined or already taught.
- **Portable principle for other Labs:** The shared invariant is **accessible German scaffolding for the intended German-school audience**, with authentic subject notation, terms or target language. A Math Lab may use German for both questions and explanations and mathematical notation for calculations. A French Lab would use French example sentences but German explanations. Each Lab brief MUST state the instruction language, practice language/notation and learners' assumed prior knowledge.

**Canonical Tense Lab product promise (source wording):**

> Englische Zeitformen, auf Deutsch erklärt. Jede Karte zeigt dir **wer** etwas macht, **wie** das Verb aussieht und **wann** es passiert.

This sentence is not only homepage copy; it is a **content architecture requirement**. In particular, “wann” includes **when an event occurs, its duration or relationship to another event, and when/why a tense is used**. Do not reduce a tense to a calendar date or a keyword lookup.

### 7.2 The three-question explanation model

A learner should be able to answer **three understandable questions** after reading a card:

| Student question | What content must explain | Tense Lab illustration | Future-Lab equivalent |
| --- | --- | --- | --- |
| **Wer oder was?** | What person, object or situation is involved? What changes with the subject? | `I/you/we/they` versus `he/she/it` | Which numbers, objects, places, people or phenomena are involved? |
| **Wie funktioniert es?** | How do I build, recognize or apply it? | `he plays` versus `he is playing`; auxiliaries and verb forms | Formula, procedure, steps, evidence or mechanism |
| **Wann oder wofür?** | In which situation is it correct, useful or appropriate? | Habits versus something happening now | When to apply a method; why a concept explains a situation |

- Use these **as a cognitive scaffold, not identical labels forced onto every subject**. A Geography Lab might ask **Wo? / Woran erkenne ich es? / Warum dort?**; a Physics Lab might ask **Was passiert? / Wie? / Warum?**.
- The quick card MUST contain the **smallest useful answer** to these questions; the overlay expands them with constructions, contrast examples and nuance.
- The school/current-topic filter MUST control **which concepts are shown**, not whether their explanations become precise or accurate.

**Example — appropriate Tense Lab card:**

| Layer | Content |
| --- | --- |
| Heading | **Simple Present** |
| Kurz erklärt (DE) | **Gewohnheiten, regelmäßige Abläufe und allgemeine Tatsachen.** |
| Wer? | **I/you/we/they** und **he/she/it** |
| Wie? | `I play.` / `She plays.` — bei **he/she/it** oft **-s** am Verb |
| Wann/wofür? | Etwas passiert **regelmäßig**, nicht zwingend genau jetzt. |
| Beispiel (EN) | `Mila plays football every Friday.` |
| Hinweis (DE) | **every Friday** deutet auf eine Gewohnheit hin; die Gewohnheit ist der eigentliche Grund für die Zeitform. |
| Vergleich (EN + DE) | `Mila is playing football right now.` — gerade jetzt statt regelmäßig. |

This is illustrative content, **not an attempt to replace the current `data/tenses.json` schema or an exhaustive tense definition**.

### 7.3 Required educational layers (MUST where applicable)

A concept should have **progressive disclosure** rather than a giant wall of rules:

1. **Quick glance (overview card):** Name, **one-sentence German meaning**, a small **how it works** rule, and **one authentic example**. A student should understand the main idea in a few seconds.
2. **Explain (overlay):** Full forms/steps, typical situations, a positive example, an incorrect or contrasting example when valuable, and the reason for the difference. For English grammar, show **positive (+), negative (−), questions and short answers** where relevant.
3. **Try (practice):** Ask the student to **make a decision**—choose, sort, construct, mark evidence, or type—not merely read the same information again.
4. **Understand feedback:** Reveal the correct answer **and the reasoning** in German. Highlight the evidence, state why a tempting alternative fails, and allow retry or a targeted next task.
5. **Reflect (Lernstand):** Let the student distinguish “I recognize this” from “I can explain and apply this.” Self-rating must not be presented as a verified score.

**Content authors MUST provide actual explanations and useful examples**, not placeholders like “This is the correct tense,” “Remember the rule,” or unexplained green/red correctness labels.

### 7.4 Signal words, clues, and honest grammar explanations

**In a foreign-language Lab, avoid teaching false one-word rules.** Signal words are often clues, not guaranteed proof. The *situation and meaning* can be more important than a phrase.

- Distinguish **time/frequency expressions** (e.g. `every Friday`, `yesterday`), **grammatical form** (e.g. `has + past participle`), and **contextual evidence** (e.g. visible clouds supporting a going-to prediction).
- If a sentence has **no decisive signal word**, teach that explicitly. Never require a student to tap an invented clue merely to earn points.
- Cases with multiple plausible grammatical answers MUST accept all defensible answers **or add enough context** to make one answer clearly intended. Signal-word claims and answer keys require human educational review.
- A distractor should reflect a **realistic misconception**, not arbitrary nonsense. Wrong-answer feedback should explain the difference between the selected and expected tense.
- A case should ask students to justify a choice using **evidence** where possible: “Woran erkennst du das?” or “Warum passt diese Zeitform hier besser?”

For other subjects, transfer the same principle: **evidence is not the same as a memorized keyword**, and causal or procedural understanding is more valuable than matching surface patterns.

### 7.5 Language and tone guide for student-facing material

- **German voice:** Direct, respectful, patient, confident, and clear. Prefer short active sentences over textbook bureaucracy. Do not sound like a cartoon character; avoid forced teen slang, overexcitement, sarcasm or shame.
- **One idea at a time:** Use one learning point per summary, one primary decision per simple exercise, and break longer explanations into titled subsections. Prefer short readable blocks on mobile; never shrink text excessively to fit.
- **Use concrete, relatable examples:** Familiar school, hobbies, friends, travel, sport and ordinary everyday situations may help, but vary names, situations and contexts. Avoid assumptions about students' family income, cultural background or home language.
- **Be precise when simplifying:** Keep grammatical forms and rules accurate. Identify common patterns as common patterns rather than universal guarantees; introduce exceptions when pedagogically useful.
- **Don't leak answers in hints:** The first hint should guide attention or recall (e.g. “Geht es um etwas Regelmäßiges oder um jetzt?”), not reveal the correct tense or full missing phrase.
- **Vocabulary is not the test unless intended:** New English words should not unnecessarily prevent a learner from demonstrating knowledge of grammar. Use accessible English, optional unobtrusive definitions, and graded context; don't make higher levels harder merely through obscure vocabulary.
- **No patronizing language:** Mistakes should be described as revisable ideas (“Fast — hier geht es um eine Gewohnheit …”), not as a judgment of the learner.

**Preferred writing patterns:**

| Purpose | Good student-facing German | Avoid |
| --- | --- | --- |
| Intro | `Hier lernst du, wann du die Zeitform benutzt und wie du sie bildest.` | `Master the tense like a pro!` |
| Instruction | `Wähle die Zeitform. Markiere danach die Hinweise im Satz.` | `Select the appropriate answer and identify linguistic indicators.` |
| Hint | `Passiert das regelmäßig oder gerade jetzt?` | `Die Antwort ist Present Progressive.` |
| Helpful error | `Noch nicht ganz: „every Friday“ beschreibt etwas Regelmäßiges.` | `Falsch!` |
| Success | `Richtig. Das ist eine Gewohnheit — deshalb Simple Present.` | `Superduper! 1000 XP!` |

### 7.6 Difficulty and fair challenges

Keep the visible level names: **Easy / Medium / Hard / Difficult**. Their meaning is subject-specific, but SHOULD follow increasing **cognitive demand** rather than increasingly difficult German instructions or obscure English vocabulary:

| Level | Suggested learning demand | Example in Tense Lab |
| --- | --- | --- |
| Easy | Recognition, limited options, one clear concept and obvious clues | Choose a tense for one short sentence |
| Medium | Apply rule in context; more plausible distractors or an intermediate step | Choose tense and verb form and mark the clue |
| Hard | Multi-step context, compare similar concepts, fewer obvious clues | Distinguish tenses in connected sentences |
| Difficult | Independent application/typed answer, larger context, justify reasoning | Fill in a story gap and explain the time relationship |

Display what level changes before a round begins. Keep random selection **balanced across selected topics** so one topic does not dominate because its JSON file has more examples. Don't imply point totals are comparable across different exercise types unless the scoring models actually match.

**Difficulty is a contract, not decoration:** Selecting `hard` MUST cause the generator to draw `hard` cases from the loaded JSON. If the chosen subjects have no matching content, show `Keine passenden Aufgaben für diese Auswahl.` with an actionable option to switch level or topics. Do not fabricate questions in the browser as a fallback or secretly reuse `easy` items.

### 7.7 Feedback contract (MUST)

The feedback sequence should be **“Deine Antwort → richtige/stronger answer → decisive clue/rule → why the alternative was wrong → try again or continue.”** Give the **short German explanation first**, with more detail on request.

For example, for `Mila plays football every Friday.`:

- **Richtige Antwort:** `Simple Present`.
- **Begründung (DE):** `„Every Friday“ deutet auf etwas Regelmäßiges hin. Das Simple Present beschreibt hier eine Gewohnheit.`
- **Form-Hinweis (DE):** `Bei „Mila“ (she) bekommt „play“ ein -s: plays.`
- **Abgrenzung (DE):** `Present Progressive würde eher eine Handlung betonen, die gerade abläuft.`

A feedback message should address the **specific student decision** and not simply repeat an unrelated grammar rule. Where the student chose the right tense but missed the clue or reason, award the relevant partial credit if the activity supports it.

### 7.8 Editorial acceptance checklist — content must pass human review

Before publishing a new concept or case, a reviewer SHOULD be able to answer **yes** to each applicable question:

- [ ] Can a **German-speaking grade-7 learner** understand the instruction **without advanced English**?
- [ ] Are the **learning goal, usage and construction** clear, not just the English name of the tense/concept?
- [ ] Does the explanation show **what/who**, **how**, and **when/why** (or a subject-appropriate equivalent)?
- [ ] Is at least one **realistic, correct example** provided in the target language/notation?
- [ ] Is a **German explanation of why** the example is correct available?
- [ ] Are signal words/evidence presented **without misleading absolute rules**?
- [ ] Is the correct answer **unambiguous or are legitimate alternatives handled**?
- [ ] Does a wrong answer receive **reasoned, age-appropriate feedback**?
- [ ] Are hints helpful without immediately revealing the solution?
- [ ] Do length, vocabulary, touch targets and text segmentation work **on a phone**?
- [ ] Is the content **original or properly licensed**, and free of personal information?

**CI can validate the presence, types and references of JSON fields; it cannot reliably approve educational quality.** Human content review is required before publishing new cases. New Labs MUST document their student-facing language and editorial rules in their New Lab Brief.

---

## 8. Data-driven content contract

### 8.1 Design rules

- Store **all original subject explanations, worked examples, practice questions, applied cases, hints and answer rationales** as **UTF-8 JSON** under `data/`. The browser MUST load them using `fetch()` **when the page starts** and construct the study interface from the returned data; do not embed a parallel hard-coded teaching corpus in HTML or JS.
- A small `data/manifest.json` SHOULD list the subject JSON file paths and their content versions/schema versions, so a new Lab's loader and validator agree which files to expect. This manifest must also be loaded from `./data/` with a relative path. A simpler hardcoded list of *file paths only* in app code is acceptable for a small Lab, but subject content itself is not.
- Initialize an **unblocked navigation shell immediately**, then load the manifest and content asynchronously. Show loading states and helpful German errors. Prevent invalid exercise start until required data is ready; avoid uncaught promises and silent failure.
- Use relative fetch URLs (e.g. `./data/topics.json`) suitable for repository-subpath hosting; use `cache: 'no-store'` or a carefully documented content-versioning strategy so new published JSON is fetched when the site is reloaded.
- Maintain stable, human-readable topic and exercise IDs; references between files MUST validate.
- Content must be editable by contributors without coding knowledge. Document each JSON schema and at least one fully valid example in the Lab README.
- Split **subject definitions** from **exercise banks**, so a concept can be explained in one place and reused across multiple activities.
- Include `difficulty`, `topicId`/equivalent, correct-answer key, feedback/explanation, and stable ID as needed for every graded exercise.
- Validate JSON **structure and referential integrity in CI**. Human educational review is still required: a valid JSON case can be misleading or wrong.
- Never run untrusted content as executable HTML or JS. Escape text when rendering it. Do not use `innerHTML` with unescaped user/content strings.
- **Pedagogical language data MUST be explicit:** German explanation fields such as `summary_de`, `instruction_de`, `hint_de`, `explanation_de` and target-language fields such as `example_en` or `sentence_en` SHOULD be separate when relevant. Do not scatter translations throughout JavaScript. Not every field is required for every exercise type; define a schema appropriate to the learning task and enforce it in validation.
- Content validators SHOULD require the **educational support fields** specified by that schema (for example: a learner-facing German explanation and a correct target-language example), not just an answer key. See §7 for review requirements.
- Asset paths must be **relative**, so project Pages URLs like `/my-lab/` work.

### 8.2 Actual Tense Lab content files (reference, not mandatory schema)

| File | Actual function |
| --- | --- |
| `data/tenses.json` | 13 tense definitions, rules, examples, school flags and self-check explanations |
| `data/cards.json` | 156 sorting sentences with tense ID, difficulty and optional verb focus |
| `data/sentence-lab.json` | 104 contextual cases with segmented clues, accepted form, options, reasons, hints and explanations |

**Do not carry over English-grammar-specific schema fields** such as `era`, `track`, `correctForm` or `signal` into a science/history/math Lab unless they truly fit. Use a new subject schema and update the validator. Preserve the **data first, validation first** architectural principle.

### 8.3 Optional, recommended content manifest (target standard)

Generate `data/manifest.json` for new Labs when practical. The manifest contains **file references and schema metadata, not learner state**:

```json
{
  "schemaVersion": 1,
  "contentVersion": "1.0.0",
  "language": "de",
  "files": {
    "topics": "./data/topics.json",
    "practice": "./data/practice.json",
    "cases": "./data/cases.json"
  }
}
```

Paths here are resolved relative to the site's page/root, not relative to the JSON file itself. `cases` is only required when the Lab includes a separate applied-case bank (the four-tab baseline normally does). The validator MUST verify referenced files exist and contain expected structures. **Do not store or write progress into the manifest.**

### 8.4 Example *generic* content schema for a future Lab (proposal, not Tense Lab's existing schema)

`data/topics.json`:

```json
[
  {
    "id": "core-concept-a",
    "title": "Beispielthema A",
    "group": "Grundlagen",
    "school": true,
    "summary_de": "Kurze Erklärung in einem Satz.",
    "rule_de": "Die wichtigste Regel oder Methode.",
    "example_de": "Ein nachvollziehbares Beispiel."
  }
]
```

`data/practice.json`:

```json
[
  {
    "id": "a-easy-001",
    "topicId": "core-concept-a",
    "difficulty": "easy",
    "question_de": "Welche Aussage trifft zu?",
    "choices": [
      { "id": "a", "text_de": "Aussage A" },
      { "id": "b", "text_de": "Aussage B" }
    ],
    "correctChoiceId": "b",
    "explanation_de": "Warum B richtig ist."
  }
]
```

An applied Lab may have a separate `data/cases.json` schema tailored to its particular mission. Decide that schema **after** designing the interactive learning mechanic. Avoid forcing every future Lab into one generic question format.

### 8.5 Small content checklist

New repositories MUST include a generator-friendly validation script that checks: valid JSON; required manifests/files; globally or schema-appropriate unique IDs; valid topic references; exact difficulty values (`easy`, `medium`, `hard`, `difficult`); nonempty German explanations; sensible answer references; no missing images/resources; adequate coverage for offered presets and levels. It MUST fail with a nonzero exit code and informative file/ID diagnostics before GitHub Pages deployment.

Each published case should pass: valid ID, selected topic exists, valid difficulty, **student-facing instruction in accessible German**, one clear intended solution or explicit multi-answer policy, plausible distractors, useful non-spoiling hint, **reasoned German explanation**, authentic/correct target-language example, appropriate level and vocabulary, no copied third-party worksheet passages without rights, accessible interactive fragments, no personal data. Apply the full human editorial checklist in §7.8.

---

## 9. Reference project structure

The **current Tense Lab** uses a small static architecture. Start future Labs with a comparable tree:

```text
my-next-lab/
├── index.html                     # Semantic shell, navigation, four sections, dialogs
├── README.md                      # Concise, subject-specific edit/test guide
├── LAB_APP_SPEC.md                # Full family-wide specification, v1.2
├── LICENSE                        # Proprietary / All Rights Reserved notice; excludes data/
├── LICENSING.md                   # Explicit legal scopes, attributions and future-license note
├── assets/
│   ├── style.css                  # Shared tokens, layout, responsive rules, component styling
│   └── app.js                     # UI, navigation, state, content loading, activities
├── data/
│   ├── LICENSE                    # COMPLETE official CC BY-SA 4.0 legalcode.txt, verbatim
│   ├── manifest.json              # JSON loading/validation inventory (recommended)
│   ├── topics.json                # Subject concepts (example name)
│   ├── practice.json              # Practice exercises (example name)
│   └── cases.json                 # Optional contextual challenges (example name)
├── scripts/
│   ├── validate_content.py       # Topic-specific structural + referential validation
│   └── stamp_assets.py           # Cache-busting SHA in index.html
└── .github/
    └── workflows/
        └── deploy.yml            # Validate → build static dist → deploy GitHub Pages
```

The Tense Lab filenames are `validate_cards.py`, `tenses.json`, `cards.json`, and `sentence-lab.json`; those names are **not** family-wide requirements. Keep `index.html`, `assets/`, `data/`, `scripts/`, `.github/workflows/deploy.yml` and the publish behavior stable.

**Engineering choices:**

- Vanilla HTML, CSS and JavaScript. No build pipeline/framework necessary for the baseline.
- **One in-memory application state** (ordinary JS objects, arrays, `Set` and/or `Map`) per loaded page; **no** cookies, `localStorage`, `sessionStorage`, IndexedDB, service worker, Browser Cache API, analytics, URL-carried scores or remote learner-state endpoint. This includes preset selection, current difficulty, answers, scores, progress and Lernstand ratings.
- On initial page load, construct the app with documented defaults; switching modules retains memory, while a **full reload, tab close, or navigation away destroys all progress**. Browser-back behavior must not be used to circumvent the explicit no-persistence promise. If browser bfcache restoration could preserve sensitive in-page state, deliberately reinitialize on restoration, or document/test the mitigation.
- `fetch()` local JSON on every fresh page initialization; this is **content retrieval, not learner-data collection**. The app NEVER writes to JSON in the browser.
- Use `defer` for app JS, early event binding for navigation, and clear content loading/error states.
- Prefer simple functions and small modules over framework machinery. A growing Lab MAY split `app.js` into `core/`, `components/`, and `labs/` modules, provided the deployed output remains static and the same UX is retained.
- Explicitly test that a failed `fetch()` does not make the entire interface unresponsive.
- Do not expose answer keys as a security guarantee: static JSON/JS is browser-visible. This product is practice, not a tamper-proof formal examination.

---

## 10. GitHub Pages deployment contract

Use the Tense Lab deployment approach for every free/static Lab: **push to `main` → validate content → copy static files to `dist/` → stamp CSS/JS URLs with commit SHA → upload Pages artifact → deploy through GitHub Actions**. The project is deployed under its repository subpath (unless a custom domain is configured). Use only relative links such as `./data/topics.json`.

### 10.1 Required workflow shape

This workflow is adapted from the inspected Tense Lab `.github/workflows/deploy.yml`. Replace only the validator command and display name as needed, and keep `stamp_assets.py` in the tree.

```yaml
name: Validate and deploy Lab

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: github-pages
  cancel-in-progress: true

jobs:
  build:
    name: Validate content and prepare site
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      - name: Validate content
        run: python3 scripts/validate_content.py
      - name: Prepare static files
        run: |
          mkdir -p dist
          cp index.html dist/
          cp -R assets data dist/
          cp LICENSE LICENSING.md dist/
          python3 scripts/stamp_assets.py dist/index.html "$GITHUB_SHA"
          touch dist/.nojekyll
      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5
      - name: Upload GitHub Pages site
        uses: actions/upload-pages-artifact@v4
        with:
          path: dist

  deploy:
    name: Publish to GitHub Pages
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

The versions above reproduce the **reference project** as inspected, not a promise that every action version is the newest forever. Review action maintenance/security periodically. In the repository settings choose **Pages → Source: GitHub Actions**. The prerequisite is documented here, but the per-project README SHOULD NOT reproduce the original lengthy “create repository / upload code / enable Pages” tutorial unless the audience specifically needs it.

### 10.2 Cache-busting and JSON handling

- `scripts/stamp_assets.py` inserts `?v=<12-char-commit-SHA>` on **exactly** `./assets/style.css` and `./assets/app.js` in the deployed `index.html`; the checked-in source can remain unchanged.
- If a new Lab adds more entry-point CSS/JS, update the script and its expected asset count together. A failed stamp must fail deployment rather than silently ship stale assets.
- Reference Tense Lab loads its JSON with `fetch(relativePath, { cache: 'no-store' })`; maintain equivalent freshness behavior for editable learning data. **Do not confuse HTTP content caching with student-progress storage:** responses may pass through normal browser/network handling, but no learning progress or personally identifying activity may be persisted.
- The public deployed artifact MUST include `LICENSE`, `LICENSING.md`, and `data/LICENSE` (in addition to static runtime files) so the footer's license links work. Do not deploy a root `LICENSE` claiming ownership of `data/` licensed under CC.
- `.nojekyll` is included in `dist/`.
- Avoid absolute URLs rooted at `/` because GitHub project Pages commonly live below `/repository-name/`.
- Test the published page, not only local `file://`; JSON `fetch()` requires a webserver and can fail on `file://`.

### 10.3 Local development

```bash
python3 scripts/validate_content.py
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. For Tense Lab itself, the validation command is `python3 scripts/validate_cards.py`.

### 10.4 Hosting boundary

The static community app fits GitHub Pages. **Do not assume GitHub Pages is suitable for a future paid SaaS/premium service**: GitHub's published Pages limits restrict use as a free hosting platform for online businesses/commercial SaaS. Reassess hosting and architecture before introducing subscriptions or server-side features. Official docs: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site and https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits.

---

## 11. Privacy, security, and content ownership

**Baseline privacy policy:**

- No login, profiles, tracking, cookies, analytics or data collection by app code.
- No client-side persisted learning state. Page refresh resets all progress, scores, ratings and selections.
- No third-party CDN fonts/scripts or unneeded outbound requests.
- Clearly show a small footer note communicating the session-only experience.
- Avoid placing student names, school data, contact details or personal stories in public exercise JSON.
- Hosting providers (including GitHub) may independently process standard service logs; do **not** claim that network-level logs cannot exist.

**Mandatory two-scope licensing policy — current Lab family baseline:**

1. **`data/LICENSE`: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).** For original educational JSON files and author-owned educational data in `data/` (including `manifest.json` if it is original project material). Generate the **full, unmodified official legal text**, not a short summary or AI-rewritten replacement, from [Creative Commons' plain-text legal code](https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt). An AI builder MUST retrieve the authentic text from that official source or use a separately verified exact local copy. If it cannot access or verify the text, **report the missing file as a release blocker**; never pretend that a brief license notice is a complete CC license.
2. **Root `LICENSE`: Proprietary / All Rights Reserved copyright notice.** Cover original application HTML, JavaScript, CSS, visual assets, scripts and other first-party software materials **excluding** the `data/` CC BY-SA material and any separately licensed dependencies. This is a copyright/reservation notice, **not an open-source software license**, and it MUST NOT purport to change the CC terms for `data/`.
3. **Root `LICENSING.md`: Clear human-readable scope and attribution.** State the two scopes, link to `data/LICENSE` and root `LICENSE`, state the copyright holder and year, identify excluded or third-party assets, explain that the website can be freely *used* as deployed but source reuse is not broadly licensed, and say that commercial/community licensing of the app may be considered later. A future alternative app license must be an explicit owner decision, never silently selected by a generator.
4. **Root README + footer:** Show a short, consistent notice such as `Lerninhalte: CC BY-SA 4.0 · Anwendung: Alle Rechte vorbehalten` with functioning links to the license files. The school/student audience should not encounter a misleading blanket “open source” claim.
5. **Rights review:** Before publishing, verify that educational content and artwork can legally be licensed (including copied teacher worksheets, photographs and external code). Do not apply CC BY-SA to material whose rights the publisher does not hold. User-supplied copyright holder identity is the only acceptable source for personal/company attribution; if absent, generate a clearly labeled **rights-holder TODO** in an unpublished draft and flag it for completion rather than inventing a name. The app should still be fully generated and runnable locally.

**Safe example of a root `LICENSE` notice (replace the owner before publication):**

```text
Copyright (c) 2026 [COPYRIGHT HOLDER]. All rights reserved.

Except for original educational materials under data/ (licensed
separately under CC BY-SA 4.0 as described in data/LICENSE),
the original application software and first-party assets in this
repository are proprietary. No general permission is granted to
copy, modify, distribute or commercially exploit those materials,
except as permitted by applicable law or separately granted in writing.

Third-party components retain their own licenses. See LICENSING.md.
```

This text is a **proposed proprietary notice**, not a substitute for legal review. Do **not** invent or paraphrase the CC BY-SA legal code. A builder should create all three files as repository artifacts; verify that the actual generated file bytes are present, not merely promise to add them.

**Future change policy:** Application licensing may evolve to a non-commercial or dual-license model after owner review. Existing CC BY-SA 4.0 grants for data remain governed by their terms; a later app license change does not automatically relicense the data. Avoid treating the root notice as a license to the whole repository. This document is **not legal advice**.

---

## 12. Quality assurance and acceptance criteria

A new Lab is ready to ship when these acceptance checks pass:

### 12.1 Design and responsive

- [ ] Wordmark + topbar matches **Editorial Lab** wordmark geometry and family design tokens (§4.0).
- [ ] Hero graphic uses a subject-relevant abstract/geometric motif; no cartoon mascot, stock art or default literal science equipment.
- [ ] Overall presentation looks like a contemporary learning workbench; game energy comes from interactions, not decoration.
- [ ] Four primary tabs follow the shared roles, **without numeric prefixes**.
- [ ] All four tabs remain reachable at 320 px; mobile displays them in a 2 × 2 grid.
- [ ] Active tab and preset selections are clearly and accessibly highlighted.
- [ ] Page layout remains usable at 320, 375, 430, 768, 1024 and 1440 px; no unintended horizontal scrolling.
- [ ] All interactive controls work on touch, mouse and keyboard; focus is visible.
- [ ] Reduced motion, dialog closing, error messages and adequate contrast checked.

### 12.2 Learning experience

- [ ] Overview has understandable **German** quick summaries and detailed explanations for the target age group.
- [ ] Both practice modules have visible **Easy / Medium / Hard / Difficult** selectors; switching them actually changes eligible JSON content. Active level is accessible and highlighted.
- [ ] Each difficulty has real, reviewed exercises for the offered topics, or a clear unavailable-content state. No silent fallback to easier items.
- [ ] Practice draws from user-selected topics and four difficulty levels.
- [ ] Self-check has meaningful topic-specific skill dimensions and a reveal-answer mini-check.
- [ ] Applied Lab offers real decisions, feedback with reasoning and retry.
- [ ] Incorrect answers explain **why in German**, not just red/green states; English sentences/subject notation remain authentic.
- [ ] An actual German-school learner can follow the **who/what → how → when/why** explanation model (adapted to the subject).
- [ ] Examples are accurate, familiar and level-appropriate; clues are not oversold as absolute rules.
- [ ] Editorial content review against §7.8 has been completed (JSON validation alone is insufficient).
- [ ] Topic presets share labels, visual style and `Reset` behavior.
- [ ] Reset does not wipe self-assessment marks; separate clear action asks confirmation.
- [ ] Empty selections, missing exercises and insufficient content have humane UI states.

### 12.3 Technical, privacy and publication

- [ ] All subject-specific explanations, examples, questions, hints and answer feedback are in version-controlled JSON and **fetched from `./data/` on startup**, not hard-coded in JS or HTML.
- [ ] A new content entry is usable after editing JSON and redeploying, with **no app-source modification** for existing exercise types.
- [ ] A complete `data/LICENSE` (verified official CC BY-SA 4.0 legal text), root proprietary `LICENSE` and `LICENSING.md` are actually present and links work on GitHub Pages.
- [ ] Validator passes valid fixtures and rejects malformed/unknown references.
- [ ] Page navigation works even when JSON loading fails.
- [ ] Browser refresh, close and leave/re-enter reset **all** progress, difficulty, topic selection and ratings; switching tabs within one loaded page retains them.
- [ ] No storage APIs, cookies, service workers, remote progress endpoint, analytics or persistent URL state are used.
- [ ] Relative asset/JSON URLs work when deployed under a repository subpath.
- [ ] GitHub Actions pipeline validates, stamps assets, uploads and deploys a static `dist/` artifact.
- [ ] New JSON content appears after deployment without users being stuck on stale JS/CSS.
- [ ] README contains local run commands, data schemas, editing workflow, troubleshooting and licensing links—**not** an oversized GitHub onboarding tutorial.
- [ ] License boundaries and third-party rights are documented and respected.

### 12.4 Suggested smoke test (one pass on phone + desktop)

1. Open and switch across all four tabs.
2. Use `Schulstoff/Basis`, `Alle`, `Reset`, then a custom topic selection; inspect active-state feedback.
3. Open and close an overview explanation.
4. Start, complete and replay a practice round; test a wrong answer.
5. Mark self-check skills, filter topics, verify marks remain, and test the separately confirmed clear action.
6. Complete one applied case, deliberately miss an answer, review feedback, retry.
7. Change Easy to Difficult: verify the eligible case bank, UI highlight and scoring behavior change; verify no hidden difficulty fallback.
8. Reload: **all** progress, previous choices, self-check marks and difficulty must be gone and initial defaults restored.
9. Edit a JSON exercise, reload and verify that the new exercise appears with no JS edit; break a JSON file and confirm the page remains navigable with an error.
10. Introduce a malformed JSON fixture in CI: build must fail before deployment.
11. Inspect browser console and narrow screen: no script errors or clipped fourth tab.
12. Verify root `LICENSE`, `LICENSING.md`, `data/LICENSE` are in the generated project, and the published URLs open the expected files.

---

## 13. Design decision log (ADRs)

These record **why** the shared standard exists, so future work does not accidentally undo deliberate decisions.

| ID | Decision | Rationale / trade-off |
| --- | --- | --- |
| ADR-01 | Vanilla JS + static JSON + GitHub Pages | Low complexity, small hosting footprint, easy GitHub editing; no server-side premium features in baseline |
| ADR-02 | German-language teaching and scaffolding, authentic subject/target-language exercises | Tense Lab teaches **English to students in German schools**; German is for understanding, English is for practising, and both are intentional |
| ADR-03 | No login or persisted progress | Privacy and simplicity for minors; refresh loses progress by design |
| ADR-04 | Four stable navigation roles | Consistent mental model across Labs while allowing the contextual activity to change |
| ADR-05 | Mobile 2 × 2 tab navigation | Fixes the previously hard-to-reach fourth tab; discoverability over compactness |
| ADR-06 | No numeric prefixes on top tabs | Cleaner, less technical and less crowded navigation |
| ADR-07 | Unified preset buttons and highlighted active state | Avoids inconsistencies between Test Me, Lernstand and the contextual Lab |
| ADR-08 | Reset selection ≠ delete student assessments | Prevents accidental loss of work during a session |
| ADR-09 | Tap/click alternative to drag-and-drop | Mobile usability, accessibility and reduced motor precision demands |
| ADR-10 | Explanations + evidence, not just “right/wrong” | Builds reasoning and transfer, not only answer recognition |
| ADR-11 | Four difficulty levels across games | Consistent control vocabulary; levels change cognitive demand, not just word difficulty |
| ADR-12 | Commit-SHA asset versioning + freshness for JSON | Reduces stale mobile/browser clients after deployments |
| ADR-13 | Separate content and application licensing scopes | Supports open educational content while leaving app commercial strategy undecided |
| ADR-14 | Purposeful restrained design | Age-appropriate for young teens without infantilizing the learning experience |
| ADR-15 | Three-question content scaffold + layered German explanations | Makes **wer/was → wie → wann/wofür** explicit, with examples and reasoning rather than a label-only fact sheet |
| ADR-16 | Explicit educational-language fields and human editorial review | JSON correctness alone cannot guarantee pedagogically accurate, age-appropriate explanations or non-ambiguous grammar cases |
| ADR-17 | One-prompt bootstrap generates a complete working repo | Future Labs should not require restating folder, UX, license, deploy and privacy requirements in every new prompt |
| ADR-18 | Explicit in-memory-only learner state | Avoids hidden persistence for minors; guarantees fresh page load means fresh session, even if it is less convenient for multi-day study |
| ADR-19 | JSON fetched at page start, not bundled into app logic | Non-programmers can add content, CI can validate it and code/design remain reusable across subjects |
| ADR-20 | License files generated with strict scope separation | Open CC BY-SA learning content can coexist with proprietary app software without accidentally granting app rights |
| ADR-21 | Difficulty controls must filter actual exercises | Students need predictable, meaningful levels, not cosmetic switches or arbitrary fallback behavior |
| ADR-22 | Editorial Lab visual identity | Visual shell feels like a smart, contemporary study/design workbench; playful energy comes from interactive learning, not cartoons, gamification clutter or mascots |

---

## 14. Building a new Lab: implementation order

1. **Write a New Lab Brief** using §15: topic, age, curriculum, **instruction language vs. target/exercise language**, prior knowledge, core concepts, unique challenges.
2. **Inventory subject content**: concepts, prerequisite graph, **student-friendly German explanations**, authentic target-language examples, common misconceptions, level definitions, sources/rights. Use §7.8 as the editorial checklist.
3. **Keep the Editorial Lab shell**: replace name/lettermark, meta description, footer subject label and hero copy; design one coherent subject-specific geometric hero motif (§4.0); preserve the wordmark grammar, design tokens, navigation and responsive behavior.
4. **Implement topic data** and the overview. Don't embed topic facts inside UI functions.
5. **Implement practice mechanics** appropriate to the subject and four level definitions.
6. **Define the self-check skills** relevant to this subject, retaining the shared rating UX.
7. **Design the contextual Lab** around the subject's distinctive cognitive task—not a copy of Satzlabor if clues/verb forms don't apply.
8. **Generate complete subject JSON, optional content manifest, schemas and validator**. At least one real case per offered topic and difficulty (ideally multiple) and substantive German explanations; no dummy lorem-ipsum questions.
8a. **Generate root `LICENSE`, `LICENSING.md`, and unmodified official `data/LICENSE`**; stop and flag a release blocker if rights holder identity or license text authenticity cannot be confirmed.
9. **Wire a single-page session state model**, accessible input controls, retries, modal explanations and errors.
10. **Adopt the exact GitHub Actions pattern** from §10; run automated and manual smoke tests from §12.
11. **Confirm content rights, licenses, and privacy assertions**, then deploy.
12. **Review with actual students**; keep changes to shared UX consistent across the Lab family.

---

## 15. New Lab Brief — fill in when starting the next project

Copy this block into a new message or `NEW_LAB_BRIEF.md` alongside this spec.

```markdown
# New Lab Brief

Reference specification: LAB_APP_SPEC.md v1.3

Lab name:
One-sentence subject description:
Copyright holder name (required before publishing; do not infer):
Suggested number of initial topics (default: 6–8):
Audience (age, school grade, region/country, learner language needs):
Main curriculum / exam objectives:
Instruction and explanation language (default): German
Target language / notation used in examples and practice:
Assumed prior knowledge and language level:
What may need a German glossary or optional vocabulary help:
Three-question teaching scaffold (Who/what? How? When/why? — adapt to topic):
How misconceptions, evidence and alternative answers will be explained:

Concepts/topics to teach (IDs and labels):
Core/school preset topics:
All additional topics:

Überblick — preferred visual structure (grid/map/timeline/etc.):
Test me — what must a student recognize or match?:
Lernstand — which 4–7 skills should students self-assess?:
Applied Lab tab label:
Applied Lab — what decisions/evidence/problem-solving does a case require?:
Default difficulty (default: Easy):
Difficulty definitions for Easy / Medium / Hard / Difficult:
Minimum validated exercise coverage per selected topic and level (default: at least 1 real item, preferably 2+):

Seed content needed per topic and difficulty:
Per-concept content fields (short German meaning, method/form, when/why, example, counterexample):
Exercise hints and German feedback requirements:
Editorial reviewer / quality-assurance approach (§7.8):
Content sources and copyright status (must support CC BY-SA 4.0 for original data):
Use family baseline licensing? (default: yes; data CC BY-SA 4.0, app All Rights Reserved):
Data files / content schema preferences:
Known misconceptions or ambiguous cases to avoid:

Lab-specific abstract/geometric hero motif (optional; keep Editorial Lab identity in §4.0):
Any approved deviations from LAB_APP_SPEC.md (especially Editorial Lab identity):
Repository name (default: slug of Lab name):
Planned public/private status and licensing scope (default: publicly accessible free learning site; repo visibility owner's choice):
Any existing repository or files to preserve (optional):

Acceptance: shared UX + accessibility + privacy + GitHub Pages pipeline from LAB_APP_SPEC.md.
```

### Copy/paste instruction for an AI builder — **full repository generation**

The full, reusable prompt and acceptance/delivery rules are in **§17**. An attached copy of `LAB_APP_SPEC.md` v1.3 plus a subject sentence is sufficient to trigger those rules; the New Lab Brief is optional. Do not make the user copy §17 as well.

---

## 16. Reference and evolution

**Source used to define this standard:** the current Tense Lab archive `tense-lab-unified-tense-presets.zip` in the project conversation, specifically `index.html`, `assets/style.css`, `assets/app.js`, `data/*.json`, `scripts/*.py`, `.github/workflows/deploy.yml`, and the project README.

**Official external reference:** [GitHub Pages — configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

**v1.1 change (December 2026):** Made the German-school learner explicit, established German scaffolding versus English target-language content, added the three-question pedagogical content scaffold, layered concept/exercise structure, copy examples, editorial QA and two content-related ADRs.

**v1.2 change (December 2026):** Promoted difficulty, ephemeral-only state, JSON-on-load and split licenses to non-optional build contracts; defined exact license artifact requirements and source verification; extended GitHub Pages packaging/QA; added one-prompt repository generation procedure, deliverables and a short reusable creation prompt (§17).

**v1.3 change (December 2026):** Defined the **Editorial Lab** family identity (§4.0), including brand positioning, visual personality, logo/wordmark rules, abstract subject motif design, illustration exclusions, cross-Lab consistency and an acceptance test; added ADR-22 and reinforced the one-prompt bootstrap visual contract.

**Maintenance rule:** update this file deliberately when a *family-wide* component or behavior changes (e.g. a new navigation pattern), bump the spec version, and record a new ADR. Subject-specific changes should stay in the individual Lab's README/brief/data, not inflate the shared specification.

**Success condition:** A learner switching from Tense Lab to another Lab instantly recognizes the layout, navigation, selection controls, feedback, self-check, privacy expectations and basic interactions—even though the content and applied challenge are entirely new.

---

## 17. One-prompt bootstrap contract — generate a full new Lab from this spec

> **Purpose:** With **this single spec attached** and a request such as “Make a Fractions Lab for students in German schools”, an AI coding assistant MUST create a **real, locally runnable, deployable GitHub Pages application**. Do not require the user to remember the navigation design, project folders, licenses, GitHub workflow, session model or pedagogical rules.

### 17.1 Minimal input and assumptions

The only essential subject inputs are **Lab name/subject** and, if the requester has one, a short educational goal. When omitted, default to the Tense Lab audience (German-speaking 12–13-year-old grade-7 students), German instructional language, accessible subject terminology, **Editorial Lab** visual positioning (§4.0), four navigation roles and standard design tokens. Reasonable initial curriculum topics can be chosen from widely taught concepts, clearly labeled as initial suggestions. Record assumptions in `README.md` or `NEW_LAB_BRIEF.md`.

- If the user provides handouts or a curriculum, use them **to identify topics and learning goals**, not to copy copyrighted passages, images or proprietary exercise banks.
- If the copyright holder's name is missing, **generate all technical files and draft license files anyway** but flag the pending owner attribution prominently. Do not invent ownership or assert production-ready rights review.
- Do not require a separate subject brief as a precondition; derive and save `NEW_LAB_BRIEF.md` from the request and document reasonable defaults.
- Do not re-use Tense Lab-specific tense sentences, labels, grammatical logic or misleading subject-specific metaphors in a different Lab.
- If this is an **update to an existing Lab**, preserve the user's existing license files, ownership details, JSON, repository structure and workflow where feasible; supply a minimal patch plus an updated ZIP, rather than silently overwriting local customizations.

### 17.2 Files that the generator MUST actually create

1. `index.html` — fully functional four-tab responsive navigation, real accessible controls, a subject-relevant **abstract/geometric Editorial Lab hero** (§4.0), consistent wordmark, dialogs, loading and error states, linked license notices.
2. `assets/style.css` — the **shared Editorial Lab identity** from §4.0, visual tokens, typographic hierarchy, geometric/card components, responsive layout, selected-state button styles, mobile 2 × 2 nav, keyboard focus and reduced-motion handling.
3. `assets/app.js` — browser-only app shell, dynamically fetched JSON, topic presets, functional four-level difficulty control(s), interactive exercises, feedback, reports, self-assessment, ephemeral session state. If additional files are necessary, generate and deploy them too.
4. `data/manifest.json` (recommended), `data/topics.json`, `data/practice.json`, and `data/cases.json` (or clearly documented subject equivalents) — original, meaningful content with **correct answers, German explanations, hints, and real exercise coverage for all offered difficulties**. No English-grammar-only fields unless teaching English.
5. `data/LICENSE` — **the complete official CC BY-SA 4.0 plain-text legal code**, unmodified and actually present; `LICENSE` — correctly scoped application **All Rights Reserved** notice; `LICENSING.md` — readable distinction, rights holder, links and third-party acknowledgments.
6. `scripts/validate_content.py` — schema/reference/difficulty/coverage checks with a nonzero exit for broken content; `scripts/stamp_assets.py` — fail-safe cache-busting for every generated CSS/JS entry point.
7. `.github/workflows/deploy.yml` — working GitHub Pages **validate → package → deploy** automation, preserving repository-subpath compatibility and distributing the three licensing files.
8. `README.md` — concise summary, features, keyboard/touch controls, exact local test commands, how to add JSON content, schema examples, license boundary, ephemeral-session promise and GitHub Pages Actions notes. **Omit** lengthy beginner chapters about creating/uploading a repository.
9. `LAB_APP_SPEC.md` — a copy of this versioned family standard; `NEW_LAB_BRIEF.md` — the concrete assumptions/choices and subject-specific rules used for the generated Lab.

All referenced assets must exist. Do not generate dead links, dummy buttons, placeholder exercises, unreachable routes or calls to unsupported backend services. Keep legal source files out of the training JSON structure if doing so would break the loader.

### 17.3 Content-generation rules for the first release

- Default to approximately **6–8 meaningful topics**, with a clear **Schulstoff/Basis** subset and a broader **Alle** set. For smaller subjects, use fewer real topics rather than invented filler.
- Each concept receives a German **quick explanation, how-to/recognition guidance, when/why to use it, one worked example and a common mistake/contrast** when relevant.
- Seed **at least one correct, substantive practice item per topic × difficulty combination offered**; two or more per combination is better for randomized rounds. Applied cases may have different coverage, but **do not offer an empty difficulty/topic pair without telling the learner**. Generate original case feedback in German.
- Ensure lessons and explanations are pedagogically truthful, not just structurally valid. Numeric or scientific exercises must be checked computationally where possible. Any uncertain curriculum assumption goes in the subject brief.
- Store the content only in editable JSON, with stable IDs. The only hard-coded strings in `app.js` should be shared UI labels, error messages, file paths and generic interaction copy—not substantive school subject content.

### 17.4 Working-state behavior before delivering

The builder MUST implement and verify these examples:

- On page open: render navigation immediately, then fetch the JSON inventory and topic/exercise files; if loading fails, keep tabs accessible and show an actionable error.
- Preset buttons **Schulstoff/Basis (N)**, **Alle (M)** and **Reset** work in Test me, Lernstand and the Applied Lab, with visually and programmatically marked selected presets; Überblick offers the consistent school filter.
- **Easy / Medium / Hard / Difficult** controls are present in Test me and the Applied Lab and truly select different difficulty-tagged content.
- Students can attempt real problems, see correctness **plus the German explanation**, retry, and inspect results. Lernstand remembers ratings across in-page tab/filter switches but does not mistake self-ratings for measured mastery.
- Closing, navigating away or **reloading** the page resets **all** learner state; no persisted progress, saved answers, storage mechanisms, analytics, accounts or network-side submissions exist.
- New JSON items can be added in GitHub and appear when the site is refreshed/redeployed without changes to the JavaScript for the same exercise type.
- 320 px phones and desktop both show four reachable tabs and usable game controls; touch, mouse and keyboard interaction work without drag-only tasks.

### 17.5 Build, review and delivery requirements

The generator MUST:

1. Create all files on disk and validate JSON syntax/links/identifiers with its generated script.
2. Run local static serving and, where tooling allows, verify navigation, loading, presets, level switching, feedback, a wrong-answer path and reset-on-reload in a browser at mobile and desktop sizes. If live browser tests aren't possible, state exactly what was and wasn't tested.
3. Assemble a real `dist/` output via the documented build path; verify relative URLs and stamped assets, and the presence of the root and data licenses in `dist/`.
4. Provide a **downloadable complete repository ZIP** and the actual `README.md` and `NEW_LAB_BRIEF.md`; list any known limitations or manual reviewer actions (especially copyright-holder identification and pedagogical review).
5. **Never claim to have published to GitHub or enabled Pages** unless those actions were actually carried out. Creating the workflow is part of bootstrapping; activating GitHub repository settings remains an explicit owner action.

### 17.6 Short new-Lab prompt — copy and use verbatim

> **Create a new [SUBJECT] Lab named [LAB NAME] for students in German schools. Follow the attached `LAB_APP_SPEC.md` (v1.3) as an executable specification, including §17. Generate the complete, working GitHub Pages repository with the shared **Editorial Lab** geometric/typographic visual identity, all actual folders/files, original German-guided JSON learning content, four interactive tabs, four real difficulty levels, session-only progress with no persistence, runtime JSON loading, validation scripts, deployment workflow, and the dual-scope repository licensing (`data/` = CC BY-SA 4.0; application = All Rights Reserved). Make content age-appropriate and explanatory rather than rote. Derive and include a `NEW_LAB_BRIEF.md` using sensible documented assumptions. Produce a downloadable ZIP and README, run available tests, and clearly identify any remaining owner-only actions. Do not stop at a proposal or ask me to set up the folder structure myself.**

### 17.7 Shared standard versus unique subject — final check

**Shared:** **Editorial Lab** positioning and geometry-led visual identity (§4.0), wordmark structure, typography, color tokens, 4 tabs and purpose, mobile layout, accessibility, topic presets, 4 difficulties, German instructional voice, JSON-driven learning content, in-memory-only session, license boundaries, validation and GitHub Pages Actions.

**Unique:** Lab name, subject-specific abstract hero symbol/motif, subject map, groupings, teaching rules, German explanations, target-language examples, subject-specific skills, exercise mechanics, scoring details, misconceptions and applied-case storytelling.

The new Lab is successful when students recognize the environment **immediately** yet learn a genuinely different subject by doing meaningful new tasks.
