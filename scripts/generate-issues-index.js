#!/usr/bin/env node

/**
 * DISK//MAG Issue Index Generator
 * Scans static/issues/*.md, parses YAML frontmatter, validates required fields
 * (authors, created), and writes a unified catalog to static/issues/index.json.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ISSUES_DIR = path.resolve(__dirname, '../static/issues');
const OUTPUT_FILE = path.join(ISSUES_DIR, 'index.json');

console.log('================================================================');
console.log('      DISK//MAG ISSUE FRONTMATTER SCANNER & INDEX COMPILER       ');
console.log('================================================================\n');

if (!fs.existsSync(ISSUES_DIR)) {
	console.error(`[ERROR] Directory not found: ${ISSUES_DIR}`);
	process.exit(1);
}

const files = fs
	.readdirSync(ISSUES_DIR)
	.filter((f) => f.endsWith('.md') && !f.startsWith('.'))
	.sort();

if (files.length === 0) {
	console.log('[WARN] No markdown articles found in static/issues/');
	process.exit(0);
}

const catalog = [];
let hasErrors = false;

for (const file of files) {
	const filePath = path.join(ISSUES_DIR, file);
	const content = fs.readFileSync(filePath, 'utf-8');

	// Extract frontmatter between --- and ---
	const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);

	if (!match) {
		console.error(`[FAIL] ${file}: Missing YAML frontmatter block (--- ... ---)`);
		hasErrors = true;
		continue;
	}

	let frontmatter;
	try {
		frontmatter = yaml.parse(match[1]) || {};
	} catch (err) {
		console.error(`[FAIL] ${file}: YAML frontmatter parse error:`, err.message);
		hasErrors = true;
		continue;
	}

	const body = match[2];

	// Validate REQUIRED: authors
	const rawAuthors = frontmatter.authors ?? frontmatter.author;
	if (!rawAuthors || (Array.isArray(rawAuthors) && rawAuthors.length === 0)) {
		console.error(`[FAIL] ${file}: Missing REQUIRED frontmatter field: "authors"`);
		hasErrors = true;
		continue;
	}

	// Validate REQUIRED: created date
	const created = frontmatter.created ?? frontmatter.date;
	if (!created) {
		console.error(`[FAIL] ${file}: Missing REQUIRED frontmatter field: "created"`);
		hasErrors = true;
		continue;
	}

	// Normalize authors
	let authors = [];
	if (Array.isArray(rawAuthors)) {
		authors = rawAuthors.map((a) => {
			if (typeof a === 'string') {
				const authorMatch = a.match(/^(.+?)(?:\s*\(@?([a-zA-Z0-9_-]+)\))?$/);
				return authorMatch
					? { name: authorMatch[1].trim(), handle: authorMatch[2] }
					: { name: a.trim() };
			}
			return {
				name: a.name || 'Unknown',
				...(a.handle || a.nickname ? { handle: a.handle || a.nickname } : {})
			};
		});
	} else if (typeof rawAuthors === 'string') {
		const authorMatch = rawAuthors.match(/^(.+?)(?:\s*\(@?([a-zA-Z0-9_-]+)\))?$/);
		authors = [
			authorMatch
				? { name: authorMatch[1].trim(), handle: authorMatch[2] }
				: { name: rawAuthors.trim() }
		];
	} else if (typeof rawAuthors === 'object') {
		authors = [
			{
				name: rawAuthors.name || 'Unknown',
				...(rawAuthors.handle || rawAuthors.nickname
					? { handle: rawAuthors.handle || rawAuthors.nickname }
					: {})
			}
		];
	}

	// Fallback ID from filename: issue01.md -> 01
	let id = frontmatter.id;
	if (!id) {
		const idMatch = file.match(/issue(\d+)\.md$/i);
		id = idMatch ? idMatch[1] : path.basename(file, '.md');
	}
	id = String(id);

	// Fallback Title from first # Heading
	let title = frontmatter.title;
	if (!title) {
		const headingMatch = body.match(/^#\s+(.+)$/m);
		title = headingMatch ? headingMatch[1].trim() : `Issue ${id}`;
	}

	// Normalize labels
	let labels = [];
	const rawLabels = frontmatter.labels ?? frontmatter.tags;
	if (Array.isArray(rawLabels)) {
		labels = rawLabels.map(String);
	} else if (typeof rawLabels === 'string') {
		labels = rawLabels
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
	}

	const entry = {
		id,
		title,
		file: `issues/${file}`,
		date: String(created),
		created: String(created),
		...(frontmatter.updated ? { updated: String(frontmatter.updated) } : {}),
		authors,
		...(frontmatter.category ? { category: String(frontmatter.category) } : {}),
		...(labels.length > 0 ? { labels } : {}),
		...(frontmatter.music ? { music: String(frontmatter.music) } : {}),
		...(frontmatter.summary || frontmatter.description
			? { summary: String(frontmatter.summary || frontmatter.description) }
			: {})
	};

	catalog.push(entry);
	const authorsDisplay = authors
		.map((a) => (a.handle ? `${a.name} (@${a.handle})` : a.name))
		.join(', ');
	console.log(`[PASS] #${id}: "${title}" | By: ${authorsDisplay} | Created: ${created}`);
}

if (hasErrors) {
	console.error('\n[ERROR] One or more articles have invalid or missing frontmatter.');
	process.exit(1);
}

// Sort catalog numerically by id if possible, otherwise alphabetically
catalog.sort((a, b) => {
	const numA = parseInt(a.id, 10);
	const numB = parseInt(b.id, 10);
	if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
	return a.id.localeCompare(b.id);
});

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(catalog, null, '\t') + '\n', 'utf-8');
console.log(`\n[SUCCESS] Generated ${catalog.length} issue entries in static/issues/index.json\n`);
