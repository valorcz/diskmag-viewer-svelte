/**
 * Fiction Dialogue Transformer
 *
 * Enhances quotes in #fiction articles without modifying original Markdown files.
 * Transforms dialogue quotes inside paragraphs and lists into semantic spans
 * with demoscene typography styling.
 */

export function isFictionArticle(metadata?: {
	labels?: string[];
	category?: string;
	enhanceDialogue?: boolean;
	enhanceFictionDialogue?: boolean;
}): boolean {
	if (!metadata) return false;
	// 1. Explicit frontmatter override always takes highest precedence
	if (typeof metadata.enhanceDialogue === 'boolean') {
		return metadata.enhanceDialogue;
	}
	if (typeof metadata.enhanceFictionDialogue === 'boolean') {
		return metadata.enhanceFictionDialogue;
	}
	// 2. Automatic fallback: detect fiction/literature in labels or category
	const hasLabel = metadata.labels?.some((l) =>
		['fiction', 'literature', 'story', 'parody'].includes(l.toLowerCase())
	);
	const hasCategory = metadata.category?.toLowerCase().includes('fiction') ?? false;
	return Boolean(hasLabel || hasCategory);
}

export function enhanceFictionDialogue(html: string): string {
	// Only target paragraph (<p>) and list item (<li>) contents, keeping <pre> and <code> intact
	return html.replace(
		/<(p|li)([^>]*)>([\s\S]*?)<\/\1>/gi,
		(match: string, tag: string, attrs: string, inner: string) => {
			// Match paired quotes: &quot;...&quot;, "...", “...”, or „...“
			const replaced = inner.replace(
				/(?:&quot;|“|„)([\s\S]*?)(?:&quot;|”|“)/g,
				(_qMatch: string, quoteText: string) => {
					// Handle nested inner single quotes: &#39;...&#39;, '...', or ‘...’
					const subReplaced = quoteText.replace(
						/(?:&#39;|‘)([\s\S]*?)(?:&#39;|’)/g,
						(_sMatch: string, innerText: string) =>
							`<span class="fiction-subquote"><span class="quote-mark single open">‘</span>${innerText}<span class="quote-mark single close">’</span></span>`
					);
					return `<span class="fiction-dialogue"><span class="quote-mark open">“</span>${subReplaced}<span class="quote-mark close">”</span></span>`;
				}
			);
			return `<${tag}${attrs}>${replaced}</${tag}>`;
		}
	);
}
