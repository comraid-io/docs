'use client';

import {Moon, Sun} from 'lucide-react';
import {useTheme} from 'next-themes';
import {flushSync} from 'react-dom';
import {useEffect, useState} from 'react';

/**
 * Light/dark toggle. Sits beside "Edit on GitHub" where the table of contents shows, and floats top right elsewhere. The new theme is revealed as a
 * circle growing from the button; browsers without View Transitions, and
 * readers who prefer reduced motion, get an instant switch.
 */
export function ModeToggle({className = ''}: {className?: string}) {
	const {resolvedTheme, setTheme} = useTheme();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	const isDark = mounted && resolvedTheme === 'dark';
	const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

	function toggle(event: React.MouseEvent<HTMLButtonElement>) {
		const apply = () => setTheme(isDark ? 'light' : 'dark');
		if (
			!document.startViewTransition ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			apply();
			return;
		}
		const box = event.currentTarget.getBoundingClientRect();
		const x = box.left + box.width / 2;
		const y = box.top + box.height / 2;
		const radius = Math.hypot(
			Math.max(x, window.innerWidth - x),
			Math.max(y, window.innerHeight - y),
		);
		const root = document.documentElement;
		root.style.setProperty('--theme-x', `${x}px`);
		root.style.setProperty('--theme-y', `${y}px`);
		root.style.setProperty('--theme-r', `${radius}px`);
		root.classList.add('theme-reveal');
		const transition = document.startViewTransition(() => flushSync(apply));
		transition.ready.catch(() => {});
		void transition.finished.finally(() => root.classList.remove('theme-reveal'));
	}

	return (
		<button
			aria-label={label}
			className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground ${className}`}
			onClick={toggle}
			title={label}
			type="button"
		>
			{isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
		</button>
	);
}
