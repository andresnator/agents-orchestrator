import { test } from "node:test";
import assert from "node:assert/strict";
import { redactSecrets } from "../skills/oc-daily/scripts/redact.mjs";

const HIDDEN = {
	"a label before another label": ["Credenciales:\npassword: hunter2", "Credentials:\npassword: hunter2", "secrets:\n  DB_PASSWORD: hunter2", "credenciales: password: hunter2", "Credentials:\ncontraseña: hunter2", "password: clave: hunter2", "Credenciales:\ncontraseña: hunter2", '**password:** token = "hunter2"', "**Token:** --token\n hunter2"],
	"a label before a header or a command": ["credenciales: Authorization: Basic hunter2w", "clave: Bearer hunter2hunter2", "credenciales: mysql -u root -phunter2 db", 'clave: DB_PASSWORD="my hunter2 x"'],
	"a label before a private key": ["clave: -----BEGIN PRIVATE KEY----- ab+cd/hunter2+GH34/ij56 -----END PRIVATE KEY-----"],
	"a value in quotes": ['contraseña: "Hola hunter2!"', "la contraseña es 'Hola hunter2'", 'credenciales: "admin"/"hunter2"', "claves: 'abc','hunter2'", 'clave: "ab\\"hunter2"', 'la clave es "abc1"/"hunter2"'],
	"prose": ["la contraseña es: hunter2", "la contraseña de staging es hunter2!", "the password is hunter2", "mi clave=hunter2"],
	"Markdown": ["- **Password:** hunter2", "**Contraseña:** hunter2", "**Password**: hunter2", "**Contraseña**: hunter2"],
};
for (const [name, inputs] of Object.entries(HIDDEN)) test(`a secret is hidden: ${name}`, () => {
	for (const input of inputs) {
		const output = redactSecrets(input);
		assert.doesNotMatch(output, /hunter2/, input);
		assert.match(output, /\[redacted\]/, input);
	}
});

test("prose with no secret stays", () => {
	for (const input of ["la clave es mantener el orden", "the password is required", "arreglé el login y la clave del cache", "**Resultado:** todo en verde"]) assert.equal(redactSecrets(input), input);
});
