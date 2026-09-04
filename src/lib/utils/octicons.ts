// @ts-expect-error @primer/octicons does not ship TypeScript declaration files
import primerOcticons from '@primer/octicons';
import { gemoji } from 'gemoji';

interface OcticonDefinition {
	toSVG: (options?: Record<string, any>) => string;
	keywords?: string[];
	heights?: Record<string, any>;
}

const octicons = primerOcticons as unknown as Record<string, OcticonDefinition>;

/**
 * Custom 16x16 Octicon-style SVG for floppy disk (retro demoscene staple).
 * Adheres to the Primer 16x16 grid and 1.5px corner radius aesthetic.
 */
const CUSTOM_ICONS: Record<string, string> = {
	floppy_disk: `<svg version="1.1" width="16" height="16" viewBox="0 0 16 16" class="octicon octicon-floppy" aria-hidden="true" data-component="Octicon"><path fill-rule="evenodd" d="M2.5 1A1.5 1.5 0 0 0 1 2.5v11A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5V4.414a1.5 1.5 0 0 0-.44-1.06L12.646 1.44A1.5 1.5 0 0 0 11.586 1H2.5Zm1 1.5h7v3.25a.75.75 0 0 1-.75.75h-5.5a.75.75 0 0 1-.75-.75V2.5ZM5.5 3v2h2V3h-2ZM3.75 9h8.5a.75.75 0 0 1 .75.75v3.75H3V9.75a.75.75 0 0 1 .75-.75Zm1.25 1.5v2.5h6v-2.5H5Z"></path></svg>`
};

/**
 * Mapping table from GitHub Markdown emoji shortcodes to Primer Octicon icon identifiers.
 */
const EMOJI_TO_OCTICON: Record<string, string> = {
	// Stars & Sparkles
	star: 'star-fill',
	star2: 'star-fill',
	sparkles: 'sparkles-fill',
	sparkle: 'sparkle-fill',
	glowing_star: 'star-fill',
	dizzy: 'star',
	shooting_star: 'feed-star',

	// Rockets & Space
	rocket: 'rocket',
	flying_saucer: 'telescope',
	satellite: 'broadcast',

	// Energy, Electricity & Fire
	zap: 'zap',
	lightning: 'zap',
	electric_plug: 'plug',
	fire: 'flame',
	flame: 'flame',
	boom: 'flame',
	collision: 'flame',

	// Checks & Verification
	white_check_mark: 'check-circle-fill',
	heavy_check_mark: 'check',
	check: 'check',
	ballot_box_with_check: 'checkbox',
	checkmark: 'check',
	verified: 'verified',

	// Errors & Warnings
	x: 'x-circle-fill',
	heavy_multiplication_x: 'x',
	cross_mark: 'x',
	negative_squared_cross_mark: 'x-circle-fill',
	warning: 'alert-fill',
	alert: 'alert-fill',
	caution: 'alert',
	stop_sign: 'stop',
	no_entry: 'blocked',
	no_entry_sign: 'circle-slash',

	// Tech, Terminal & Hardware
	floppy_disk: 'floppy_disk',
	computer: 'device-desktop',
	desktop_computer: 'device-desktop',
	laptop: 'device-desktop',
	terminal: 'terminal',
	keyboard: 'command-palette',
	mouse: 'crosshairs',
	code: 'code',
	gear: 'gear',
	gears: 'gear',
	cog: 'gear',
	wrench: 'tools',
	tools: 'tools',
	hammer_and_wrench: 'tools',
	bug: 'bug',
	package: 'package',
	server: 'server',
	cpu: 'cpu',
	microchip: 'cpu',
	database: 'database',
	cd: 'file-media',
	dvd: 'file-media',
	minidisc: 'file-media',

	// Arrows & Navigation
	right: 'arrow-right',
	arrow_right: 'arrow-right',
	left: 'arrow-left',
	arrow_left: 'arrow-left',
	up: 'arrow-up',
	arrow_up: 'arrow-up',
	down: 'arrow-down',
	arrow_down: 'arrow-down',
	arrow_forward: 'arrow-right',
	arrow_backward: 'arrow-left',
	arrows_counterclockwise: 'sync',
	repeat: 'sync',
	sync: 'sync',

	// Reading & Documents
	book: 'book',
	books: 'book',
	open_book: 'book',
	notebook: 'book',
	memo: 'pencil',
	pencil: 'pencil',
	pencil2: 'pencil',
	page_facing_up: 'file',
	file_folder: 'file-directory-fill',
	folder: 'file-directory-fill',
	clipboard: 'paste',
	scroll: 'history',

	// Communication & Messages
	speech_balloon: 'comment',
	thought_balloon: 'comment-discussion',
	comment: 'comment',
	chat: 'chat',
	envelope: 'mail',
	email: 'mail',
	mail: 'mail',
	inbox_tray: 'inbox',
	outbox_tray: 'inbox',
	mega: 'broadcast',
	loudspeaker: 'broadcast',

	// Media & Sound
	sound: 'unmute',
	speaker: 'unmute',
	mute: 'mute',
	volume: 'unmute',
	play: 'play',
	camera: 'device-camera',
	video_camera: 'device-camera-video',

	// Security & Status
	lock: 'lock',
	unlock: 'unlock',
	key: 'key',
	shield: 'shield',
	bell: 'bell-fill',
	bell_slash: 'bell-slash',
	pin: 'pin',
	pushpin: 'pin',
	link: 'link',

	// Time
	clock: 'clock',
	clock1: 'clock',
	hourglass: 'hourglass',
	calendar: 'calendar',

	// Social & Reactions
	thumbsup: 'thumbsup',
	'+1': 'thumbsup',
	thumbsdown: 'thumbsdown',
	'-1': 'thumbsdown',
	heart: 'heart-fill',
	green_heart: 'heart-fill',
	blue_heart: 'heart-fill',
	red_heart: 'heart-fill',
	broken_heart: 'heart',
	eyes: 'eye',
	eye: 'eye',
	smiley: 'smiley',
	smile: 'smiley',
	grin: 'smiley',

	// Achievements & Badges
	trophy: 'trophy',
	mortar_board: 'mortar-board',
	graduation_cap: 'mortar-board',
	gift: 'gift',
	tag: 'tag',
	bulb: 'light-bulb',
	light_bulb: 'light-bulb',
	gem: 'diamond',
	diamond: 'diamond',
	crystal_ball: 'telescope',

	// Environment & Misc
	globe_with_meridians: 'globe',
	earth_americas: 'globe',
	earth_africa: 'globe',
	earth_asia: 'globe',
	moon: 'moon',
	sun: 'sun',
	sunny: 'sun',
	cloud: 'cloud',
	search: 'search',
	magnifying_glass: 'search',
	wastebasket: 'trash',
	trash: 'trash',
	info: 'info',
	information_source: 'info',
	question: 'question',
	hash: 'number',
	number: 'number'
};

