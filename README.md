# Update Overdue Tasks

An Obsidian plugin that moves overdue task due dates forward to today.

Scans every markdown file in your vault for incomplete task lines (`- [ ]` or `* [ ]`), finds any `YYYY-MM-DD` date on those lines that is earlier than today, and rewrites it to today's date.

## Use case

If you use daily notes, periodic notes, or scatter due dates across your vault, overdue items pile up in the past. This plugin is a one-command sweep to pull all those forward so you see them on today's note / your active task view.

## What it does

- Iterates every `.md` file in your vault
- For each **incomplete** task line, finds dates matching `YYYY-MM-DD`
- If the date is earlier than today, replaces it with today's date
- Leaves completed tasks (`- [x]`) alone
- Shows a notice with the count of files updated

## What it doesn't do

- Does not touch completed tasks
- Does not touch non-task lines
- Does not understand date formats other than `YYYY-MM-DD` (no `MM/DD/YYYY`, no Dataview `[due:: ...]` parsing, no Tasks-plugin emoji dates)
- Does not confirm before running — run it intentionally

## Usage

1. Open the Command Palette (Cmd/Ctrl-P)
2. Run **Move Overdue Tasks to Today**

Optionally bind a hotkey via Settings → Hotkeys.

## Example

Before (today is 2026-04-22):

```markdown
- [ ] Pay electric bill 2026-04-15
- [ ] Reply to Sarah 2026-03-30
- [x] Ship Q1 report 2026-03-28
- [ ] Weekly review 2026-04-26
```

After:

```markdown
- [ ] Pay electric bill 2026-04-22
- [ ] Reply to Sarah 2026-04-22
- [x] Ship Q1 report 2026-03-28
- [ ] Weekly review 2026-04-26
```

The completed task keeps its original date. The future-dated task is untouched.

## Installation

### Via BRAT (recommended while plugin is not in the community directory)

1. Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin from the Community Plugins directory
2. In BRAT settings, click **Add Beta Plugin**
3. Enter: `ajaykumarkannan/obsidian-update-overdue-tasks`
4. Enable **Update Overdue Tasks** in Community Plugins

BRAT will keep the plugin up to date with tagged GitHub releases.

### Manual

1. Download `main.js`, `manifest.json` from the [latest release](https://github.com/ajaykumarkannan/obsidian-update-overdue-tasks/releases)
2. Place them in `YourVault/.obsidian/plugins/update-overdue-tasks/`
3. Reload Obsidian and enable the plugin in Community Plugins

## Warnings

- **This plugin modifies files across your entire vault.** There is no confirmation step and no undo beyond your vault's own file history / Git / Obsidian Sync version history.
- Run it after you have committed or synced recent changes.
- The regex matches any `YYYY-MM-DD` on a task line, including non-due-date fields like `[created:: 2024-01-01]`. If you use such fields inline on task lines, this plugin is not safe for you.

## Development

```bash
npm install
npm run dev   # watch mode
npm run build # production build
```

Releases are built automatically via GitHub Actions when you push a tag matching `x.y.z`.

## License

MIT
