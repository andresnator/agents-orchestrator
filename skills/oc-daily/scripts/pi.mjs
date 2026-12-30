import { objectsOf, readEach, sessionFiles, textOf } from "./lines.mjs";

/** The custom message that starts the turn of `/daily` in `pi-orchestraitor`. */
export const DAILY_MESSAGE = "orchestraitor-daily";
const DAILY_NOTE = /^# Daily: /m;
const SKILL_BLOCKS = /^(?:<skill name="[^"]+"[^>]*>\n[\s\S]*?\n<\/skill>\s*)+/;
const SKILL_NAME = /^<skill name="([^"]+)"/gm;
const shortSkills = (text) => text.replace(SKILL_BLOCKS, (blocks) => [...blocks.matchAll(SKILL_NAME)].map(([, name]) => `/skill:${name} `).join(""));

async function readSession(path) {
	// `rewrite` is where the turn of the last request starts, when a note came before it in the session.
	let folder, ignored = false, noted = false, rewrite;
	const entries = [];
	for await (const item of objectsOf(path)) {
		if (item.type === "session") folder = item.cwd;
		if (item.type === "custom_message") {
			ignored = item.customType === DAILY_MESSAGE;
			if (ignored) { noted = true; rewrite = undefined; }
		}
		const role = item.type === "message" ? item.message?.role : undefined;
		if (role === "user") { ignored = false; rewrite = noted ? entries.length : undefined; }
		if (ignored || (role !== "user" && role !== "assistant")) continue;
		const text = textOf(item.message.content);
		if (role === "assistant" && noted && DAILY_NOTE.test(text)) {
			// The user asked to change the note: that turn is not work either.
			entries.length = rewrite ?? entries.length;
			ignored = true;
			continue;
		}
		entries.push({ at: Date.parse(item.timestamp), role, text: shortSkills(text) });
	}
	return typeof folder === "string" ? { folder, entries } : undefined;
}

/** The Pi sessions with entries since `sinceMs`: `{ sessions: [{ folder, entries: [{ at, role, text }] }], incomplete }`. */
export async function readPi(root, sinceMs) {
	const files = await sessionFiles(root, sinceMs), found = await readEach(files, readSession);
	if (files.length && !found.sessions.length) throw new Error("unknown format");
	return found;
}
