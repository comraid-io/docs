import Image from 'next/image';
import type {BaseLayoutProps} from 'fumadocs-ui/layouts/shared';
import {appName} from './shared';

export function baseOptions(): BaseLayoutProps {
	return {
		// The toggle lives top right (components/mode-toggle.tsx), not in the sidebar.
		themeSwitch: {enabled: false},
		nav: {
			title: (
				<>
					<Image
						alt="ComRaid"
						className="rounded-md"
						height={28}
						priority
						src="/comraid-logo.png"
						width={28}
					/>
					<span>{appName}</span>
				</>
			),
		},
		links: [
			{
				text: 'Privacy',
				url: '/privacy',
			},
			{
				text: 'hello@comraid.io',
				url: 'mailto:hello@comraid.io',
				external: true,
			},
		],
	};
}
