import fs from 'node:fs';
import path from 'node:path';
import { gemoji } from 'gemoji';
import yaml from 'yaml';

// Build valid emoji shortcode set
const validEmojis = new Set();
for (const item of gemoji) {
	for (const name of item.names) {
		validEmojis.add(name);
	}
}

const ISSUES_DIR = 'static/issues';
const INDEX_PATH = path.join(ISSUES_DIR, 'index.json');

// Color helpers for terminal
const c = {
	reset: '\x1b[0m',
	bold: '\x1b[1m',
	dim: '\x1b[2m',
	green: '\x1b[32m',
	yellow: '\x1b[33m',
	red: '\x1b[31m',
	cyan: '\x1b[36m',
	magenta: '\x1b[35m'
};

console.log(
	`\n${c.bold}${c.cyan}================================================================${c.reset}`
);
console.log(
	`${c.bold}${c.cyan}     DISK//MAG ARTICLE STYLE & PERFORMANCE LINTER / AUDITOR     ${c.reset}`
);
console.log(
	`${c.bold}${c.cyan}================================================================${c.reset}\n`
);

let totalErrors = 0;
let totalWarnings = 0;

if (!fs.existsSync(INDEX_PATH)) {
	console.error(`${c.red}[FATAL] Index file not found: ${INDEX_PATH}${c.reset}`);
	process.exit(1);
}

let indexEntries = [];
try {
	indexEntries = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
} catch (e) {
	console.error(`${c.red}[FATAL] Failed to parse index.json: ${e.message}${c.reset}`);
	process.exit(1);
}

// Check for orphaned .md files
const allMdFiles = fs.readdirSync(ISSUES_DIR).filter((f) => f.endsWith('.md'));
const indexedFiles = new Set(indexEntries.map((e) => path.basename(e.file)));

for (const f of allMdFiles) {
	if (!indexedFiles.has(f)) {
		console.log(
			`${c.yellow}[WARN] Orphaned Markdown file not listed in index.json: ${f}${c.reset}`
		);
		totalWarnings++;
	}
}

// Performance thresholds for chunking
const CHUNK_CONFIG = {
	WARN_LARGE_CHARS: 14000, // ~2,200 words: chunk might cause DOM lag when rendered
	ERROR_LARGE_CHARS: 25000, // ~4,000 words: definitely needs an <h2> split
	WARN_SMALL_CHARS: 50 // Too tiny, indicates accidental empty heading
};

