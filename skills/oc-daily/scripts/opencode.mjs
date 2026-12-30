import { existsSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SESSIONS = "SELECT id, directory FROM session_v2 WHERE parent_id IS NULL AND time_updated >= ?";
// A `synthetic` message is a notice of OpenCode, such as the result of a subagent. It only tells that a new turn starts.
const ENTRIES = `SELECT time_created AS at, 'user' AS role, json_extract(data, '$.text') AS text, 0 AS position FROM session_message WHERE session_id = :id AND type = 'user'
	UNION ALL SELECT time_created, 'notice', '', 0 FROM session_message WHERE session_id = :id AND type = 'synthetic'
	UNION ALL SELECT m.time_created, 'assistant', json_extract(p.data, '$.text'), p.ordinal FROM session_part p JOIN session_message m ON m.id = p.message_id
		WHERE p.session_id = :id AND p.type = 'text' AND m.type = 'assistant'
	ORDER BY at, position`;

/** What a command of this harness writes as the request of the user. */
const DAILY_REQUEST = /^\s*Load the skill `oc-daily` and follow it\./;
const DAILY_NOTE = /^# Daily: /m;

/** Drops each turn of `/oc-daily`, and each later turn that writes the note again: neither one is work. */
function withoutDaily(entries) {
	// `rewrite` is where the turn of the last request starts, when a note came before it in the session.
	const kept = [];
	let ignored = false, noted = false, rewrite;
	for (const entry of entries) {
		if (entry.role !== "assistant") {
			ignored = entry.role === "user" && DAILY_REQUEST.test(entry.text);
			noted ||= ignored;
			rewrite = noted ? kept.length : undefined;
		} else if (noted && DAILY_NOTE.test(entry.text)) {
			if (!ignored) kept.length = rewrite;
			ignored = true;
		}
		if (!ignored && entry.role !== "notice") kept.push(entry);
	}
	return kept;
}

/** The OpenCode sessions with entries since `sinceMs`. `opencode session list` shows one project only, so this reads the database. */
export async function readOpenCode(path, sinceMs) {
	// Imported here, so a Node.js version with no SQLite loses this source and not the others.
	const { DatabaseSync } = await import("node:sqlite");
	// SQLite keeps the log beside the real file, not beside a link to it.
	const file = realpathSync(path), location = pathToFileURL(file);
	// With no write-ahead log nobody has the database open, and a normal open would leave two new files beside it.
	if (!existsSync(`${file}-wal`)) location.searchParams.set("immutable", "1");
	const database = new DatabaseSync(location, { readOnly: true, timeout: 1000 });
	try {
		const entries = database.prepare(ENTRIES);
		const sessions = database.prepare(SESSIONS).all(sinceMs).map(({ id, directory }) => ({ folder: directory, entries: entries.all({ id }) }));
		if (sessions.some((session) => session.entries.some((entry) => typeof entry.text !== "string"))) throw new Error("unknown format");
		return { sessions: sessions.map(({ folder, entries: all }) => ({ folder, entries: withoutDaily(all) })) };
	} finally { database.close(); }
}
