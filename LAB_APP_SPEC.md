# Lab App — Shared Product, Design & Engineering Specification

> **Reusable reference for building a family of learning Labs**  
> Version: **1.0** · Reference application: **Tense Lab** (December 2026)  
> Status: **Product/design specification**, not an executable starter template  
> Primary audience: developers, designers and AI coding assistants building the next Lab

## 0. How to use this document

Put this file in the root of each new Lab repository as `LAB_APP_SPEC.md`. Supply it to whoever builds the next Lab, together with a short **New Lab Brief** (template in §15). The new implementation **MUST** follow the family-wide requirements marked **MUST** unless the brief explicitly documents an approved deviation.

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

**Primary users:** approximately 12–13-year-old students (German schools, beginning with grade 7). Other ages MAY be supported by changing learning content and language level without changing the product-family shell.

**Experience principles:**

1. **Understand → practise → assess → apply.** Each Lab helps students learn concepts, test recognition, calibrate confidence and apply knowledge in context.
2. **German explains; the subject supplies the exercises.** UI instructions, help and feedback default to plain German. Exercises use the language/notation appropriate to the topic (e.g. English sentences in Tense Lab).
3. **Cool, not cringe.** Editorial typography, restrained color, purposeful motion; avoid cartoon mascots, childish badges, confetti explosions, forced slang and nagging gamification.
4. **No punishment for mistakes.** Allow retries, reveal *why* something was wrong, and offer targeted practice.
5. **Works on phones first.** Tap interaction MUST be sufficient; drag-and-drop, hover or precise selection MUST NOT be the only way to play.
6. **No account and no retained progress.** All scores, answers, selections and self-assessment live in memory of the loaded page and reset on refresh/close.
7. **Content belongs in editable data files.** Adding a new exercise MUST NOT require modifying JavaScript for an existing exercise type.
8. **Static-first, dependable and inexpensive.** Vanilla HTML/CSS/JS and static JSON served by GitHub Pages; no backend needed for the community edition.

**Non-goals for the shared baseline:** authentication, leaderboards across people, cloud profiles, persistent progress, analytics/tracking, paid subscriptions, native apps, heavy frontend frameworks, and dependency-heavy builds. These require explicit product decisions and potentially different hosting.

---

## 2. Family identity and what changes between Labs

| Element | Same for all Labs | Per-Lab configuration |
| --- | --- | --- |
| Name and wordmark | Wordmark structure, typography, mark treatment | `Tense Lab`, `Geo Lab`, `Math Lab`, etc.; initial/lettermark |
| Layout and visual system | Shell, whitespace, color tokens, components, navigation behavior | Hero illustration/text; subject accent use |
| Main navigation | Four **conceptual roles**, button/tabs, mobile behavior, selected state | Fourth tab label and optionally explanatory page headings |
| Learning flow | Overview → recognition practice → self-check → contextual Lab | The subject's teaching rules and exercise mechanics |
| Topic selector | Same preset/button styling and active-state behavior | `Basis (N)`/`Schulstoff (N)`, `Alle (M)`, `Reset`; actual counts/topics |
| Difficulty | Easy, Medium, Hard, Difficult | Meaning and content of each level |
| Feedback | Immediate, specific, non-shaming, retryable | Correctness rules and explanations |
| UI language | German-first, compact English micro-headlines permitted | Technical subject terminology |
| Content | JSON loading, validation and clear IDs | Data schemas and content themselves |
| Hosting | GitHub Pages via Actions, static `dist/` | Repository name, page metadata, workflow display name |
| Legal/privacy | Clear content-versus-code license scope; no session retention | Owner/license notices; third-party materials |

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

**Design direction:** lightweight editorial study journal × clean contemporary web app. Subtle paper/off-white background, bold display typography, tidy bordered panels, purposeful subject colors and restrained highlights. Do not copy the subject-specific teacher handout literally; adapt its *information clarity*.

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
- Each card communicates at a glance: **what it is**, **when/why to use it**, **core rule/formula**, and **one example** when sensible.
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

---

## 7. Difficulty, scoring and pedagogy

Keep the visible level names: **Easy / Medium / Hard / Difficult**. Their meaning is subject-specific, but SHOULD follow increasing cognitive demand:

| Level | Suggested learning demand |
| --- | --- |
| Easy | Recognition, limited options, one clear concept and obvious clues |
| Medium | Apply rule in context; more plausible distractors or an intermediate step |
| Hard | Multi-step context, compare similar concepts, fewer obvious clues |
| Difficult | Independent application/typed answer, larger context, justify reasoning |

Avoid changing difficulty merely by making language harder or trick questions less fair. Display what level changes before a round begins. Keep random selection **balanced across selected topics** so one topic does not dominate because its JSON file has more examples. Don't imply point totals are comparable across different exercise types unless the scoring models actually match.

**Feedback template:** “Deine Antwort → richtige/stronger answer → decisive clue/rule → why the alternative was wrong → try again or continue.” Offer an optional short German explanation first, with more detail on request.

---

## 8. Data-driven content contract

