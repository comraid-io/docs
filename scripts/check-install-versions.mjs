/**
 * Every install line in an MDX code block must name a ComRaid package we publish, and any version it
 * gives must be the current release in released-versions.json. Bump that file with each release.
 */

import {readdirSync, readFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../..');
const released = JSON.parse(readFileSync(join(root, 'released-versions.json'), 'utf8'));
const NPM_INSTALL = /^\s*(?:#\s*or:\s*)?(?:npm (?:install|i|add)|pnpm (?:add|install)|yarn add|npx expo install)\s+(.+)$/;

/** [package, version or undefined] for each ComRaid install named on a line of code. */
function installs(line) {
	const found = [];
	const npm = line.match(NPM_INSTALL);
	if (npm) {
		for (const word of npm[1].split(/\s+/)) {
			const match = word.match(/^(@?comraid[^@\s]*(?:\/[^@\s]+)?)(?:@(.+))?$/i);
			if (match) found.push([match[1], match[2]]);
		}
	}
	const gradle = line.match(/["'](com\.[\w.-]*comraid[\w.-]*:[\w.-]+)(?::([^"']+))?["']/i);
	if (gradle) found.push([gradle[1], gradle[2]]);
	const swift = line.match(/\.package\(\s*url:\s*"([^"]*comraid[^"]*?)(?:\.git)?"(.*)/i);
	if (swift) found.push([swift[1], swift[2].match(/"(\d[^"]*)"/)?.[1]]);
	return found;
}

const failures = [];
const content = join(root, 'content');
for (const file of readdirSync(content, {recursive: true}).filter((name) => name.endsWith('.mdx'))) {
	const path = join(content, file);
	let fenced = false;
	readFileSync(path, 'utf8')
		.split('\n')
		.forEach((line, index) => {
			if (/^\s*```/.test(line)) {
				fenced = !fenced;
				return;
			}
			if (!fenced) return;
			for (const [name, version] of installs(line)) {
				const where = `${relative(root, path)}:${index + 1}`;
				if (!(name in released)) failures.push(`${where}: ${name} is not a published ComRaid package`);
				else if (version && version !== released[name]) {
					failures.push(`${where}: ${name} ${version}, but the release is ${released[name]}`);
				}
			}
		});
}

if (failures.length > 0) {
	console.error(`Install check failed:\n${failures.map((failure) => `  ${failure}`).join('\n')}`);
	process.exit(1);
}
console.log('Install lines match the released versions.');
