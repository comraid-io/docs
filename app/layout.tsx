import {RootProvider} from 'fumadocs-ui/provider/next';
import {Geist, Geist_Mono} from 'next/font/google';
import {ClarityInit} from '@/components/clarity-init';
import {CookieConsent} from '@/components/cookie-consent';
import './global.css';

const geist = Geist({
	subsets: ['latin'],
	variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
	subsets: ['latin'],
	variable: '--font-geist-mono',
});

export default function Layout({children}: LayoutProps<'/'>) {
	return (
		<html
			lang="en"
			className={`${geist.variable} ${geistMono.variable}`}
			suppressHydrationWarning
		>
			<body className="flex min-h-screen flex-col font-sans antialiased">
				<ClarityInit />
				<RootProvider>{children}</RootProvider>
				<CookieConsent />
			</body>
		</html>
	);
}