for (const entry of indexEntries) {
	const filePath = path.join('static', entry.file);
	const articleId = entry.id;
	const title = entry.title;

	const errors = [];
	const warnings = [];

	if (!fs.existsSync(filePath)) {
		errors.push(`File does not exist on disk: ${filePath}`);
		totalErrors++;
		printArticleReport(articleId, title, filePath, errors, warnings, null);
		continue;
	}

	const raw = fs.readFileSync(filePath, 'utf8');

	// 0. Frontmatter validation
	let markdownBody = raw;
	const frontmatterMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
	if (!frontmatterMatch) {
		errors.push('Missing YAML frontmatter block (--- ... ---)');
	} else {
		markdownBody = frontmatterMatch[2];
		try {
			const fm = yaml.parse(frontmatterMatch[1]) || {};
			const authors = fm.authors ?? fm.author;
			if (!authors || (Array.isArray(authors) && authors.length === 0)) {
				errors.push('Frontmatter missing required field: "authors"');
			}
			const created = fm.created ?? fm.date;
			if (!created) {
				errors.push('Frontmatter missing required field: "created"');
			}
		} catch (err) {
			errors.push(`YAML frontmatter parse error: ${err.message}`);
		}
	}

	// Strip fenced code blocks to avoid false positives on headings within code examples
	const textWithoutCode = markdownBody.replace(/^```[^\n]*\n[\s\S]*?\n```[^\n]*/gm, '');
	// 1. Heading checks
	const lines = textWithoutCode.split('\n');
	let h1Count = 0;
	let h1Line = -1;
	let hasH2 = false;
	let seenH1 = false;
	let seenH2 = false;

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();
		if (/^#\s+/.test(line)) {
			h1Count++;
			if (h1Line === -1) h1Line = i + 1;
			seenH1 = true;
		} else if (/^##\s+/.test(line)) {
			hasH2 = true;
			seenH2 = true;
		} else if (/^###\s+/.test(line)) {
			if (!seenH2 && seenH1) {
				warnings.push(
					`Line ${i + 1}: Heading level skipped (H3 used before any H2 section heading)`
				);
			}
		}
	}

	if (h1Count === 0) {
		errors.push('Missing top-level H1 heading (# Title)');
	} else if (h1Count > 1) {
		warnings.push(`Multiple H1 headings found (${h1Count}). Recommended: exactly 1 H1 per article`);
	}

	if (!hasH2) {
		warnings.push(
			'No H2 section headings (##) found. Article will render as a single chunk and will lack Table of Contents entries.'
		);
	}

	// 2. Unclosed code fences
	const codeFenceMatches = markdownBody.match(/^\x60{3}/gm) || [];
	if (codeFenceMatches.length % 2 !== 0) {
		errors.push(
			`Unclosed code fence block (found ${codeFenceMatches.length} triple-backticks, expected an even count)`
		);
	}

	// 3. Emoji shortcodes check (excluding code blocks)
	const emojiTokens = textWithoutCode.match(/:[a-zA-Z0-9_+-]+:/g) || [];
	const unrecognized = [];
	for (const token of emojiTokens) {
		const name = token.slice(1, -1);
		if (!validEmojis.has(name) && !token.includes('//') && name.length > 1) {
			unrecognized.push(token);
		}
	}
	if (unrecognized.length > 0) {
		warnings.push(
			`Unrecognized emoji shortcode(s): ${[...new Set(unrecognized)].slice(0, 5).join(', ')}`
		);
	}

	// 4. Performance & Chunk analysis (Simulate splitting on # and ##)
	const rawChunks = textWithoutCode.split(/(?=^#{1,2}\s)/gm).filter((c) => c.trim().length > 0);
	const chunkStats = [];

	for (let idx = 0; idx < rawChunks.length; idx++) {
		const ch = rawChunks[idx];
		const charLen = ch.length;
		const isH1 = /^#\s/.test(ch.trim());
		const headingMatch = ch.match(/^(#{1,2})\s+(.+)/m);
		const headingText = headingMatch ? headingMatch[2].trim().slice(0, 32) : `Chunk ${idx + 1}`;

		chunkStats.push({ id: idx, charLen, heading: headingText });

		if (charLen > CHUNK_CONFIG.ERROR_LARGE_CHARS) {
			errors.push(
				`Chunk "${headingText}" is critically large (${charLen.toLocaleString()} chars). Split with ## headings to avoid virtualization lag.`
			);
		} else if (charLen > CHUNK_CONFIG.WARN_LARGE_CHARS) {
			warnings.push(
				`Chunk "${headingText}" is very long (${charLen.toLocaleString()} chars). Consider adding a ## heading.`
			);
		} else if (
			!isH1 &&
			idx > 0 &&
			charLen < CHUNK_CONFIG.WARN_SMALL_CHARS &&
			idx < rawChunks.length - 1
		) {
			warnings.push(
				`Chunk "${headingText}" is very short (${charLen} chars). May cause micro-chunk fragmentation.`
			);
		}
	}

	// 5. General metrics
	const words = markdownBody.trim().split(/\s+/).filter(Boolean).length;
	const readingTimeMin = Math.max(1, Math.ceil(words / 200));

	totalErrors += errors.length;
	totalWarnings += warnings.length;

	printArticleReport(articleId, title, filePath, errors, warnings, {
		words,
		readingTimeMin,
		chunks: rawChunks.length,
		avgChunk: Math.round(markdownBody.length / Math.max(1, rawChunks.length)),
		maxChunk: Math.max(0, ...chunkStats.map((c) => c.charLen))
	});
}

function printArticleReport(id, title, filePath, errors, warnings, stats) {
	const status =
		errors.length > 0
			? `${c.red}[FAIL]`
			: warnings.length > 0
				? `${c.yellow}[WARN]`
				: `${c.green}[PASS]`;
	console.log(`${status} ${c.bold}#${id}: ${title}${c.reset} ${c.dim}(${filePath})${c.reset}`);

	if (stats) {
		console.log(
			`       ${c.dim}Words: ${stats.words.toLocaleString()} | Reading: ~${stats.readingTimeMin} min | Chunks: ${stats.chunks} | Avg Chunk: ${stats.avgChunk} chars | Max: ${stats.maxChunk} chars${c.reset}`
		);
	}

	for (const e of errors) {
		console.log(`       ${c.red}✖ ERROR: ${e}${c.reset}`);
	}
	for (const w of warnings) {
		console.log(`       ${c.yellow}▲ WARN:  ${w}${c.reset}`);
	}
	console.log();
}

console.log(
	`${c.bold}${c.cyan}----------------------------------------------------------------${c.reset}`
);
console.log(
	`${c.bold}SUMMARY:${c.reset} ${totalErrors === 0 ? `${c.green}ALL AUDITS PASSED${c.reset}` : `${c.red}ISSUES DETECTED${c.reset}`} // Total Errors: ${totalErrors}, Warnings: ${totalWarnings}`
);
console.log(
	`${c.bold}${c.cyan}================================================================${c.reset}\n`
);

if (totalErrors > 0) {
	process.exit(1);
} else {
	process.exit(0);
}
