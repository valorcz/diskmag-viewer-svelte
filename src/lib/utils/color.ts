/**
 * Color Utilities for Demoscene Palette and Duotone Calculations
 */

export interface RGB {
	r: number;
	g: number;
	b: number;
}

export interface HSL {
	h: number;
	s: number;
	l: number;
}

export function hexToRgb(hex: string): RGB {
	const clean = hex.replace('#', '').trim();
	if (clean.length === 3) {
		return {
			r: parseInt(clean[0] + clean[0], 16),
			g: parseInt(clean[1] + clean[1], 16),
			b: parseInt(clean[2] + clean[2], 16)
		};
	}
	const num = parseInt(clean, 16);
	if (isNaN(num) || clean.length !== 6) {
		return { r: 56, g: 189, b: 248 }; // Default Indigo
	}
	return {
		r: (num >> 16) & 255,
		g: (num >> 8) & 255,
		b: num & 255
	};
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
	r /= 255;
	g /= 255;
	b /= 255;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	let h = 0;
	let s = 0;
	const l = (max + min) / 2;

	if (max !== min) {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case r:
				h = (g - b) / d + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / d + 2;
				break;
			case b:
				h = (r - g) / d + 4;
				break;
		}
		h *= 60;
	}
	return { h, s, l };
}

export function hslToHex(h: number, s: number, l: number): string {
	h = ((h % 360) + 360) % 360;
	s = Math.max(0, Math.min(1, s));
	l = Math.max(0, Math.min(1, l));

	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = l - c / 2;
	let r = 0;
	let g = 0;
	let b = 0;

	if (0 <= h && h < 60) {
		r = c;
		g = x;
		b = 0;
	} else if (60 <= h && h < 120) {
		r = x;
		g = c;
		b = 0;
	} else if (120 <= h && h < 180) {
		r = 0;
		g = c;
		b = x;
	} else if (180 <= h && h < 240) {
		r = 0;
		g = x;
		b = c;
	} else if (240 <= h && h < 300) {
		r = x;
		g = 0;
		b = c;
	} else if (300 <= h && h < 360) {
		r = c;
		g = 0;
		b = x;
	}

	const toHex = (n: number) =>
		Math.round((n + m) * 255)
			.toString(16)
			.padStart(2, '0');
	return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Computes standard relative luminance according to WCAG 2.1 specifications.
 */
export function getRelativeLuminance(r: number, g: number, b: number): number {
	const a = [r, g, b].map((v) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
	});
	return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Computes the contrast ratio between two hex colors (e.g. text against background).
 * Returns a value between 1 (no contrast) and 21 (black on white).
 */
export function getContrastRatio(hex1: string, hex2: string): number {
	const rgb1 = hexToRgb(hex1);
	const rgb2 = hexToRgb(hex2);
	const l1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
	const l2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);
	const lighter = Math.max(l1, l2);
	const darker = Math.min(l1, l2);
	return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Calibrates a hue and saturation for light mode backgrounds (default #f8f9fa)
 * to ensure crisp, readable ink contrast meeting WCAG AA (>= 4.6:1).
 * Preserves the original hue family and delivers high ink saturation.
 */
export function calibrateForLightMode(
	h: number,
	s: number,
	minContrast = 4.6,
	bgHex = '#f8f9fa'
): string {
	const sat = Math.max(0.8, Math.min(0.98, s));
	let l = 0.42;
	let hex = hslToHex(h, sat, l);
	let cr = getContrastRatio(hex, bgHex);

	// Decrement lightness until contrast threshold is reached
	while (cr < minContrast && l > 0.12) {
		l -= 0.01;
		hex = hslToHex(h, sat, l);
		cr = getContrastRatio(hex, bgHex);
	}
	return hex;
}

/**
 * Computes the effective primary accent color based on theme mode.
 * In Dark Mode: Preserves the authentic glowing demoscene/neon color.
 * In Light Mode: If the accent is too light, automatically calibrates it into a rich,
 * high-contrast ink tone meeting WCAG AA standards (>= 4.6:1).
 */
export function computeEffectiveAccent(
	primaryHex: string,
	isDark: boolean = true,
	bgHex = '#f8f9fa'
): string {
	if (isDark) {
		return primaryHex;
	}

	// If the user's color already has sufficient contrast on light background, preserve it
	if (getContrastRatio(primaryHex, bgHex) >= 4.6) {
		return primaryHex;
	}

	const rgb = hexToRgb(primaryHex);
	const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
	return calibrateForLightMode(h, s, 4.6, bgHex);
}

/**
 * Computes an authentic duotone secondary color from a primary accent color.
 * Uses a split-complementary hue shift tailored for optimal demoscene contrast
 * and calibrated for dark vs light background luminance.
 */
export function computeSecondaryAccent(
	primaryHex: string,
	isDark: boolean = true,
	bgHex = '#f8f9fa'
): string {
	const rgb = hexToRgb(primaryHex);
	const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);

	// In Blue/Cyan range (~170° - 230°), +210° yields warm amber/gold; for other ranges +150° gives vibrant split-complement
	const shift = h >= 170 && h <= 230 ? 210 : 150;
	const secH = (h + shift) % 360;

	if (isDark) {
		const secS = Math.max(0.75, Math.min(0.95, s));
		return hslToHex(secH, secS, 0.6);
	}

	// Light mode: Calibrate split-complement for crisp readability
	return calibrateForLightMode(secH, s, 4.6, bgHex);
}

/**
 * Computes hover color: brighter in dark mode (phosphor bloom), deeper in light mode (ink press).
 */
export function computeHoverAccent(effectiveAccentHex: string, isDark: boolean = true): string {
	const rgb = hexToRgb(effectiveAccentHex);
	const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
	const hoverL = isDark ? Math.min(0.85, l + 0.12) : Math.max(0.18, l - 0.08);
	return hslToHex(h, s, hoverL);
}

export function rgbToString(rgb: RGB): string {
	return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
}
