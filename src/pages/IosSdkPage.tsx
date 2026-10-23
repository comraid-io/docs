import {DocPage, H2, InlineCode, P} from '@/components/DocPage';

export function IosSdkPage() {
	return (
		<DocPage
			title="iOS SDK"
			description="Integrate ComRaid push on iOS with the Swift Package ComRaid."
		>
			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					Add the Swift Package <InlineCode>ComRaid</InlineCode>. Full install
					steps land with the iOS method reference.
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
					Hand-written method reference for the public iOS surface is coming soon.
				</P>
			</section>
		</DocPage>
	);
}
