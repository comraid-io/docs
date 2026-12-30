import {DocsLayout} from 'fumadocs-ui/layouts/docs';
import {ModeToggle} from '@/components/mode-toggle';
import {baseOptions} from '@/lib/layout.shared';
import {source} from '@/lib/source';

export default function Layout({children}: LayoutProps<'/'>) {
	return (
		<DocsLayout tree={source.getPageTree()} {...baseOptions()}>
			<ModeToggle className="fixed right-16 top-3 z-50 md:right-4 xl:hidden" />
			{children}
		</DocsLayout>
	);
}
