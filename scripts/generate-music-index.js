import fs from 'node:fs';
import path from 'node:path';

const MUSIC_DIR = 'static/music';
const INDEX_FILE = path.join(MUSIC_DIR, 'index.json');
const AUDIO_EXTENSIONS = new Set(['.mp3', '.ogg', '.wav', '.m4a', '.flac']);

if (!fs.existsSync(MUSIC_DIR)) {
	fs.mkdirSync(MUSIC_DIR, { recursive: true });
}

// Read existing index to preserve human-edited titles/artists
let existingTracks = [];
if (fs.existsSync(INDEX_FILE)) {
	try {
		existingTracks = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
	} catch (e) {
		console.warn('Could not parse existing music index.json, generating fresh:', e.message);
	}
}

const existingByFile = new Map(existingTracks.map((t) => [t.file, t]));

const files = fs.readdirSync(MUSIC_DIR);
const audioFiles = files.filter((f) => AUDIO_EXTENSIONS.has(path.extname(f).toLowerCase())).sort();

let changed = false;
const updatedTracks = audioFiles.map((file, idx) => {
	const relPath = `music/${file}`;
	const existing = existingByFile.get(relPath);

	if (existing) {
		return existing;
	}

	changed = true;
	const id = String(idx + 1).padStart(2, '0');
	const baseName = path.basename(file, path.extname(file));
	const cleanTitle = baseName
		.replace(/[-_]+/g, ' ')
		.replace(/([a-z])([A-Z])/g, '$1 $2')
		.toUpperCase();

	return {
		id,
		title: cleanTitle,
		artist: 'Demoscene Archive',
		file: relPath
	};
});

// Check if any deleted files were in existingTracks
if (updatedTracks.length !== existingTracks.length) {
	changed = true;
}

fs.writeFileSync(INDEX_FILE, JSON.stringify(updatedTracks, null, '\t') + '\n', 'utf8');
console.log(`[MUSIC INDEX] Synced ${updatedTracks.length} track(s) in ${INDEX_FILE}`);
