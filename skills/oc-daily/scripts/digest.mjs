import { access } from "node:fs/promises";
import { stripVTControlCharacters } from "node:util";
import { redactSecrets } from "./redact.mjs";
import { readClaudeCode } from "./claude-code.mjs";
import { readGitHub } from "./github.mjs";
import { readGitLab } from "./gitlab.mjs";
import { readOpenCode } from "./opencode.mjs";
import { readPi } from "./pi.mjs";
import { isWorkFolder, projectOf } from "./projects.mjs";

const WINDOW_DAYS = 14;
/** Characters. `scanned` is the longest text that the filter of secrets reads. `total` holds the digest, without the instructions. */
export const LIMITS = { scanned: 4000, request: 300, answer: 1200, title: 120, session: 200, changes: 1500, project: 6000, total: 30_000 };

const startOfDay = (date, days = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days).getTime();
const cut = (text, limit) => text.length > limit ? `${text.slice(0, Math.max(0, limit - 1))}…` : text;

/** One safe line. The filter runs before the final cut, and a word that the first cut breaks goes away: half a token has no known form. */
function safeLine(value, limit) {
	const text = stripVTControlCharacters(String(value ?? ""));
	const scanned = text.length > LIMITS.scanned ? text.slice(0, LIMITS.scanned).replace(/\S*$/, "").trim() || "[text with no spaces]" : text;
	return cut(redactSecrets(scanned).replace(/[\p{Cc}\s]+/gu, " ").trim(), limit);
}

/** Only a missing path means "not installed": any other error is a source that cannot be read, and its reader says so. */
const isInstalled = (path) => access(path).then(() => true, (error) => error.code !== "ENOENT");

async function readSources(paths, sinceMs, temporary) {
	const readers = [["Pi", paths.pi, readPi], ["Claude Code", paths.claudeCode, readClaudeCode], ["OpenCode", paths.openCode, readOpenCode]];
	const sources = await Promise.all(readers.map(async ([label, path, read]) => {
		if (!await isInstalled(path)) return undefined;
		try {
			const { sessions, incomplete } = await read(path, sinceMs);
			return { label, incomplete, sessions: sessions.filter((session) => isWorkFolder(session.folder, temporary)) };
		}
		catch { return { label, sessions: [], failed: true }; }
	}));
	return sources.filter(Boolean);
}

/** The start of the last day before today with a request of the user. */
function lastWorkDay(sources, now) {
	const today = startOfDay(now);
	const entries = sources.flatMap((source) => source.sessions).flatMap((session) => session.entries);
	const last = entries.filter(({ at, role, text }) => role === "user" && text.trim() && at < today).reduce((latest, { at }) => Math.max(latest, at), 0);
	return last >= startOfDay(now, -WINDOW_DAYS) ? startOfDay(new Date(last)) : undefined;
}

/** The requests and the last answer of a session in the day. A fork copies entries, so `seen` drops the ones that another session gave. */
function sessionOfDay({ folder, entries }, label, start, end, seen) {
	const own = entries.filter(({ at, role, text }) => {
		const key = `${at} ${role} ${text}`;
		if (!(at >= start && at < end) || !text.trim() || seen.has(key)) return false;
		return seen.add(key);
	});
	const requests = own.filter((entry) => entry.role === "user");
	return requests.length ? { folder, label, at: requests[0].at, requests: requests.map((entry) => entry.text), answer: own.findLast((entry) => entry.role === "assistant")?.text } : undefined;
}

/** A program that is not installed gives nothing. One that is installed and fails says so. */
async function readHosts(exec, start, end) {
	const read = async (label, reader) => {
		try { return await reader(exec, start, end); }
		catch (error) { return error.code === "ENOENT" ? [] : [{ label, failed: true }]; }
	};
	return (await Promise.all([read("GitHub", readGitHub), read("GitLab", readGitLab)])).flat();
}

/** A pull request that two accounts of one host changed is one; the same name in two hosts is two. */
const changeKey = ({ host, repository, number }) => `${host} ${repository}#${number}`;

/** One line for each pull request, with all that the user did in it. */
function changeLines(changes) {
	const byChange = new Map();
	for (const change of changes.toSorted((a, b) => a.at - b.at)) {
		const key = changeKey(change);
		const known = byChange.get(key) ?? { number: change.number, title: change.title, actions: new Set() };
		byChange.set(key, known);
		known.title ??= change.title;
		known.actions.add(change.action);
	}
	return [...byChange.values()].map(({ number, title, actions }) => `- #${number} ${title ? safeLine(title, LIMITS.title) : "(no title)"} (${[...actions].join(", ")})`);
}

