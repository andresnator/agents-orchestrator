import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, sep } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const TEMPORARY = ["/tmp", "/private/tmp", "/var/folders", "/private/var/folders", tmpdir()];
/** Where `pi-orchestraitor` puts the worktrees of its subagents, inside the Git folder of the repository. */
const SUBAGENT_FOLDER = `${sep}pi-orchestraitor${sep}worktrees${sep}`;

/** The worktree of a pane task: Herdr names it after its branch, `pi-pane/<id>`. */
const PANE_FOLDER = /\/pi-pane-[0-9a-f]{12}(?:\/|$)/;

/** False for a temporary folder and for the worktree of a subagent: the main session tells that work. */
export const isWorkFolder = (folder, temporary = TEMPORARY) => !folder.includes(SUBAGENT_FOLDER) && !PANE_FOLDER.test(folder) && !temporary.some((root) => folder === root || folder.startsWith(root + sep));

/** The name of a folder that is gone: worktrees of Herdr and of Claude Code hold the name of the project in their path. */
function nameFromPath(folder) {
	const herdr = folder.match(/\/\.herdr\/worktrees\/([^/]+)/);
	return herdr ? herdr[1] : basename(folder.split("/.claude/worktrees/")[0]);
}

/** The name of the main checkout, so all the worktrees of a repository are one project. */
export async function projectOf(folder) {
	try {
		const { stdout } = await run("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: folder });
		const common = stdout.trim();
		return basename(common) === ".git" ? basename(dirname(common)) : basename(common).replace(/\.git$/, "");
	} catch { return nameFromPath(folder); }
}
