import {DocPage, H2, InlineCode, P} from '@/components/DocPage';

export function NodeSdkPage() {
	return (
		<DocPage
			title="Node SDK"
			description="Server-side ComRaid client for Node.js (@comraid/node)."
		>
			<section className="space-y-3">
				<H2>Install</H2>
				<P>
					Install <InlineCode>@comraid/node</InlineCode> from npm. Full install
					steps land with the Node method reference.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Getting started</H2>
				<P>
					Create a client with a project API key (<InlineCode>cr_sk_...</InlineCode>
					) and call product APIs from your backend. Getting-started walkthrough
					coming soon.
				</P>
			</section>

			<section className="space-y-3">
				<H2>Method reference</H2>
				<P>
					Hand-written method reference for the public Node surface is coming
					soon.
				</P>
			</section>
		</DocPage>
	);
}
