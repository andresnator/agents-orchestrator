const PAGES = 3;
const DAY = 24 * 60 * 60 * 1000;
const ACTIONS = { opened: "opened", accepted: "merged", merged: "merged", closed: "closed", reopened: "reopened", approved: "reviewed", "commented on": "commented" };
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

/** `glab auth status` ends with an error when one host fails, and it still prints the state of all of them. */
async function hostsOf(exec) {
	const output = await exec("glab", ["auth", "status", "--all", "--output", "json"]).catch((error) => { if (error.stdout) return error.stdout; throw error; });
	return JSON.parse(output).hosts ?? [];
}

async function pages(api, path) {
	const items = [];
	for (let page = 1; page <= PAGES; page++) {
		const found = await api(`${path}&per_page=100&page=${page}`);
		items.push(...found);
		if (found.length < 100) return { items, incomplete: false };
	}
	return { items, incomplete: true };
}

async function eventChanges(api, start, end) {
	// GitLab takes whole days in the time zone of the server, so this asks for two more on each side.
	const { items: events, incomplete } = await pages(api, `events?after=${isoDay(start - 2 * DAY)}&before=${isoDay(end + 2 * DAY)}`);
	const changes = events.flatMap((event) => {
		const number = event.target_type === "MergeRequest" ? event.target_iid : event.note?.noteable_type === "MergeRequest" ? event.note.noteable_iid : undefined;
		const action = ACTIONS[event.action_name], at = Date.parse(event.created_at);
		return number && action && at >= start && at < end ? [{ project: event.project_id, number, title: event.target_title, action, at }] : [];
	});
	const names = new Map(await Promise.all([...new Set(changes.map((change) => change.project))].map(async (id) => [id, (await api(`projects/${id}`)).path_with_namespace])));
	return { changes: changes.map(({ project, ...change }) => ({ ...change, repository: names.get(project) })), incomplete };
}

/** The documentation of GitLab does not promise events of merge requests, so the user's own ones also come from their list. */
async function ownChanges(api, user, start, end) {
	const byUser = (person) => !user || !person || person.username === user;
	const { items, incomplete } = await pages(api, `merge_requests?scope=created_by_me&state=all&updated_after=${new Date(start).toISOString()}`);
	const changes = items.flatMap((request) => [["opened", request.created_at], ["merged", request.merged_at, request.merge_user], ["closed", request.closed_at, request.closed_by]]
		.filter(([, , person]) => byUser(person)).map(([action, date]) => ({ action, at: Date.parse(date ?? "") })).filter(({ at }) => at >= start && at < end)
		.map((change) => ({ ...change, repository: request.references.full.split("!")[0], number: request.iid, title: request.title })));
	return { changes, incomplete };
}

/** What the account of each host of `glab` did in merge requests from `start` to `end`. */
export async function readGitLab(exec, start, end) {
	const hosts = await hostsOf(exec);
	if (!hosts.length) throw new Error("no host");
	return Promise.all(hosts.map(async ({ host, user }) => {
		const label = `GitLab ${user ? `${user}@` : ""}${host}`;
		try {
			const api = async (path) => JSON.parse(await exec("glab", ["api", "--hostname", host, path]));
			const found = await Promise.all([eventChanges(api, start, end), ownChanges(api, user, start, end)]);
			return { label, changes: found.flatMap((part) => part.changes).map((change) => ({ ...change, host })), incomplete: found.some((part) => part.incomplete) };
		} catch { return { label, failed: true }; }
	}));
}
