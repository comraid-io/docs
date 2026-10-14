import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from 'react';

export type Theme = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

type ThemeProviderProps = {
	children: ReactNode;
	defaultTheme?: Theme;
	storageKey?: string;
};

type ThemeProviderState = {
	theme: Theme;
	resolvedTheme: ResolvedTheme;
	setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
	theme: 'system',
	resolvedTheme: 'light',
	setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

function getSystemTheme(): ResolvedTheme {
	return window.matchMedia('(prefers-color-scheme: dark)').matches
		? 'dark'
		: 'light';
}

function resolveTheme(theme: Theme): ResolvedTheme {
	return theme === 'system' ? getSystemTheme() : theme;
}

export function ThemeProvider({
	children,
	defaultTheme = 'system',
	storageKey = 'comraid-docs-theme',
}: ThemeProviderProps) {
	const [theme, setThemeState] = useState<Theme>(() => {
		const stored = localStorage.getItem(storageKey) as Theme | null;
		return stored ?? defaultTheme;
	});
	const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
		resolveTheme(
			(localStorage.getItem(storageKey) as Theme | null) ?? defaultTheme
		)
	);

	useEffect(() => {
		const root = window.document.documentElement;
		const apply = (next: Theme) => {
			const resolved = resolveTheme(next);
			root.classList.remove('light', 'dark');
			root.classList.add(resolved);
			root.style.colorScheme = resolved;
			setResolvedTheme(resolved);
		};

		apply(theme);

		if (theme !== 'system') {
			return;
		}

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => apply('system');
		media.addEventListener('change', onChange);
		return () => media.removeEventListener('change', onChange);
	}, [theme]);

	const value: ThemeProviderState = {
		theme,
		resolvedTheme,
		setTheme: (next) => {
			localStorage.setItem(storageKey, next);
			setThemeState(next);
		},
	};

	return (
		<ThemeProviderContext.Provider value={value}>
			{children}
		</ThemeProviderContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeProviderContext);
	if (context === undefined) {
		throw new Error('useTheme must be used within a ThemeProvider');
	}
	return context;
}
