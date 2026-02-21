import * as assert from 'assert';

import * as vscode from 'vscode';

function normalizeEol(value: string): string {
	return value.replace(/\r\n/g, '\n');
}

function expectedMainHeader(rawTitle: string): string {
	const title = rawTitle.replace(/\s+/g, ' ').trim().toUpperCase();
	const leadingSpaces = 1;
	const trailingSpaces = 6;
	const innerWidth = leadingSpaces + title.length + trailingSpaces;
	const bar = '='.repeat(innerWidth);
	return [
		`/* ${bar} */`,
		`/* ${' '.repeat(leadingSpaces)}${title}${' '.repeat(trailingSpaces)} */`,
		`/* ${bar} */`,
		''
	].join('\n');
}

suite('Extension Test Suite', () => {
	test('makeSubheader on blank line inserts editable template and places cursor in title slot', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: '' });
		const editor = await vscode.window.showTextDocument(doc);

		editor.selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, 0));

		await vscode.commands.executeCommand('commentStyler.makeSubheader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, '/* ==  == */\n');
		assert.strictEqual(editor.selection.active.line, 0);
		assert.strictEqual(editor.selection.active.character, 6);
	});

	test('makeMainHeader on blank line inserts editable template and places cursor in title slot', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: '' });
		const editor = await vscode.window.showTextDocument(doc);

		editor.selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, 0));

		await vscode.commands.executeCommand('commentStyler.makeMainHeader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, expectedMainHeader(''));
		assert.strictEqual(editor.selection.active.line, 1);
		assert.strictEqual(editor.selection.active.character, 4);
	});

	test('makeSubheader uses current line when selection is empty', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: 'Components' });
		const editor = await vscode.window.showTextDocument(doc);

		editor.selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, 0));

		await vscode.commands.executeCommand('commentStyler.makeSubheader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, '/* == Components == */\n');
	});

	test('makeMainHeader uses current line when selection is empty', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: 'imports' });
		const editor = await vscode.window.showTextDocument(doc);

		editor.selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, 0));

		await vscode.commands.executeCommand('commentStyler.makeMainHeader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, expectedMainHeader('imports'));
	});

	test('makeSubheader strips comment markers from current line', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: '// External libraries' });
		const editor = await vscode.window.showTextDocument(doc);

		editor.selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, 0));

		await vscode.commands.executeCommand('commentStyler.makeSubheader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, '/* == External Libraries == */\n');
	});

	test('makeMainHeader replaces selected text with 3-line block', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: 'my first section' });
		const editor = await vscode.window.showTextDocument(doc);

		const selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, doc.lineAt(0).text.length));
		editor.selection = selection;

		await vscode.commands.executeCommand('commentStyler.makeMainHeader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, expectedMainHeader('my first section'));
	});

	test('makeSubheader replaces selected text with title-cased line', async () => {
		const doc = await vscode.workspace.openTextDocument({ content: 'build API status' });
		const editor = await vscode.window.showTextDocument(doc);

		const selection = new vscode.Selection(new vscode.Position(0, 0), new vscode.Position(0, doc.lineAt(0).text.length));
		editor.selection = selection;

		await vscode.commands.executeCommand('commentStyler.makeSubheader');

		const updated = normalizeEol(doc.getText());
		assert.strictEqual(updated, '/* == Build API Status == */\n');
	});
});