### 8.1 Design rules

- Store subject content as **UTF-8 JSON** under `data/` and load with `fetch()` on startup.
- Maintain stable, human-readable topic and exercise IDs; references between files MUST validate.
- Content must be editable by contributors without coding knowledge. Document each JSON schema and at least one fully valid example in the Lab README.
- Split **subject definitions** from **exercise banks**, so a concept can be explained in one place and reused across multiple activities.
- Include `difficulty`, `topicId`/equivalent, correct-answer key, feedback/explanation, and stable ID as needed for every graded exercise.
- Validate JSON **structure and referential integrity in CI**. Human educational review is still required: a valid JSON case can be misleading or wrong.
- Never run untrusted content as executable HTML or JS. Escape text when rendering it. Do not use `innerHTML` with unescaped user/content strings.
- For multilingual content, start with `*_de` fields or locale dictionaries; avoid scattering translated copy through JavaScript.
- Asset paths must be **relative**, so project Pages URLs like `/my-lab/` work.

### 8.2 Actual Tense Lab content files (reference, not mandatory schema)

| File | Actual function |
| --- | --- |
| `data/tenses.json` | 13 tense definitions, rules, examples, school flags and self-check explanations |
| `data/cards.json` | 156 sorting sentences with tense ID, difficulty and optional verb focus |
| `data/sentence-lab.json` | 104 contextual cases with segmented clues, accepted form, options, reasons, hints and explanations |

**Do not carry over English-grammar-specific schema fields** such as `era`, `track`, `correctForm` or `signal` into a science/history/math Lab unless they truly fit. Use a new subject schema and update the validator. Preserve the **data first, validation first** architectural principle.

### 8.3 Example *generic* content schema for a future Lab (proposal, not Tense Lab's existing schema)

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

### 8.4 Small content checklist

Each published case should pass: valid ID, selected topic exists, valid difficulty, nonempty instructions, one clear intended solution or explicit multi-answer policy, plausible distractors, usable hint, explanation in German, no copied third-party worksheet passages without rights, accessible interactive fragments, no personal data.

---

## 9. Reference project structure

The **current Tense Lab** uses a small static architecture. Start future Labs with a comparable tree:

```text
my-next-lab/
├── index.html                     # Semantic shell, navigation, four sections, dialogs
├── README.md                      # User-facing documentation for this Lab
├── LAB_APP_SPEC.md                # This family-wide specification
├── LICENSING.md                   # Explicit legal scope when applicable
├── assets/
│   ├── style.css                  # Shared tokens, layout, responsive rules, component styling
│   └── app.js                     # UI, navigation, state, content loading, activities
├── data/
│   ├── LICENSE                    # CC BY-SA 4.0 if these are creator-owned open materials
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
- State in JS memory (`Set`, objects, arrays) and `fetch()` for local JSON. No cookies, `localStorage`, `sessionStorage`, IndexedDB or external analytics.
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
- Reference Tense Lab loads its JSON with `fetch(relativePath, { cache: 'no-store' })`; maintain equivalent freshness behavior for editable learning data.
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

**Licensing scope, based on the current Tense Lab licensing direction:**

- Creator-owned **educational content in `data/`**: intended under **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**, with `data/LICENSE` and an explicit repository notice. Confirm rights before licensing individual files.
- **Application code, styles and original app assets**: currently **All Rights Reserved** in Tense Lab, pending a separately decided community/commercial license. **Do not automatically add MIT, GPL, PolyForm or any other software license to a new Lab.**
- Avoid treating a general CC license as a license to the whole software repository; document the boundary explicitly. Respect third-party licenses and do not republish a teacher's worksheet without permission.
- This document specifies the intended repository policy; it is **not legal advice** or a substitute for the actual license texts.

---

## 12. Quality assurance and acceptance criteria

A new Lab is ready to ship when these acceptance checks pass:

### 12.1 Design and responsive

- [ ] Wordmark + topbar matches Lab family design tokens.
- [ ] Four primary tabs follow the shared roles, **without numeric prefixes**.
- [ ] All four tabs remain reachable at 320 px; mobile displays them in a 2 × 2 grid.
- [ ] Active tab and preset selections are clearly and accessibly highlighted.
- [ ] Page layout remains usable at 320, 375, 430, 768, 1024 and 1440 px; no unintended horizontal scrolling.
- [ ] All interactive controls work on touch, mouse and keyboard; focus is visible.
- [ ] Reduced motion, dialog closing, error messages and adequate contrast checked.

### 12.2 Learning experience

- [ ] Overview has understandable quick summaries and detailed explanations.
- [ ] Practice draws from user-selected topics and four difficulty levels.
- [ ] Self-check has meaningful topic-specific skill dimensions and a reveal-answer mini-check.
- [ ] Applied Lab offers real decisions, feedback with reasoning and retry.
- [ ] Incorrect answers clearly explain why, not just red/green states.
- [ ] Topic presets share labels, visual style and `Reset` behavior.
- [ ] Reset does not wipe self-assessment marks; separate clear action asks confirmation.
- [ ] Empty selections, missing exercises and insufficient content have humane UI states.

### 12.3 Technical, privacy and publication

- [ ] All subject-specific text/exercises are in version-controlled JSON or documented configuration.
- [ ] Validator passes valid fixtures and rejects malformed/unknown references.
- [ ] Page navigation works even when JSON loading fails.
- [ ] Browser refresh resets the whole session; no local/session storage or tracking.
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
7. Reload: progress must be gone and initial defaults restored.
8. Introduce a malformed JSON fixture in CI: build must fail before deployment.
9. Inspect browser console and narrow screen: no script errors or clipped fourth tab.

---

## 13. Design decision log (ADRs)

These record **why** the shared standard exists, so future work does not accidentally undo deliberate decisions.

| ID | Decision | Rationale / trade-off |
| --- | --- | --- |
| ADR-01 | Vanilla JS + static JSON + GitHub Pages | Low complexity, small hosting footprint, easy GitHub editing; no server-side premium features in baseline |
| ADR-02 | German-first UX, subject-specific exercise language | Reduces reading friction for German learners while keeping authentic subject tasks |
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

---

## 14. Building a new Lab: implementation order

1. **Write a New Lab Brief** using §15: topic, age, curriculum, core concepts, unique challenges.
2. **Inventory subject content**: concepts, prerequisite graph, examples, misconceptions, level definitions, sources/rights.
3. **Keep the Lab shell**: replace name/lettermark, meta description, footer subject label and hero copy; preserve the design tokens, nav and responsive behavior.
4. **Implement topic data** and the overview. Don't embed topic facts inside UI functions.
5. **Implement practice mechanics** appropriate to the subject and four level definitions.
6. **Define the self-check skills** relevant to this subject, retaining the shared rating UX.
7. **Design the contextual Lab** around the subject's distinctive cognitive task—not a copy of Satzlabor if clues/verb forms don't apply.
8. **Create JSON schemas, seed examples and validator**. Include representative content for every supported topic and level.
9. **Wire a single-page session state model**, accessible input controls, retries, modal explanations and errors.
10. **Adopt the exact GitHub Actions pattern** from §10; run automated and manual smoke tests from §12.
11. **Confirm content rights, licenses, and privacy assertions**, then deploy.
12. **Review with actual students**; keep changes to shared UX consistent across the Lab family.

---

## 15. New Lab Brief — fill in when starting the next project

Copy this block into a new message or `NEW_LAB_BRIEF.md` alongside this spec.

```markdown
# New Lab Brief

