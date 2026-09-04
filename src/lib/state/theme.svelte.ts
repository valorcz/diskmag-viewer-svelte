import {
	hexToRgb,
	rgbToString,
	computeEffectiveAccent,
	computeSecondaryAccent,
	computeHoverAccent
} from '$lib/utils/color';
import { configState } from './config.svelte';

export type ThemeMode = 'dark' | 'light';

export class ThemeState {
	theme = $state<ThemeMode>(
		typeof window !== 'undefined' && window.localStorage?.getItem('diskmag-theme') === 'light'
			? 'light'
			: 'dark'
	);

	get rawAccentColor(): string {
		return configState.config.accentColor || '#38bdf8';
	}

	get accentColor(): string {
		if (this.theme === 'light') {
			if (configState.config.accentColorLight) {
				return configState.config.accentColorLight;
			}
			return computeEffectiveAccent(this.rawAccentColor, false);
		}
		return this.rawAccentColor;
	}

	get accentRgb(): string {
		const rgb = hexToRgb(this.accentColor);
		return rgbToString(rgb);
	}

	get accentSecondary(): string {
		if (this.theme === 'light') {
			if (configState.config.accentSecondaryLight) {
				return configState.config.accentSecondaryLight;
			}
			if (configState.config.accentSecondary) {
				return computeEffectiveAccent(configState.config.accentSecondary, false);
			}
			return computeSecondaryAccent(this.rawAccentColor, false);
		}
		if (configState.config.accentSecondary) {
			return configState.config.accentSecondary;
		}
		return computeSecondaryAccent(this.rawAccentColor, true);
	}

	get accentSecondaryRgb(): string {
		const rgb = hexToRgb(this.accentSecondary);
		return rgbToString(rgb);
	}

	get accentHover(): string {
		return computeHoverAccent(this.accentColor, this.theme === 'dark');
	}

	toggleTheme(): void {
		this.theme = this.theme === 'dark' ? 'light' : 'dark';
		if (typeof localStorage !== 'undefined') {
			try {
				localStorage.setItem('diskmag-theme', this.theme);
			} catch (_) {}
		}
	}

	setTheme(mode: ThemeMode): void {
		this.theme = mode;
		if (typeof localStorage !== 'undefined') {
			try {
				localStorage.setItem('diskmag-theme', this.theme);
			} catch (_) {}
		}
	}
}

export const themeState = new ThemeState();
