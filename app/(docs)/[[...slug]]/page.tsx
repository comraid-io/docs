import {source} from '@/lib/source';
import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
	EditOnGitHub,
} from 'fumadocs-ui/layouts/docs/page';
import {createRelativeLink} from 'fumadocs-ui/mdx';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {ModeToggle} from '@/components/mode-toggle';
import {getMDXComponents} from '@/components/mdx';
import {OpenAPIPage} from '@/components/api-page';

const githubContentBase =
	'https://github.com/comraid-io/docs/blob/main/content/docs';

function editHref(page: NonNullable<ReturnType<typeof source.getPage>>) {
	const path =
		'path' in page && typeof page.path === 'string'
			? page.path.replace(/^\/+/, '')
			: page.url === '/'
				? 'index.mdx'
				: `${page.url.replace(/^\//, '')}.mdx`;
	return `${githubContentBase}/${path}`;
}

export default async function Page(props: PageProps<'/[[...slug]]'>) {
	const params = await props.params;
	const page = source.getPage(params.slug);
	if (!page) notFound();

	const edit = (
		// Space before "On this page", which Fumadocs places directly below.
		<div className="mb-5 flex items-center justify-start gap-2">
			<ModeToggle />
			<EditOnGitHub href={editHref(page)}>Edit on GitHub</EditOnGitHub>
		</div>
	);

	if (page.type === 'openapi') {
		return (
			<DocsPage
				className="pb-16"
				full
				toc={page.data.toc}
				tableOfContent={{header: edit}}
			>
				<DocsTitle>{page.data.title}</DocsTitle>
				{page.data.description ? (
					<DocsDescription>{page.data.description}</DocsDescription>
				) : null}
				<DocsBody>
					<OpenAPIPage {...page.data.getOpenAPIPageProps()} />
				</DocsBody>
			</DocsPage>
		);
	}

	const MDX = page.data.body;

	return (
		<DocsPage
			className="pb-16"
			toc={page.data.toc}
			full={page.data.full}
			tableOfContent={{header: edit}}
		>
			<DocsTitle>{page.data.title}</DocsTitle>
			<DocsDescription>{page.data.description}</DocsDescription>
			<DocsBody>
				<MDX
					components={getMDXComponents({
						a: createRelativeLink(source, page),
					})}
				/>
			</DocsBody>
		</DocsPage>
	);
}

export async function generateStaticParams() {
	return source.generateParams();
}

export async function generateMetadata(
	props: PageProps<'/[[...slug]]'>,
): Promise<Metadata> {
	const params = await props.params;
	const page = source.getPage(params.slug);
	if (!page) notFound();

	return {
		title: page.data.title,
		description:
			'description' in page.data ? page.data.description : undefined,
	};
}
