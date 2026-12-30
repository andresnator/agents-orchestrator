import { objectsOf, readEach, sessionFiles, textOf } from "./lines.mjs";

/** Claude Code writes the output of its own commands and its notices as user text that starts with one of these tags. */
const INJECTED = /^\s*(?:<(?:local-command-|command-name|task-notification|system-reminder|bash-)|\[Request interrupted)/;
const COMMAND = /^\s*<command-message>[\s\S]*?<command-name>([^<]*)<\/command-name>(?:\s*<command-args>([\s\S]*?)<\/command-args>)?/;
const PASTED = /<pasted_content[^>]*>[\s\S]*?(?:<\/pasted_content>|$)/g;

const isInjected = (item, text) => item.isMeta || item.isCompactSummary || item.promptSource === "system" || INJECTED.test(text);
const requestOf = (text) => text.replace(COMMAND, (_, name, args) => `${name} ${args ?? ""}`).replace(PASTED, "[pasted text]");

/** A prompt that the user typed while the agent worked: Claude Code saves it only as an attachment. */
const isQueuedPrompt = ({ type, attachment }) => type === "attachment" && attachment?.type === "queued_command" && attachment.commandMode === "prompt" && attachment.origin?.kind === "human" && !attachment.isMeta;

/** The sessions that the user ran in the terminal of Claude Code since `sinceMs`. A file with any other entry point repeats a session
 * of the program that called the SDK, Pi with Claude Bridge included. The first entry is not enough: some files mix both values. */
export async function readClaudeCode(root, sinceMs) {
	const files = await sessionFiles(root, sinceMs, ["subagents"]);
	let known = false;
	const found = await readEach(files, async (path) => {
		let folder;
		const entries = [];
		for await (const item of objectsOf(path)) {
			if (item.entrypoint) known = true;
			if (item.entrypoint && item.entrypoint !== "cli") return undefined;
			if (isQueuedPrompt(item)) entries.push({ at: Date.parse(item.timestamp), role: "user", text: requestOf(textOf(item.attachment.prompt)) });
			// Other types, such as `api-request-blob`, hold copies of the same messages.
			if ((item.type !== "user" && item.type !== "assistant") || item.isSidechain) continue;
			folder ??= item.cwd;
			const text = textOf(item.message?.content);
			if (item.type === "user" && isInjected(item, text)) continue;
			entries.push({ at: Date.parse(item.timestamp), role: item.type, text: item.type === "user" ? requestOf(text) : text });
		}
		return typeof folder === "string" ? { folder, entries } : undefined;
	});
	if (files.length && !known) throw new Error("unknown format");
	return found;
}
