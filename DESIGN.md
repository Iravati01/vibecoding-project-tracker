Vibecoding Project Tracker — Design

**Status:** Hackathon starter design doc · completed for `design-done`.

**Why this file exists.** This tracker is your tool. It should look like *your* tool — not a generic Kanban with default Tailwind blue. Twenty minutes of design decisions here will be visible on every screen for as long as you use this tracker.

**Who owns this.** You. Fill it in right after (or alongside) the PRD review in M2. Before you start M4 (`data-model`), this file should be filled in and the colors should already be in `tailwind.config.js`.

---

## 1. Mood / vibe

One sentence that captures the feeling the tracker should leave you with.

Calm, editorial, and structured so vibecoding sprints feel clear and intentional even late at night.

Two or three references that capture the vibe (links to dribbble shots, screenshots of apps you admire, Pinterest boards — anything visual):

- Linear-style clean command-bar clarity and crisp 1px borders
- Notion-inspired structured workspace blocks with generous whitespace
- Editorial Swiss grid / design-system boards with restrained color accents

Anti-references — what we are explicitly **not** trying to look like:

- Cluttered enterprise Jira boards with noisy neon badges, heavy drop shadows, or crowded toolbars

## 2. Color palette

These are the colors the build milestones will reference. Once chosen, paste the hex values into `tailwind.config.js` so you and your AI teammates can use Tailwind utility classes (e.g. `bg-brand-primary`, `border-due-warning`).

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#1E293B` | Header, "+" button, focus rings |
| `brand-accent` | `#0F766E` | Highlights, hover states, links |
| `surface-page` | `#F8F7F4` | Page background |
| `surface-card` | `#FFFFFF` | Card background |
| `text-primary` | `#18181B` | Body text |
| `text-muted` | `#64748B` | Captions, dates, counts |

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#0284C7` | Cards tagged `feature` (accent stripe + icon) |
| `type-bug` | `#E11D48` | Cards tagged `bug` (accent stripe + icon) |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#0D9488` | More than 2 days out |
| `due-warning` | `#D97706` | Less than 24 hours |
| `due-overdue` | `#DC2626` | Past due |
| `due-neutral` | `#94A3B8` | Done (overrides date) |

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | `Plus Jakarta Sans` | Clean, modern geometric letterforms with strong hierarchy at larger sizes. |
| Body | `Inter` | Highly legible at small sizes across dense task cards, forms, and lists. |
| Monospace (tags, badges, code) | `JetBrains Mono` | Distinct tabular characters that make IDs, timestamps, and prompt context easy to scan. |

Suggested sizes (override only if the design demands it):

- Page title: 24 px / semibold
- Section header: 16 px / semibold uppercase
- Card title: 14 px / medium
- Body: 14 px / regular
- Caption: 12 px / regular muted

## 4. Component principles

One short sentence per element. These set the tone for the build phase. The modal and the anchor board should both feel like they came from this doc, whichever AI teammate generated them.

- **Cards:** Crisp, light cards with a subtle 1px border and gentle hover elevation rather than heavy drop shadows.
- **Buttons:** Solid, high-contrast buttons with clear labels, comfortable padding, and `rounded-md` corners.
- **Modal:** Centered dialog (`max-w-lg`) over a dimmed dark backdrop (`bg-slate-900/50`) with clear field grouping and obvious save/close actions.
- **Empty states:** Calm dashed-border columns with encouraging, low-friction guidance.
- **Drag affordance (if used):** Clear status dropdown for reliable updates, paired with subtle visual feedback if dragging is added later.

## 5. Voice / microcopy

Three lines of microcopy that capture the tone of the product. Keep it short — these are the words a stressed user reads at 11pm.

| Where | Text |
|---|---|
| "+" button label | `+ New Task` |
| Empty column placeholder | `Nothing here yet — add a task to get moving.` |
| Toast after "Copy as Prompt Context" | `Context copied. Paste it into your AI chat.` |
| Confirm-delete message | `Delete this task permanently? This can't be undone.` |
| Handoff toast (M7 `task-owner`) | `Handed off to {name}.` |

## 6. Logo / wordmark

The tracker probably doesn't need a logo, but it does need a name and a wordmark style.

- **Product name:** `TrackIt`
- **Wordmark style:** Clean `TrackIt` wordmark in `Plus Jakarta Sans` semibold using `brand-primary` with a subtle `brand-accent` period or tag accent, no heavy emblem.

## 7. Out of scope (this hackathon)

To keep design tight, the following are explicitly not part of `design-done`:

- A dark mode toggle. Pick one mode and ship it.
- Multiple themes. One brand, applied consistently.
- Animations beyond a 200 ms fade on toast notifications.
- A custom icon set. Use [Lucide icons](https://lucide.dev) via Tailwind classes if you need any.

---

*DESIGN.md version: hackathon-starter v1*