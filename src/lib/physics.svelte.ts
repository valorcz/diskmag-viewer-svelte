/**
 * @file physics.svelte.ts
 * Backward-compatibility bridge for the legacy monolithic physics state.
 *
 * Domain responsibilities have been decoupled into specialized modules:
 * - Theme & Color Engine: `$lib/state/theme.svelte`
 * - Audio Playlist: `$lib/state/audio.svelte`
 * - Scroll Physics: `$lib/state/scroll.svelte`
 * - Configuration: `$lib/state/config.svelte`
 * - UI State: `$lib/state/ui.svelte`
 * - Unified Facade: `$lib/state`
 */

export {
	appState,
	AppStateFacade as PhysicsState,
	PHYSICS,
	DEFAULT_CONFIG,
	themeState,
	audioState,
	scrollState,
	configState,
	uiState,
	type TrackInfo,
	type ThemeMode
} from './state';
