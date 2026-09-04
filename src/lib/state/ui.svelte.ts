export class UIState {
	isMenuOpen = $state(false);
	isHelpOpen = $state(false);
	isBarCollapsed = $state(false);

	constructor() {
		if (typeof window !== 'undefined') {
			try {
				const saved = localStorage.getItem('diskmag_bar_collapsed');
				if (saved !== null) {
					this.isBarCollapsed = saved === 'true';
				}
			} catch (_) {}
		}
	}

	toggleHelp(): void {
		this.isHelpOpen = !this.isHelpOpen;
	}

	setHelp(open: boolean): void {
		this.isHelpOpen = open;
	}

	setMenu(open: boolean): void {
		this.isMenuOpen = open;
	}

	toggleBar(): void {
		this.isBarCollapsed = !this.isBarCollapsed;
		if (typeof window !== 'undefined') {
			try {
				localStorage.setItem('diskmag_bar_collapsed', String(this.isBarCollapsed));
			} catch (_) {}
		}
	}

	setBarCollapsed(collapsed: boolean): void {
		this.isBarCollapsed = collapsed;
		if (typeof window !== 'undefined') {
			try {
				localStorage.setItem('diskmag_bar_collapsed', String(collapsed));
			} catch (_) {}
		}
	}
}

export const uiState = new UIState();