Reference specification: LAB_APP_SPEC.md v1.0

Lab name:
One-sentence subject description:
Audience (age, class, country, language):
Main curriculum / exam objectives:
Primary interface language: German
Exercise/content language:

Concepts/topics to teach (IDs and labels):
Core/school preset topics:
All additional topics:

Überblick — preferred visual structure (grid/map/timeline/etc.):
Test me — what must a student recognize or match?:
Lernstand — which 4–7 skills should students self-assess?:
Applied Lab tab label:
Applied Lab — what decisions/evidence/problem-solving does a case require?:
Difficulty definitions for Easy / Medium / Hard / Difficult:

Seed content needed per topic and difficulty:
Content sources and copyright status:
Data files / content schema preferences:
Known misconceptions or ambiguous cases to avoid:

Lab-specific accent/illustration (optional; keep shared base design):
Any approved deviations from LAB_APP_SPEC.md:
Repository name:
Planned public/private status and licensing scope:

Acceptance: shared UX + accessibility + privacy + GitHub Pages pipeline from LAB_APP_SPEC.md.
```

### Copy/paste instruction for an AI builder

> **Build a new educational Lab using `LAB_APP_SPEC.md` as the authoritative product/design/engineering reference and the accompanying New Lab Brief as the subject-specific source of truth. Preserve the four navigation roles, Lab family visual tokens, mobile 2 × 2 navigation, unified presets, session-only state, accessible tap-first games, JSON-driven content and GitHub Pages validate/deploy workflow. Replace all Tense Lab-specific grammar content, IDs, challenge logic and label counts. Provide working source files, content validation, a README, sample data, and a deployable static site. If there is a conflict, keep the family invariant unless the brief explicitly records a deviation.**

---

## 16. Reference and evolution

**Source used to define this standard:** the current Tense Lab archive `tense-lab-unified-tense-presets.zip` in the project conversation, specifically `index.html`, `assets/style.css`, `assets/app.js`, `data/*.json`, `scripts/*.py`, `.github/workflows/deploy.yml`, and the project README.

**Official external reference:** [GitHub Pages — configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

**Maintenance rule:** update this file deliberately when a *family-wide* component or behavior changes (e.g. a new navigation pattern), bump the spec version, and record a new ADR. Subject-specific changes should stay in the individual Lab's README/brief/data, not inflate the shared specification.

**Success condition:** A learner switching from Tense Lab to another Lab instantly recognizes the layout, navigation, selection controls, feedback, self-check, privacy expectations and basic interactions—even though the content and applied challenge are entirely new.
