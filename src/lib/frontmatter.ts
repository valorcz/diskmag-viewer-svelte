import yaml from 'yaml';

export interface Author {
	name: string;
	handle?: string;
}

export interface ArticleMetadata {
	id: string;
	title: string;
	authors: Author[];
	created: string;
	updated?: string;
	category?: string;
	labels?: string[];
	music?: string;
	summary?: string;
	file?: string;
	date?: string;
	[key: string]: any;
}

export function parseFrontmatter(rawMarkdown: string): {
	metadata: Partial<ArticleMetadata>;
	body: string;
} {
	const match = rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
	if (!match) {
		return { metadata: {}, body: rawMarkdown };
	}

	try {
		const parsed = yaml.parse(match[1]) || {};
		return {
			metadata: normalizeMetadata(parsed),
			body: match[2]
		};
	} catch (err) {
		console.warn('Failed to parse YAML frontmatter:', err);
		return { metadata: {}, body: match[2] };
	}
}

export function normalizeMetadata(raw: any): Partial<ArticleMetadata> {
	if (!raw || typeof raw !== 'object') return {};

	// Normalize authors into { name: string, handle?: string }[]
	let authors: Author[] = [];
	const rawAuthors = raw.authors ?? raw.author;
	if (Array.isArray(rawAuthors)) {
		authors = rawAuthors.map((a) => {
			if (typeof a === 'string') {
				const match = a.match(/^(.+?)(?:\s*\(@?([a-zA-Z0-9_-]+)\))?$/);
				return match ? { name: match[1].trim(), handle: match[2] } : { name: a };
			}
			return { name: a.name || 'Unknown', handle: a.handle || a.nickname };
		});
	} else if (typeof rawAuthors === 'string') {
		const match = rawAuthors.match(/^(.+?)(?:\s*\(@?([a-zA-Z0-9_-]+)\))?$/);
		authors = [match ? { name: match[1].trim(), handle: match[2] } : { name: rawAuthors }];
	} else if (rawAuthors && typeof rawAuthors === 'object') {
		authors = [
			{
				name: rawAuthors.name || 'Unknown',
				handle: rawAuthors.handle || rawAuthors.nickname
			}
		];
	}

	// Normalize created and updated dates
	let created = raw.created ? String(raw.created) : raw.date ? String(raw.date) : '';
	let updated = raw.updated ? String(raw.updated) : undefined;

	// Normalize labels/tags
	let labels: string[] = [];
	const rawLabels = raw.labels ?? raw.tags;
	if (Array.isArray(rawLabels)) {
		labels = rawLabels.map(String);
	} else if (typeof rawLabels === 'string') {
		labels = rawLabels
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
	}

	return {
		...raw,
		authors,
		created,
		updated,
		labels,
		id: raw.id ? String(raw.id) : undefined,
		title: raw.title ? String(raw.title) : undefined,
		category: raw.category ? String(raw.category) : undefined,
		music: raw.music ? String(raw.music) : undefined,
		summary: raw.summary || raw.description ? String(raw.summary || raw.description) : undefined,
		date: created
	};
}
