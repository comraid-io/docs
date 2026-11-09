import type {MetadataRoute} from 'next';
import {source} from '@/lib/source';

export const dynamic = 'force-static';

const SITE_URL = 'https://docs.comraid.io';

export default function sitemap(): MetadataRoute.Sitemap {
	const urls = [...source.getPages().map((page) => page.url), '/privacy'];
	return [...new Set(urls)].map((path) => ({
		url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
	}));
}
