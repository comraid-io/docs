import type {Metadata, Viewport} from 'next';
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

export const metadata: Metadata = {
	icons: {
		icon: [
			{url: '/favicon.ico', sizes: 'any'},
			{url: '/favicon.svg', type: 'image/svg+xml'},
		],
		apple: [{url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png'}],
	},
	manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
	themeColor: '#10100c',
};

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
