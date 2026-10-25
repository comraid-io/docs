export const API_BASE = 'https://api.comraid.io';

export type NavItem = {
	title: string;
	href: string;
};

export type NavSection = {
	title: string;
	items: NavItem[];
};

export const navSections: NavSection[] = [
	{
		title: 'Get Started',
		items: [
			{title: 'Getting started', href: '/'},
			{title: 'Authentication', href: '/authentication'},
			{title: 'Push providers', href: '/fcm-setup'},
			{title: 'Migrate from OneSignal', href: '/migration/onesignal'},
			{
				title: 'Migrate from RNFirebase',
				href: '/migration/rnfirebase',
			},
		],
	},
	{
		title: 'SDKs',
		items: [
			{title: 'Node', href: '/sdks/node'},
			{title: 'Android', href: '/sdks/android'},
			{title: 'iOS', href: '/sdks/ios'},
			{title: 'React Native', href: '/sdks/react-native'},
		],
	},
	{
		title: 'Guides',
		items: [
			{title: 'Contacts', href: '/contacts'},
			{title: 'Contact attributes', href: '/attributes'},
			{title: 'Endpoints', href: '/endpoints'},
			{title: 'Notifications', href: '/notifications'},
			{title: 'Segments', href: '/segments'},
			{title: 'Acknowledgements', href: '/acknowledgements'},
		],
	},
	{
		title: 'Dashboard',
		items: [
			{title: 'Overview', href: '/dashboard'},
			{title: 'Auth and workspace', href: '/dashboard/auth'},
			{title: 'Push', href: '/dashboard/push'},
			{title: 'Contacts and segments', href: '/dashboard/audience'},
			{title: 'Keys and app id', href: '/dashboard/keys'},
		],
	},
	{
		title: 'Reference',
		items: [
			{title: 'API reference', href: '/api-reference'},
			{title: 'Errors', href: '/errors'},
			{title: 'Rate Limits', href: '/rate-limits'},
			{title: 'Notification attribution', href: '/attribution'},
		],
	},
];

export const pageOrder = navSections.flatMap((section) => section.items);