/** The lines that fit in `limit`, and a last line for the ones that do not. */
function fit(lines, limit, missing) {
	const kept = [], reserve = missing(lines.length).length + 1;
	let left = limit;
	for (const [index, line] of lines.entries()) {
		const isLast = index === lines.length - 1;
		if (line.length + 1 > left - (isLast ? 0 : reserve)) return [...kept, missing(lines.length - index)];
		kept.push(line);
		left -= line.length + 1;
	}
	return kept;
}

function sessionBlock({ label, requests, answer }, limit) {
	const head = `### ${label}`;
	const last = answer ? `Final answer: ${safeLine(answer, Math.min(LIMITS.answer, Math.floor(limit / 2)))}` : "Final answer: none";
	const lines = requests.map((request) => `- Request: ${safeLine(request, Math.min(LIMITS.request, Math.floor(limit / 3)))}`);
	return [head, ...fit(lines, limit - head.length - last.length - 3, (count) => `- ${count} more requests are not shown`), last].join("\n");
}

function projectBlock({ name, sessions, changes }, limit) {
	const blocks = [`## ${name}`];
	if (changes.length) blocks.push(["### Pull requests", ...fit(changeLines(changes), Math.min(LIMITS.changes, Math.floor(limit / 3)), (count) => `- ${count} more pull requests are not shown`)].join("\n"));
	const room = Math.floor((limit - blocks.join("\n").length - 50) / LIMITS.session), shown = room > 0 ? sessions.slice(-room) : [];
	if (shown.length < sessions.length) blocks.push(`- ${sessions.length - shown.length} earlier sessions are not shown`);
	let left = limit - blocks.join("\n").length;
	for (const [index, session] of shown.entries()) {
		// A short session leaves its part to the next ones.
		const block = sessionBlock(session, Math.floor(left / (shown.length - index)) - 1);
		blocks.push(block);
		left -= block.length + 1;
	}
	return blocks.join("\n");
}

async function groupByProject(sessions, changes) {
	const projects = new Map(), names = new Map();
	const project = (name) => {
		const key = name.toLowerCase();
		if (!projects.has(key)) projects.set(key, { name: safeLine(name, LIMITS.title), sessions: [], changes: [] });
		return projects.get(key);
	};
	for (const session of sessions.toSorted((a, b) => a.at - b.at)) {
		if (!names.has(session.folder)) names.set(session.folder, await projectOf(session.folder));
		project(names.get(session.folder)).sessions.push(session);
	}
	for (const change of changes) project(change.repository.split("/").at(-1)).changes.push(change);
	return [...projects.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const amount = (count, one, many) => count ? `${count} ${count === 1 ? one : many}` : `sin ${many}`;
function sourceLine(sources, hosts, counts) {
	const state = ({ label, failed, incomplete }, given) => `${label}: ${failed ? "no se pudo leer" : given() + (incomplete ? " (incompleto)" : "")}`;
	const sessions = sources.map((source) => state(source, () => amount(counts.get(source.label) ?? 0, "sesión", "sesiones")));
	const requests = hosts.map((host) => state(host, () => amount(new Set(host.changes.map(changeKey)).size, "PR", "PR")));
	return `Fuentes: ${[...sessions, ...requests].join(" · ")}`;
}

/** Reads the last day with work and gives `{ message, digest, sources }`, or `{ notice }` when there is nothing to tell. It writes nothing. */
export async function prepareDaily({ now = new Date(), paths, exec, temporary }) {
	const sources = await readSources(paths, startOfDay(now, -WINDOW_DAYS), temporary);
	if (!sources.length) return { notice: "No sessions to read: OpenCode, Claude Code and Pi have no session data on this computer." };
	const start = lastWorkDay(sources, now);
	if (start === undefined) return { notice: `No work found in the last ${WINDOW_DAYS} days. ${sourceLine(sources, [], new Map())}` };
	const end = startOfDay(new Date(start), 1), seen = new Set(), counts = new Map();
	const sessions = sources.flatMap(({ label, sessions: found }) => {
		const ofDay = found.map((session) => sessionOfDay(session, label, start, end, seen)).filter(Boolean);
		counts.set(label, ofDay.length);
		return ofDay;
	});
	const hosts = await readHosts(exec, start, end);
	const projects = await groupByProject(sessions, hosts.flatMap((host) => host.changes ?? []));
	const limit = Math.min(LIMITS.project, Math.floor(LIMITS.total / projects.length) - 2);
	const digest = projects.map((project) => projectBlock(project, limit)).join("\n\n");
	const day = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" }).format(start);
	const line = sourceLine(sources, hosts, counts);
	return { message: `Day: ${day}\n${line}\n\n<digest>\n${digest.replaceAll("<", "&lt;")}\n</digest>`, digest, sources: line };
}
