import { configState, DEFAULT_CONFIG } from './config.svelte';
import { themeState } from './theme.svelte';
import { audioState, type TrackInfo } from './audio.svelte';
import { scrollState, PHYSICS } from './scroll.svelte';
import { uiState } from './ui.svelte';

export { configState, DEFAULT_CONFIG } from './config.svelte';
export { themeState, type ThemeMode } from './theme.svelte';
export { audioState, type TrackInfo } from './audio.svelte';
export { scrollState, PHYSICS } from './scroll.svelte';
export { uiState } from './ui.svelte';

/**
 * Unified AppState Facade
 * Delegates domain responsibilities to specialized state instances
 * while maintaining 100% backward compatibility for all existing components.
 */
export class AppStateFacade {
	// --- CONFIG ---
	get config() {
		return configState.config;
	}
	set config(val) {
		configState.config = val;
	}

	get isConfigLoaded() {
		return configState.isLoaded;
	}
	set isConfigLoaded(val) {
		configState.isLoaded = val;
	}

	async loadConfig(): Promise<void> {
		await Promise.all([configState.load(), audioState.loadPlaylist()]);
	}

	// --- THEME ---
	get theme() {
		return themeState.theme;
	}
	set theme(val) {
		themeState.theme = val;
	}

	get rawAccentColor() {
		return themeState.rawAccentColor;
	}

	get accentColor() {
		return themeState.accentColor;
	}

	get accentRgb() {
		return themeState.accentRgb;
	}

	get accentSecondary() {
		return themeState.accentSecondary;
	}

	get accentSecondaryRgb() {
		return themeState.accentSecondaryRgb;
	}

	get accentHover() {
		return themeState.accentHover;
	}

	toggleTheme() {
		themeState.toggleTheme();
	}

	// --- AUDIO ---
	get playlist() {
		return audioState.playlist;
	}
	set playlist(val: TrackInfo[]) {
		audioState.playlist = val;
	}

	get currentTrackIndex() {
		return audioState.currentTrackIndex;
	}
	set currentTrackIndex(val: number) {
		audioState.currentTrackIndex = val;
	}

	get currentTrack() {
		return audioState.currentTrack;
	}

	get currentTrackUrl() {
		return audioState.currentTrackUrl;
	}

	get audioActive() {
		return audioState.audioActive;
	}
	set audioActive(val: boolean) {
		audioState.audioActive = val;
	}

	get isTrackInfoOpen() {
		return audioState.isTrackInfoOpen;
	}
	set isTrackInfoOpen(val: boolean) {
		audioState.isTrackInfoOpen = val;
	}

	selectTrack(idOrIndex: string | number) {
		audioState.selectTrack(idOrIndex);
	}

	selectTrackForIssue(musicKey?: string | null) {
		audioState.selectTrackForIssue(musicKey);
	}

	nextTrack() {
		audioState.nextTrack();
	}

	prevTrack() {
		audioState.prevTrack();
	}

	flashTrackInfo(durationMs?: number) {
		audioState.flashTrackInfo(durationMs);
	}

	toggleTrackInfo() {
		if (uiState.isBarCollapsed) {
			uiState.isBarCollapsed = false;
		}
		audioState.toggleTrackInfo();
	}

	keepTrackInfoOpen() {
		audioState.keepTrackInfoOpen();
	}

	toggleAudio() {
		audioState.toggleAudio();
	}

	// --- UI OVERLAYS ---
	get isMenuOpen() {
		return uiState.isMenuOpen;
	}
	set isMenuOpen(val: boolean) {
		uiState.isMenuOpen = val;
	}

	get isHelpOpen() {
		return uiState.isHelpOpen;
	}
	set isHelpOpen(val: boolean) {
		uiState.isHelpOpen = val;
	}

	toggleHelp() {
		uiState.toggleHelp();
	}

	get isBarCollapsed() {
		return uiState.isBarCollapsed;
	}
	set isBarCollapsed(val: boolean) {
		uiState.isBarCollapsed = val;
	}

	toggleBar() {
		uiState.toggleBar();
	}

	setBarCollapsed(collapsed: boolean) {
		uiState.setBarCollapsed(collapsed);
	}

	// --- SCROLL PHYSICS ---
	get y() {
		return scrollState.y;
	}
	set y(val: number) {
		scrollState.y = val;
	}

	get velocity() {
		return scrollState.velocity;
	}
	set velocity(val: number) {
		scrollState.velocity = val;
	}

	get height() {
		return scrollState.height;
	}
	set height(val: number) {
		scrollState.height = val;
	}

	get viewport() {
		return scrollState.viewport;
	}
	set viewport(val: number) {
		scrollState.viewport = val;
	}

	get isPlaying() {
		return scrollState.isPlaying;
	}
	set isPlaying(val: boolean) {
		scrollState.isPlaying = val;
	}

	get keys() {
		return scrollState.keys;
	}

	get isDragging() {
		return scrollState.isDragging;
	}
	set isDragging(val: boolean) {
		scrollState.isDragging = val;
	}

	get maxScroll() {
		return scrollState.maxScroll;
	}

	get progressRatio() {
		return scrollState.progressRatio;
	}

	get progress() {
		return scrollState.progress;
	}

	scrollTo(targetY: number) {
		scrollState.scrollTo(targetY);
	}

	handleWheel(e: WheelEvent) {
		scrollState.handleWheel(e);
	}

	handleKeyDown(code: string): boolean {
		return scrollState.handleKeyDown(code);
	}

	update() {
		scrollState.update(this.isMenuOpen);
	}

	startDrag(y: number) {
		scrollState.startDrag(y);
	}

	drag(y: number) {
		scrollState.drag(y);
	}

	endDrag() {
		scrollState.endDrag();
	}

	destroy() {
		scrollState.destroy();
	}
}

export const appState = new AppStateFacade();
