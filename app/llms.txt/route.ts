import {llms} from 'fumadocs-core/source';
import {source} from '@/lib/source';

const docsLlms = llms(source);

export async function GET() {
	const body = await docsLlms.index();
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
