// Prints the digest of the last day of work. It writes no file.
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { prepareDaily } from "./digest.mjs";

const HOST_TIMEOUT_MS = 15_000;
const run = promisify(execFile);
const { env } = process, home = homedir();
const expand = (path) => path.replace(/^~(?=\/|$)/, home);

const piFolder = expand(env.PI_CODING_AGENT_DIR || join(home, ".pi", "agent"));
function piSessionSetting() {
	try { return JSON.parse(readFileSync(join(piFolder, "settings.json"), "utf8")).sessionDir; }
	catch { return undefined; } // No Pi, or no settings: the default folder decides.
}

const paths = {
	pi: expand(env.PI_CODING_AGENT_SESSION_DIR || piSessionSetting() || join(piFolder, "sessions")),
	claudeCode: join(env.CLAUDE_CONFIG_DIR || join(home, ".claude"), "projects"),
	openCode: resolve(env.XDG_DATA_HOME || join(home, ".local", "share"), "opencode", env.OPENCODE_DB || "opencode.db"),
};
const exec = async (command, args, extra = {}) =>
	(await run(command, args, { timeout: HOST_TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, env: { ...env, NO_COLOR: "1", GH_PROMPT_DISABLED: "1", ...extra } })).stdout;

try {
	const { message, notice } = await prepareDaily({ paths, exec });
	console.log(message ?? notice);
} catch (error) {
	console.error(`Daily not read: ${error.message}`);
	process.exitCode = 1;
}
