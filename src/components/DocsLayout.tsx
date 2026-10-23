import {useState} from 'react';
import {Link, Outlet} from 'react-router-dom';
import {Menu, X} from 'lucide-react';
import {DocsSidebar} from '@/components/DocsSidebar';
import {ModeToggle} from '@/components/ModeToggle';
import {API_BASE} from '@/lib/nav';

export function DocsLayout() {
	const [open, setOpen] = useState(false);

	return (
		<div className="min-h-screen bg-background text-foreground">
			<header
				className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur"
				data-scalar-scroll-header
			>
				<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
					<button
						type="button"
						className="inline-flex size-9 items-center justify-center rounded-md border border-border md:hidden"
						onClick={() => setOpen((value) => !value)}
						aria-label="Toggle navigation"
					>
						{open ? <X className="size-4" /> : <Menu className="size-4" />}
					</button>
					<Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
						<img
							alt="ComRaid"
							className="size-7 rounded-md object-cover"
							height={28}
							src="/comraid-logo.png"
							width={28}
						/>
						<span>ComRaid</span>
						<span className="hidden text-sm font-normal text-muted-foreground sm:inline">
							Docs
						</span>
					</Link>
					<div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
						<code className="hidden rounded-md border border-border bg-muted px-2 py-1 font-mono text-xs sm:inline">
							{API_BASE}
						</code>
						<a
							href="https://api.comraid.io"
							className="transition hover:text-foreground"
							target="_blank"
							rel="noreferrer"
						>
							API
						</a>
						<ModeToggle />
					</div>
				</div>
			</header>

			<div className="mx-auto grid max-w-7xl md:grid-cols-[240px_minmax(0,1fr)]">
				<aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-8 md:block">
					<DocsSidebar />
				</aside>

				{open && (
					<div className="fixed inset-0 z-30 md:hidden">
						<button
							type="button"
							className="absolute inset-0 bg-black/50"
							aria-label="Close navigation"
							onClick={() => setOpen(false)}
						/>
						<aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-6 pt-20">
							<DocsSidebar onNavigate={() => setOpen(false)} />
						</aside>
					</div>
				)}

				<main className="min-w-0 px-4 py-10 sm:px-8 lg:px-12">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
