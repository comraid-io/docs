import {Link, useLocation} from 'react-router-dom';
import type {ReactNode} from 'react';
import {useDocumentTitle} from '@/hooks/use-document-title';
import {pageOrder} from '@/lib/nav';
import {cn} from '@/lib/utils';

type DocPageProps = {
	title: string;
	description: string;
	children: ReactNode;
	className?: string;
};

export function DocPage({title, description, children, className}: DocPageProps) {
	useDocumentTitle(title);
	const {pathname} = useLocation();
	const index = pageOrder.findIndex((item) => item.href === pathname);
	const prev = index > 0 ? pageOrder[index - 1] : null;
	const next = index >= 0 && index < pageOrder.length - 1 ? pageOrder[index + 1] : null;

	return (
		<article className={cn('mx-auto w-full max-w-3xl', className)}>
			<header className="mb-10 space-y-3 border-b border-border pb-8">
				<p className="text-sm font-medium text-muted-foreground">Docs</p>
				<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
					{title}
				</h1>
				<p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
					{description}
				</p>
			</header>

			<div className="docs-prose space-y-8 text-[15px] leading-7 text-foreground/90">
				{children}
			</div>

			{(prev || next) && (
				<nav className="mt-14 grid gap-3 border-t border-border pt-8 sm:grid-cols-2">
					{prev ? (
						<Link
							to={prev.href}
							className="rounded-xl border border-border px-4 py-3 transition hover:bg-accent"
						>
							<p className="text-xs text-muted-foreground">Previous</p>
							<p className="font-medium">{prev.title}</p>
						</Link>
					) : (
						<span />
					)}
					{next ? (
						<Link
							to={next.href}
							className="rounded-xl border border-border px-4 py-3 text-right transition hover:bg-accent sm:col-start-2"
						>
							<p className="text-xs text-muted-foreground">Next</p>
							<p className="font-medium">{next.title}</p>
						</Link>
					) : null}
				</nav>
			)}
		</article>
	);
}

export function H2({children}: {children: ReactNode}) {
	return <h2 className="scroll-mt-24 text-xl font-semibold tracking-tight">{children}</h2>;
}

export function H3({children}: {children: ReactNode}) {
	return (
		<h3 className="scroll-mt-24 text-lg font-semibold tracking-tight text-foreground">
			{children}
		</h3>
	);
}

export function H4({children}: {children: ReactNode}) {
	return (
		<h4 className="scroll-mt-24 font-mono text-base font-semibold tracking-tight text-foreground">
			{children}
		</h4>
	);
}

export function P({children}: {children: ReactNode}) {
	return <p className="text-muted-foreground">{children}</p>;
}

export function Ul({children}: {children: ReactNode}) {
	return <ul className="list-disc space-y-2 pl-5 text-muted-foreground">{children}</ul>;
}

export function InlineCode({children}: {children: ReactNode}) {
	return (
		<code className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">
			{children}
		</code>
	);
}

export function Callout({children}: {children: ReactNode}) {
	return (
		<div className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
			{children}
		</div>
	);
}