/**
 * Builds the emoji map for `marked-emoji`.
 * Includes all standard `gemoji` shortcodes as well as custom aliases.
 */
export function buildEmojiMap(): Record<string, string> {
	const map: Record<string, string> = {};

	// Populate from standard gemoji
	for (const item of gemoji) {
		for (const name of item.names) {
			map[name] = item.emoji;
		}
	}

	// Ensure all mapped shortcodes and custom icons are recognized
	for (const key of Object.keys(EMOJI_TO_OCTICON)) {
		if (!map[key]) {
			map[key] = key;
		}
	}

	for (const key of Object.keys(CUSTOM_ICONS)) {
		if (!map[key]) {
			map[key] = key;
		}
	}

	return map;
}

/**
 * Render a monochromatic GitHub Primer Octicon SVG or fallback for a given emoji token.
 */
export function renderOcticon(token: { name: string; raw?: string; emoji?: string }): string {
	const name = token.name;

	// 1. Check custom SVG icons
	if (CUSTOM_ICONS[name]) {
		return `<span class="diskmag-octicon" aria-label="${name}" role="img">${CUSTOM_ICONS[name]}</span>`;
	}

	// 2. Resolve Octicon identifier
	let octiconKey: string | undefined = EMOJI_TO_OCTICON[name];

	if (!octiconKey) {
		if (octicons[name]) {
			octiconKey = name;
		} else {
			const kebab = name.replace(/_/g, '-');
			if (octicons[kebab]) {
				octiconKey = kebab;
			}
		}
	}

	// 3. Render official Primer Octicon SVG
	if (octiconKey && octicons[octiconKey]) {
		const svg = octicons[octiconKey].toSVG({
			width: 16,
			height: 16,
			'aria-hidden': 'true'
		});
		return `<span class="diskmag-octicon" aria-label="${name}" role="img">${svg}</span>`;
	}

	// 4. Graceful monochrome fallback if no vector Octicon equivalent exists
	const fallbackChar = token.emoji || token.raw || name;
	return `<span class="diskmag-octicon fallback" aria-label="${name}" role="img">${fallbackChar}</span>`;
}
