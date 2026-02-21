# Comment Styler

Comment Styler is a small VS Code extension that quickly formats section comments.

## Features

- Main header command creates a 3-line block with `=` bars and an uppercase title.
- Subheader command creates a single-line block in title case.
- Works from either selected text or the current line.
- On a blank line, inserts an editable template and places the cursor in the title slot.

## Commands

- `Comment Styler: Make Main Header` (`commentStyler.makeMainHeader`)
- `Comment Styler: Make Subheader` (`commentStyler.makeSubheader`)

## Keybindings

- `Shift+Alt+X`: Main header
- `Alt+X`: Subheader

## Output Examples

Main header:

```txt
/* ============== */
/*  IMPORTS       */
/* ============== */
```

Subheader:

```txt
/* == External Libraries == */
```

## Behavior

- If text is selected, the selection is used as the title and replaced.
- If no text is selected, the current line is used as the title and replaced.
- If the current line is blank, an editable boundary is inserted and the cursor is placed where the title should be typed.
- Common comment wrappers are stripped from source text (for example `//`, `#`, `/*`, leading `*`, trailing `*/`).

## Requirements

No additional setup required.

## Release Notes

See CHANGELOG.md.
