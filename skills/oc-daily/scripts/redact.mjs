// The one owner of the patterns that hide secrets. Their cost is more than linear, so each caller must limit the text first.
const REDACTED = "[redacted]";
const SENSITIVE_WORD = /token|secret|passw(?:or)?d|passphrase|pgpass|(?:api|access|account|private|encryption|signing|app|master)[_-]?key|credential|(?:^|[_-])(?:auth|pwd|pass|jwt)(?:$|[_-])/i;
/** One shell word: quoted and unquoted pieces with nothing between them. A quote that never closes runs to the end. */
const WORD_PIECE = String.raw`\\?"(?:\\.|[^"\\])*(?:"|$)|'[^']*(?:'|$)|\\.|[^\s'"\\,;&]`;
const WORD = `(?:${WORD_PIECE})+`;
/** A value with no opening quote can hold the separators of a shell or a list, so it runs to the next space. */
const VALUE = String.raw`(?:(?=\\?["'])${WORD}|(?:${WORD_PIECE}|[,;&])+)`;
const NAMES_AND_VALUES = [
	String.raw`([A-Za-z0-9_.-]{1,80})(\\?["']?\s*(?:=>|[:=])\s*)${VALUE}`,
	String.raw`(--?[A-Za-z0-9_-]{1,80})(\s+)${VALUE}`,
	String.raw`\b(?<=\bset\s(?:-\w+\s)*)([A-Za-z0-9_]{1,80})(\s+)${WORD}`,
	String.raw`(_authToken)(\s+)${WORD}`,
	String.raw`\b([A-Za-z0-9_-]{1,80})(\s+)(?=[^\s\d]*\d)[A-Za-z0-9+/_=-]{16,}`,
].map((pattern) => new RegExp(pattern, "g"));
/** The options that take a secret with no name that says so. */
const COMMAND_SECRETS = [
	String.raw`\b(mysql\w*\b[^|;&]*?\s-p|mariadb[\w-]*\b[^|;&]*?\s-p)(?=\S)`, String.raw`\b(sshpass\s+-p\s*)`,
	String.raw`\b((?:docker|podman|helm)\b[^|;&]*?\slogin\b[^|;&]*?\s-p[\s=]*)`, String.raw`\b(redis-cli\b[^|;&]*?\s-a\s*)`,
	String.raw`\b(curl\b[^|;&]*?\s(?:-b|--cookie)[\s=]*)`, String.raw`\b(login\s+\S+\s+password\s+)`,
].map((pattern) => new RegExp(pattern + WORD, "g"));
const USER_AND_PASSWORD = new RegExp(String.raw`(\s(?:-u|--user|-U|--proxy-user)[\s=]*|(?<=\bcurl\b.*)\s-[A-Za-z]*[uU]\s*)(${WORD})`, "g");
const HEADER_NAME = String.raw`(?:(?:set-)?cookie|(?:proxy-)?authorization)`;
const HEADER_SEPARATOR = String.raw`\s*(?:=>|[:=])\s*`;
/** A header ends at the quote that opened it, or at the end of the line when none did. */
const HEADER = new RegExp([
	String.raw`(["'])${HEADER_NAME}\1${HEADER_SEPARATOR}(?=["'])${WORD}`,
	String.raw`(?<!\\)"${HEADER_NAME}${HEADER_SEPARATOR}(?:\\.|[^"\\])*(?:"(?:${WORD})?|$)`,
	String.raw`'${HEADER_NAME}${HEADER_SEPARATOR}[^']*(?:'(?:${WORD})?|$)`,
	String.raw`(?<![A-Za-z0-9])${HEADER_NAME}(?:\\?["'])?${HEADER_SEPARATOR}[^\s].*`,
].join("|"), "gi");
const HEADER_START = new RegExp(String.raw`^(["']?)${HEADER_NAME}(\\?["'])?${HEADER_SEPARATOR}`, "i");
const QUERY_SECRET = /([?&](?:[\w-]*[_-])?(?:key|sig|signature)=)[^\s&"'#]+/gi;
const KNOWN_TOKEN = /\b(?:gh[pousr]_[A-Za-z0-9]{16,}|github_pat_\w{16,}|glpat-[\w-]{10,}|npm_[A-Za-z0-9]{16,}|hf_[A-Za-z0-9]{16,}|sk-[\w-]{16,}|[rs]k_(?:live|test)_\w{10,}|SG\.[\w-]{10,}\.[\w-]+|xox[a-z]-[A-Za-z0-9-]{10,}|A[KS]IA[0-9A-Z]{16}|AIza[\w-]{20,}|eyJ[\w-]+\.[\w-]+(?:\.[\w-]*)?)/g;
const LONG_MIXED_TEXT = /(?<![\w-])(?=[\w-]*[a-z])(?=[\w-]*[A-Z])(?=[\w-]*\d)[A-Za-z0-9_-]{32,}/g;

/** Labels in prose, Markdown and Spanish. Each match gives the value in a lookahead, so a value that is a label itself matches again. */
const PROSE_LABEL = String.raw`(?:contraseñ|clave|credencial|credential|passw(?:or)?d|secret|token|api[ _-]?key)[\p{L}\d_-]*`;
const PROSE_VALUE = String.raw`(?:"(?:\\.|[^"\\\n])*(?:"\S*|$)|'[^'\n]*(?:'\S*|$)|\S+)`;
const PROSE_SECRETS = [
	String.raw`${PROSE_LABEL}(?:\*\*|["'\x60])?(?:\s+(?:es|son|is))?\s*(?:=>|[:=])(?:\*\*)?\s*(?=(${PROSE_VALUE}))`,
	// With no colon only a value with a digit is a secret: "la clave es mantener el orden" is not.
	String.raw`(?:contraseñas?|claves?|passwords?)(?:\s+(?:de|del|para|for|of)(?:\s+[^\s:=]+){1,3}?)?\s+(?:es|son|is)\s+(?=(["'][^"'\n]*\d[^"'\n]*["']\S*|\S*\d\S*))`,
].map((pattern) => new RegExp(pattern, "dgimu"));

/** In "tokens.ts:12" the last part, "ts", names the value; in "db.password" it is "password". */
const isSensitive = (key) => SENSITIVE_WORD.test(key.split(".").at(-1));

/** A hidden character becomes this one, so a text keeps its length and two filters can work on the same positions. */
const MASK = "\uE000";
const hide = (text) => MASK.repeat(text.length);
const hideAfter = (match, kept) => kept + hide(match.slice(kept.length));

function hideHeader(header) {
	const [start, openingQuote, nameQuote] = HEADER_START.exec(header);
	const end = openingQuote && !nameQuote && header.length > start.length && header.endsWith(openingQuote) ? header.length - 1 : header.length;
	return start + hide(header.slice(start.length, end)) + header.slice(end);
}

/** Hides the value after each sensitive name. The search goes on inside the value of any other name: "https://x/?token=1" holds a second name.
 * It also goes on inside a value that starts with "-", which can be the next option: "--password-stdin --token 1". */
function hideValues(text, pattern) {
	const search = new RegExp(pattern);
	let hidden = "", from = 0;
	for (let match; (match = search.exec(text));) {
		const [, key, separator] = match;
		const valueAt = match.index + key.length + separator.length;
		if (!isSensitive(key)) { search.lastIndex = valueAt; continue; }
		const end = Math.max(from, search.lastIndex);
		hidden += text.slice(from, valueAt) + hide(text.slice(Math.max(from, valueAt), end));
		from = end;
		if (text[valueAt] === "-") search.lastIndex = valueAt;
	}
	return hidden + text.slice(from);
}

function hideKnownForms(text) {
	const shaped = text
		.replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, hide)
		.replace(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z0-9+/=]{40,}$/gm, hide)
		.replace(/(\/\/(?:[^\s/:@"']*:))([^\s"']+)@/g, (_, start, secret) => `${start}${hide(secret)}@`)
		.replace(/(\/\/(?:[^\s/:@]*:)?)([^\s/]+)@/g, (_, start, secret) => `${start}${hide(secret)}@`)
		.replace(/(hooks\.slack\.com\/)[^\s"']+/gi, hideAfter)
		.replace(HEADER, hideHeader)
		.replace(QUERY_SECRET, hideAfter)
		.replace(/\b(bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, hideAfter)
		.replace(USER_AND_PASSWORD, (match, option, value) => value.includes(":") ? hideAfter(match, option) : match);
	const commands = COMMAND_SECRETS.reduce((left, pattern) => left.replace(pattern, hideAfter), shaped);
	return NAMES_AND_VALUES.reduce(hideValues, commands)
		.replace(KNOWN_TOKEN, hide)
		.replace(LONG_MIXED_TEXT, hide);
}

function hideProse(text) {
	let hidden = text;
	for (const pattern of PROSE_SECRETS) for (const { indices: [, [start, end]] } of text.matchAll(pattern)) hidden = hidden.slice(0, start) + hide(text.slice(start, end)) + hidden.slice(end);
	return hidden;
}

/** Hides likely secrets before any text reaches a record or a model. It hides too much rather than too little, and it cannot know every format.
 * Both filters read the original text and the result hides what either of them hid: a new prose pattern can never uncover a secret. */
export function redactSecrets(text) {
	const original = String(text ?? "").replaceAll(MASK, " "), prose = hideProse(original);
	const known = hideKnownForms(original);
	let joined = "";
	for (let index = 0; index < known.length; index++) joined += prose[index] === MASK ? MASK : known[index];
	return joined.replace(/\uE000+/g, REDACTED);
}
