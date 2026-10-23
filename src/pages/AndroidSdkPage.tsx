import {DocPage, H2, InlineCode, P} from '@/components/DocPage';

export function AndroidSdkPage() {
	return (
		<DocPage
			title="Android SDK"
			description="Integrate ComRaid push on Android with the Maven package com.comraid:comraid."
		>
			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					Add <InlineCode>com.comraid:comraid</InlineCode> from Maven. Full
					install steps land with the Android method reference.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Getting started</H2>
				<P>
					Initialize with a publishable app id (<InlineCode>cr_app_...</InlineCode>
					), then login to bind the device Subscription. Getting-started
					walkthrough coming soon.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Method reference</H2>
				<P>
					Hand-written method reference for the public Android surface is coming
					soon.
				</P>
			</section>
		</DocPage>
	);
}
