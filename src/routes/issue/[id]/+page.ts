import { error } from '@sveltejs/kit';
import { base } from '$app/paths';
import { marked } from 'marked';
import { markedEmoji } from 'marked-emoji';
import { buildEmojiMap, renderOcticon } from '$lib/utils/octicons';

// Import your index data directly so the builder knows what exists
import issueIndex from '../../../../static/issues/index.json';

// Build GitHub emoji map (supported shortcodes + aliases)
const emojiMap = buildEmojiMap();

marked.use(
	markedEmoji({
		emojis: emojiMap,
		renderer: (token) => renderOcticon(token)
	}),
	{
		gfm: true,
		breaks: false,
		renderer: {
			link(token) {
				const href = token.href || '';
				const title = token.title ? ` title="${token.title}"` : '';
				// Parse inline tokens inside link (e.g. images, bold, formatting)
				const innerHtml = this.parser?.parseInline
					? this.parser.parseInline(token.tokens)
					: token.text;

				// 1. Image links (e.g. asciinema badges): do not format as raw url or append text arrow
				const hasImage = token.tokens && token.tokens.some((t: any) => t.type === 'image');
				if (hasImage) {
					return `<a href="${href}" class="diskmag-link image-link"${title} target="_blank" rel="noopener noreferrer">${innerHtml}</a>`;
				}

				// 2. Raw URLs: Only if the markdown text was literally a bare URL
				const rawText = token.text ? token.text.trim() : '';
				const isRawUrl =
					/^https?:\/\/[^\s]+$/i.test(rawText) &&
					(rawText === href.trim() ||
						rawText.replace(/^https?:\/\//i, '') === href.trim().replace(/^https?:\/\//i, ''));

				if (isRawUrl && /^https?:\/\//i.test(href)) {
					try {
						const url = new URL(href);
						const host = url.hostname.replace(/^www\./i, '');
						const pathAndQuery = url.pathname === '/' ? '' : url.pathname + url.search;
						return `<a href="${href}" class="diskmag-link raw-url" target="_blank" rel="noopener noreferrer" title="${href}"><span class="link-host">${host}</span>${pathAndQuery ? `<span class="link-path">${pathAndQuery}</span>` : ''}<span class="link-icon">↗</span></a>`;
					} catch (_) {
						return `<a href="${href}" class="diskmag-link raw-url" target="_blank" rel="noopener noreferrer"><span class="link-host">${rawText}</span><span class="link-icon">↗</span></a>`;
					}
				}

				return `<a href="${href}" class="diskmag-link"${title} target="_blank" rel="noopener noreferrer">${innerHtml}<span class="ext-arrow">↗</span></a>`;
			}
		}
	}
);

export const prerender = true;

import { parseFrontmatter } from '$lib/frontmatter';
import { isFictionArticle, enhanceFictionDialogue } from '$lib/utils/fiction';

// NEW: Explicitly define the routes to generate
export function entries() {
	return issueIndex.map((issue: any) => ({
		id: issue.id
	}));
}

export const load = async ({ params, fetch }) => {
	try {
		// ... (keep your existing load logic mostly the same) ...

		// OPTIONAL OPTIMIZATION:
		// Since we imported 'issueIndex' above, we can use it here instead
		// of fetching '/issues/index.json' again.
		const issueData = issueIndex.find((i: any) => i.id === params.id);

		if (!issueData) throw error(404, 'Issue ID not found');

		// Fetch the Markdown file (we still need fetch for the file content)
		const cleanPath = issueData.file.startsWith('/') ? issueData.file : `/${issueData.file}`;
		const fileRes = await fetch(`${base}${cleanPath}`);

		if (!fileRes.ok) throw error(404, `File not found: ${cleanPath}`);

		const text = await fileRes.text();
		const { metadata: fileMeta, body } = parseFrontmatter(text);
		const metadata = { ...issueData, ...fileMeta };
		let html = await marked.parse(body);

		// Enhance dialogue quotes for fiction articles without modifying original markdown
		if (isFictionArticle(metadata)) {
			html = enhanceFictionDialogue(html);
		}

		// 1. Split content
		const content = html.split(/(?=<h[1-2])/g);

		// 2. INJECT FOOTER CHUNK
		content.push('<div class="end-marker">END OF LINE</div>');

		const tocItems = content
			.map((chunk: string, index: number) => {
				const match = chunk.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
				return match ? { text: match[2].replace(/<[^>]+>/g, ''), id: index } : null;
			})
			.filter((item): item is { text: string; id: number } => item !== null);

		return {
			content,
			tocItems,
			title: metadata.title || tocItems[0]?.text || 'Issue ' + params.id,
			music: metadata.music || null,
			metadata
		};
	} catch (e) {
		console.error(e);
		throw error(404, 'Could not load issue');
	}
};
