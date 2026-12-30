import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";

/** The `.jsonl` files under `root` that changed since `sinceMs`, without the folders named in `skip`. A missing root has no files. */
export async function sessionFiles(root, sinceMs, skip = []) {
	const items = await readdir(root, { withFileTypes: true, recursive: true }).catch((error) => {
		if (error.code === "ENOENT") return [];
		throw error;
	});
	const paths = items.filter((item) => item.isFile() && item.name.endsWith(".jsonl"))
		.map((item) => join(item.parentPath, item.name))
		.filter((path) => !path.slice(root.length).split("/").some((part) => skip.includes(part)));
	// A file can go away after the listing.
	const changed = await Promise.all(paths.map((path) => stat(path).then((found) => found.mtimeMs >= sinceMs, () => false)));
	return paths.filter((_, index) => changed[index]);
}

/** Reads each file with `readOne`, which gives a session or undefined. `incomplete` tells that at least one file could not be read. */
export async function readEach(files, readOne) {
	const sessions = [];
	let incomplete = false;
	for (const path of files) {
		try {
			const session = await readOne(path);
			if (session) sessions.push(session);
		} catch (error) { if (error.code !== "ENOENT") incomplete = true; }
	}
	return { sessions, incomplete };
}

/** Each JSON object of a file. A line that is not JSON is skipped: a session in use can end in half a line. */
export async function* objectsOf(path) {
	const input = createReadStream(path, "utf8");
	try {
		for await (const line of createInterface({ input, crlfDelay: Infinity })) {
			let value;
			try { value = JSON.parse(line); } catch { continue; }
			if (value && typeof value === "object") yield value;
		}
	} finally { input.destroy(); } // A reader can stop before the end.
}

/** The text blocks of a message. Thinking, tool calls and tool results have other types, so they never come out. */
export const textOf = (content) => typeof content === "string" ? content
	: Array.isArray(content) ? content.filter((block) => block?.type === "text" && typeof block.text === "string").map((block) => block.text).join("\n") : "";
