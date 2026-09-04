import { base } from '$app/paths';

export interface DiskmagConfig {
	enableStarfield: boolean;
	enableVisualizer: boolean;
	musicUrl: string;
	debug: boolean;
	theme: 'dark' | 'light';
	accentColor: string;
	accentColorLight?: string;
	accentSecondary?: string;
	accentSecondaryLight?: string;
	enhanceFictionDialogue: boolean;
}

export const DEFAULT_CONFIG: DiskmagConfig = {
	enableStarfield: true,
	enableVisualizer: true,
	musicUrl: '/music01.mp3',
	debug: false,
	theme: 'dark',
	accentColor: '#38bdf8',
	accentColorLight: '',
	accentSecondary: '',
	accentSecondaryLight: '',
	enhanceFictionDialogue: true
};

export class ConfigState {
	config = $state<DiskmagConfig>(DEFAULT_CONFIG);
	isLoaded = $state(false);

	async load(): Promise<void> {
		try {
			const configRes = await fetch(`${base}/config.json`).catch(() => null);

			if (configRes && configRes.ok) {
				const text = await configRes.text();
				// Strip block comments /* ... */
				let cleanJson = text.replace(/\/\*[\s\S]*?\*\//g, '');
				// Strip single-line comments // ... outside string literals
				cleanJson = cleanJson
					.split('\n')
					.map((line) => {
						let inString = false;
						let quoteChar = '';
						for (let i = 0; i < line.length - 1; i++) {
							if ((line[i] === '"' || line[i] === "'") && (i === 0 || line[i - 1] !== '\\')) {
								if (!inString) {
									inString = true;
									quoteChar = line[i];
								} else if (line[i] === quoteChar) {
									inString = false;
								}
							}
							if (!inString && line[i] === '/' && line[i + 1] === '/') {
								return line.slice(0, i);
							}
						}
						return line;
					})
					.join('\n')
					.replace(/,(\s*[}\]])/g, '$1');

				const json = JSON.parse(cleanJson);
				this.config = { ...DEFAULT_CONFIG, ...json };
			}
		} catch (e) {
			console.warn('Diskmag configuration load failed, using defaults', e);
		} finally {
			this.isLoaded = true;
		}
	}
}

export const configState = new ConfigState();
