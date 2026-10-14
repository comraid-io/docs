import {useEffect, useState} from 'react';
import {Check, Copy} from 'lucide-react';
import {cn} from '@/lib/utils';

type CodeBlockProps = {
	code: string;
	language?: string;
	className?: string;
};

export function CodeBlock({code, language = 'http', className}: CodeBlockProps) {
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!copied) return;
		const id = window.setTimeout(() => setCopied(false), 1600);
		return () => window.clearTimeout(id);
	}, [copied]);

	async function onCopy() {
		await navigator.clipboard.writeText(code.trim());
		setCopied(true);
	}

	return (
		<div
			className={cn(
				'group relative overflow-hidden rounded-xl border border-border bg-code',
				className,
			)}
		>
			<div className="flex items-center justify-between border-b border-border px-4 py-2">
				<span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
					{language}
				</span>
				<button
					type="button"
					onClick={onCopy}
					className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
				>
					{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
					{copied ? 'Copied' : 'Copy'}
				</button>
			</div>
			<pre className="overflow-x-auto p-4 text-[13px] leading-6 text-code-foreground">
				<code className="font-mono">{code.trim()}</code>
			</pre>
		</div>
	);
}
