import { base } from '$app/paths';

export interface TrackInfo {
	id: string;
	title: string;
	artist: string;
	file: string;
	duration?: string;
}

export class AudioState {
	playlist = $state<TrackInfo[]>([
		{
			id: '01',
			title: 'NEO-TOKYO DRIFT',
			artist: 'Captain / Digital Innovation',
			file: 'music/track01.mp3'
		}
	]);
	currentTrackIndex = $state(0);
	audioActive = $state(true);
	isTrackInfoOpen = $state(false);
	private trackInfoTimer: any = null;

	get currentTrack(): TrackInfo {
		return (
			this.playlist[this.currentTrackIndex] || {
				id: '01',
				title: 'NEO-TOKYO DRIFT',
				artist: 'Captain / Digital Innovation',
				file: 'music/track01.mp3'
			}
		);
	}

	get currentTrackUrl(): string {
		const file = this.currentTrack.file;
		if (file.startsWith('http')) return file;
		const clean = file.startsWith('/') ? file.slice(1) : file;
		return `${base}/${clean}`;
	}

	async loadPlaylist(): Promise<void> {
		try {
			const res = await fetch(`${base}/music/index.json`).catch(() => null);
			if (res && res.ok) {
				const tracks = await res.json();
				if (Array.isArray(tracks) && tracks.length > 0) {
					this.playlist = tracks;
				}
			}
		} catch (e) {
			console.warn('Audio playlist load failed, using default track', e);
		}
	}

	selectTrack(idOrIndex: string | number): void {
		if (typeof idOrIndex === 'number') {
			if (idOrIndex >= 0 && idOrIndex < this.playlist.length) {
				this.currentTrackIndex = idOrIndex;
				this.flashTrackInfo();
			}
			return;
		}

		const foundIdx = this.playlist.findIndex(
			(t) => t.id === idOrIndex || t.file.includes(idOrIndex)
		);
		if (foundIdx !== -1) {
			this.currentTrackIndex = foundIdx;
			this.flashTrackInfo();
		}
	}

	selectTrackForIssue(musicKey?: string | null): void {
		if (!musicKey) return;
		const foundIdx = this.playlist.findIndex(
			(t) =>
				t.id === musicKey ||
				t.file === musicKey ||
				t.file === `music/${musicKey}` ||
				t.file.includes(musicKey)
		);
		if (foundIdx !== -1 && foundIdx !== this.currentTrackIndex) {
			this.currentTrackIndex = foundIdx;
			this.flashTrackInfo(3000);
		}
	}

	nextTrack(): void {
		if (!this.playlist.length) return;
		this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
		this.flashTrackInfo();
	}

	prevTrack(): void {
		if (!this.playlist.length) return;
		this.currentTrackIndex =
			(this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
		this.flashTrackInfo();
	}

	flashTrackInfo(durationMs = 4000): void {
		this.isTrackInfoOpen = true;
		if (this.trackInfoTimer) clearTimeout(this.trackInfoTimer);
		this.trackInfoTimer = setTimeout(() => {
			this.isTrackInfoOpen = false;
		}, durationMs);
	}

	toggleTrackInfo(): void {
		this.isTrackInfoOpen = !this.isTrackInfoOpen;
		if (this.isTrackInfoOpen) {
			this.flashTrackInfo(5000);
		} else if (this.trackInfoTimer) {
			clearTimeout(this.trackInfoTimer);
		}
	}

	keepTrackInfoOpen(): void {
		if (this.trackInfoTimer) clearTimeout(this.trackInfoTimer);
	}

	toggleAudio(): void {
		this.audioActive = !this.audioActive;
	}
}

export const audioState = new AudioState();
