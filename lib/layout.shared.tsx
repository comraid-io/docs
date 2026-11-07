import Image from 'next/image';
import type {BaseLayoutProps} from 'fumadocs-ui/layouts/shared';
import {apiBase, appName} from './shared';

export function baseOptions(): BaseLayoutProps {
	return {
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
				type: 'button',
				text: 'API',
				url: apiBase,
				external: true,
			},
			{
				text: 'Privacy',
				url: '/privacy',
			},
		],
	};
}
