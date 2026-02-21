import * as vscode from "vscode";

function cleanTitle(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function stripCommentMarkers(input: string): string {
  let value = input.trim();
  value = value.replace(/^\/\*+\s*/, "");
  value = value.replace(/^\/\/\s*/, "");
  value = value.replace(/^#\s*/, "");
  value = value.replace(/^\*+\s*/, "");
  value = value.replace(/\s*\*\/$/, "");
  return cleanTitle(value);
}

function toUpperTitle(input: string): string {
  return cleanTitle(input).toUpperCase();
}

// Simple Title Case:
// - trims + collapses whitespace
// - lowercases normal words then capitalizes first letter
// - preserves ALL-CAPS words (e.g. "API", "HTML")
function toTitleCase(input: string): string {
  const t = cleanTitle(input);
  if (!t) {
    return t;
  }

  return t
    .split(" ")
    .map((word) => {
      if (!word) {
        return word;
      }
      if (/^[A-Z0-9]+$/.test(word)) {
        return word;
      }
      const lower = word.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

async function getTitleFromSelectionOrPrompt(
  editor: vscode.TextEditor,
  prompt: string
): Promise<{ title?: string; replaceRange?: vscode.Range }> {
  const selection = editor.selection;
  const hasSelection = !selection.isEmpty;
  const replaceRange = hasSelection ? selection : editor.document.lineAt(selection.active.line).range;
  const sourceText = editor.document.getText(replaceRange);
  const cleaned = stripCommentMarkers(sourceText);

  if (cleaned) {
    return { title: cleaned, replaceRange };
  }

  const input = await vscode.window.showInputBox({
    prompt,
    placeHolder: "Type a title…",
  });

  const finalTitle = input ? stripCommentMarkers(input) : "";
  return { title: finalTitle || undefined, replaceRange };
}

function getTitleFromSelectionOrLine(editor: vscode.TextEditor): {
  title?: string;
  replaceRange: vscode.Range;
  hasSelection: boolean;
  isSourceBlank: boolean;
} {
  const selection = editor.selection;
  const hasSelection = !selection.isEmpty;
  const replaceRange = hasSelection ? selection : editor.document.lineAt(selection.active.line).range;
  const sourceText = editor.document.getText(replaceRange);
  const stripped = stripCommentMarkers(sourceText);
  const isSourceBlank = cleanTitle(sourceText).length === 0;
  return {
    title: stripped || undefined,
    replaceRange,
    hasSelection,
    isSourceBlank,
  };
}

function buildMainHeaderBlock(rawTitle: string): string {
  const title = toUpperTitle(rawTitle);

  // requirements:
  // - 1 space before title
  // - 6 spaces after title
  const leadingSpaces = 1;
  const trailingSpaces = 6;

  const innerWidth = leadingSpaces + title.length + trailingSpaces;
  const bar = "=".repeat(innerWidth);

  const line1 = `/* ${bar} */`;
  const line2 = `/* ${" ".repeat(leadingSpaces)}${title}${" ".repeat(trailingSpaces)} */`;
  const line3 = `/* ${bar} */`;

  return [line1, line2, line3].join("\n");
}

function buildSubheaderLine(rawTitle: string): string {
  const title = toTitleCase(rawTitle);
  return `/* == ${title} == */`;
}

async function replaceRangeOrInsert(
  editor: vscode.TextEditor,
  text: string,
  replaceRange?: vscode.Range,
  cursorOffset?: { line: number; character: number }
) {
  const selectionStart = editor.selection.start;

  await editor.edit((eb) => {
    if (replaceRange) {
      eb.replace(replaceRange, text);
    } else {
      eb.insert(selectionStart, text);
    }
  });

  const targetStart = replaceRange ? replaceRange.start : selectionStart;
  const endPos = cursorOffset
    ? targetStart.translate(cursorOffset.line, cursorOffset.character)
    : targetStart.translate(0, text.length);
  editor.selection = new vscode.Selection(endPos, endPos);
}

function buildMainHeaderTemplate(): { text: string; cursorOffset: { line: number; character: number } } {
  const text = buildMainHeaderBlock("") + "\n";
  return {
    text,
    cursorOffset: { line: 1, character: 4 },
  };
}

function buildSubheaderTemplate(): { text: string; cursorOffset: { line: number; character: number } } {
  return {
    text: "/* ==  == */\n",
    cursorOffset: { line: 0, character: 6 },
  };
}

export function activate(context: vscode.ExtensionContext) {
  // MAIN HEADER (3-line block)
  context.subscriptions.push(
    vscode.commands.registerCommand("commentStyler.makeMainHeader", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }

      const fromEditor = getTitleFromSelectionOrLine(editor);
      if (fromEditor.title) {
        const block = buildMainHeaderBlock(fromEditor.title);
        await replaceRangeOrInsert(editor, block + "\n", fromEditor.replaceRange);
        return;
      }

      if (!fromEditor.hasSelection && fromEditor.isSourceBlank) {
        const template = buildMainHeaderTemplate();
        await replaceRangeOrInsert(editor, template.text, fromEditor.replaceRange, template.cursorOffset);
        return;
      }

      const prompted = await getTitleFromSelectionOrPrompt(editor, "Main header title");
      if (!prompted.title) {
        return;
      }

      const block = buildMainHeaderBlock(prompted.title);
      await replaceRangeOrInsert(editor, block + "\n", prompted.replaceRange);
    })
  );

  // SUBHEADER (single line)
  context.subscriptions.push(
    vscode.commands.registerCommand("commentStyler.makeSubheader", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }

      const fromEditor = getTitleFromSelectionOrLine(editor);
      if (fromEditor.title) {
        const line = buildSubheaderLine(fromEditor.title);
        await replaceRangeOrInsert(editor, line + "\n", fromEditor.replaceRange);
        return;
      }

      if (!fromEditor.hasSelection && fromEditor.isSourceBlank) {
        const template = buildSubheaderTemplate();
        await replaceRangeOrInsert(editor, template.text, fromEditor.replaceRange, template.cursorOffset);
        return;
      }

      const prompted = await getTitleFromSelectionOrPrompt(editor, "Subheader title");
      if (!prompted.title) {
        return;
      }

      const line = buildSubheaderLine(prompted.title);
      await replaceRangeOrInsert(editor, line + "\n", prompted.replaceRange);
    })
  );
}

export function deactivate() {}