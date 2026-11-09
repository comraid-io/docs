import {execFileSync} from 'node:child_process';
import type {MetadataRoute} from 'next';
import {source} from '@/lib/source';

export const dynamic = 'force-static';

const SITE_URL = 'https://docs.comraid.io';

/** Date of the last git commit touching `file`; undefined when git history is unavailable. */
function lastCommitDate(file: string): Date | undefined {
	try {
		const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		}).trim();
		return iso ? new Date(iso) : undefined;
	} catch {
		return undefined;
	}
}

type Entry = MetadataRoute.Sitemap[number];

function entry(
	path: string,
	file: string,
	changeFrequency: Entry['changeFrequency'],
	priority: number,
): Entry {
	return {
		url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
		lastModified: lastCommitDate(file),
		changeFrequency,
		priority,
	};
}

export default function sitemap(): MetadataRoute.Sitemap {
	const seen = new Set<string>();
	const entries: Entry[] = [];

	for (const page of source.getPages()) {
		if (seen.has(page.url)) continue;
		seen.add(page.url);
		if (page.url === '/') {
			entries.push(entry(page.url, `content/docs/${page.path}`, 'weekly', 1));
		} else if (page.type === 'openapi') {
			entries.push(entry(page.url, 'public/openapi.yaml', 'monthly', 0.5));
		} else {
			entries.push(entry(page.url, `content/docs/${page.path}`, 'monthly', 0.8));
		}
	}

	entries.push(entry('/privacy', 'app/privacy/page.tsx', 'yearly', 0.3));
	return entries;
}
