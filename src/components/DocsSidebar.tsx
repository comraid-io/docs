import {NavLink} from 'react-router-dom';
import {navSections} from '@/lib/nav';
import {cn} from '@/lib/utils';

type DocsSidebarProps = {
	onNavigate?: () => void;
};

export function DocsSidebar({onNavigate}: DocsSidebarProps) {
	return (
		<nav className="space-y-8">
			{navSections.map((section) => (
				<div key={section.title}>
					<p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-foreground">
						{section.title}
					</p>
					<ul className="space-y-0.5">
						{section.items.map((item) => (
							<li key={item.href}>
								<NavLink
									to={item.href}
									end={item.href === '/'}
									onClick={onNavigate}
									className={({isActive}) =>
										cn(
											'block rounded-md px-2 py-1.5 text-sm transition',
											isActive
												? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
												: 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
										)
									}
								>
									{item.title}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
			))}
		</nav>
	);
}
