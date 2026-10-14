import {Moon, Sun} from 'lucide-react';
import {useTheme} from '@/components/theme-provider';

export function ModeToggle() {
	const {resolvedTheme, setTheme} = useTheme();

	return (
		<button
			aria-label={
				resolvedTheme === 'dark'
					? 'Switch to light mode'
					: 'Switch to dark mode'
			}
			className="relative inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-foreground transition hover:bg-accent"
			onClick={() =>
				setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
			}
			type="button"
		>
			<Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
			<Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
		</button>
	);
}
