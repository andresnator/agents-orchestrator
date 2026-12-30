const PAGES = 3;
const ACTIONS = { PullRequestReviewEvent: "reviewed", PullRequestReviewCommentEvent: "commented", IssueCommentEvent: "commented" };
const PULL_ACTIONS = new Set(["opened", "closed", "merged", "reopened"]);

/** Some hosts tell a merge as "closed" with a mark. */
const pullAction = ({ action, pull_request }) => action === "closed" && pull_request?.merged ? "merged" : PULL_ACTIONS.has(action) ? action : undefined;

/** The change of one event, or undefined when the event is not about a pull request. */
function changeOf({ type, repo, payload, created_at }) {
	const pull = payload?.pull_request ?? (payload?.issue?.pull_request ? payload.issue : undefined);
	const action = type === "PullRequestEvent" ? pullAction(payload) : ACTIONS[type];
	return pull && action ? { repository: repo.name, number: pull.number, title: pull.title, action, at: Date.parse(created_at) } : undefined;
}

async function eventsSince(api, login, sinceMs) {
	const events = [];
	for (let page = 1; page <= PAGES; page++) {
		const found = await api([`users/${login}/events?per_page=100&page=${page}`]);
		events.push(...found);
		if (!found.length || Date.parse(found.at(-1).created_at) < sinceMs) return { events, incomplete: false };
	}
	return { events, incomplete: true };
}

/** Events carry no title of the pull request, so one query asks for all of them. A title that GitHub does not give stays empty. */
async function addTitles(api, host, changes) {
	const missing = [...new Set(changes.filter((change) => !change.title).map((change) => `https://${host}/${change.repository}/pull/${change.number}`))];
	if (!missing.length) return;
	const fields = missing.map((url, index) => `p${index}:resource(url:${JSON.stringify(url)}){... on PullRequest{title}}`);
	// `gh` fails when one pull request is refused, and its output still holds the others.
	const answer = await api(["graphql", "-f", `query={${fields.join(" ")}}`]).catch((error) => error.stdout ? JSON.parse(error.stdout) : {});
	const titles = new Map(missing.map((url, index) => [url, answer.data?.[`p${index}`]?.title]));
	for (const change of changes) change.title ??= titles.get(`https://${host}/${change.repository}/pull/${change.number}`);
}

/** What each account of `gh` did in pull requests from `start` to `end`. It uses the token of each account and never changes the active one. */
export async function readGitHub(exec, start, end) {
	const { hosts } = JSON.parse(await exec("gh", ["auth", "status", "--json", "hosts"]));
	const accounts = Object.entries(hosts ?? {}).flatMap(([host, found]) => found.map((account) => ({ ...account, host })));
	if (!accounts.length) throw new Error("no account");
	return Promise.all(accounts.map(async ({ host, login, active }) => {
		const label = accounts.some((other) => other.login === login && other.host !== host) ? `GitHub ${login}@${host}` : `GitHub ${login}`;
		try {
			const token = await exec("gh", ["auth", "token", "--hostname", host, "--user", login]).catch((error) => { if (active) return ""; throw error; });
			// With no stored token, the active account comes from the environment, which `gh` reads by itself.
			const env = token.trim() ? { GH_TOKEN: token.trim(), GH_ENTERPRISE_TOKEN: token.trim() } : {};
			const api = async (args) => JSON.parse(await exec("gh", ["api", "--hostname", host, ...args], env));
			const { events, incomplete } = await eventsSince(api, login, start);
			const changes = events.map(changeOf).filter((change) => change && change.at >= start && change.at < end).map((change) => ({ ...change, host }));
			await addTitles(api, host, changes);
			return { label, changes, incomplete };
		} catch { return { label, failed: true }; }
	}));
}
