export const PHYSICS = {
	ACCEL: 1.8,
	FRICTION: 0.91,
	SPRING: 0.12,
	DAMPING: 0.76,
	MAX_VEL: 65
};

export class ScrollPhysicsState {
	y = $state(0);
	velocity = $state(0);
	height = $state(0);
	viewport = $state(0);
	isPlaying = $state(false);

	keys = new Set<string>();
	isDragging = $state(false);
	lastDragY = 0;

	private resizeHandler: (() => void) | null = null;

	constructor() {
		if (typeof window !== 'undefined') {
			this.viewport = window.innerHeight;
			this.resizeHandler = () => {
				this.viewport = window.innerHeight;
			};
			window.addEventListener('resize', this.resizeHandler);
		}
	}

	destroy(): void {
		if (typeof window !== 'undefined' && this.resizeHandler) {
			window.removeEventListener('resize', this.resizeHandler);
		}
	}

	get maxScroll(): number {
		if (this.viewport <= 0) return 0;
		const topPadding = this.viewport * 0.15;
		const bottomClearance = 140;
		const scrollPastEnd = this.viewport * 0.3;
		const totalContentSpace = this.height + topPadding + bottomClearance + scrollPastEnd;
		return -Math.max(0, totalContentSpace - this.viewport);
	}

	get progressRatio(): number {
		const limit = Math.abs(this.maxScroll);
		if (limit <= 0) return 1;
		return Math.min(1, Math.max(0, -this.y / limit));
	}

	get progress(): string {
		const pct = this.progressRatio * 100;
		return `${pct.toFixed(0).padStart(2, '0')}%`;
	}

	scrollTo(targetY: number): void {
		const clamped = Math.max(this.maxScroll, Math.min(0, targetY));
		this.y = clamped;
		this.velocity = 0;
	}

	handleWheel(e: WheelEvent): void {
		const factor = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? this.viewport : 1;
		const delta = e.deltaY * factor;
		const impulse = Math.sign(delta) * Math.min(Math.abs(delta) * 0.45, PHYSICS.MAX_VEL * 0.85);
		this.velocity -= impulse;
		this.velocity = Math.max(-PHYSICS.MAX_VEL, Math.min(PHYSICS.MAX_VEL, this.velocity));
	}

	handleKeyDown(code: string): boolean {
		if (code === 'ArrowDown' || code === 'KeyJ') {
			this.velocity -= PHYSICS.ACCEL * 2.2;
			return true;
		}
		if (code === 'ArrowUp' || code === 'KeyK') {
			this.velocity += PHYSICS.ACCEL * 2.2;
			return true;
		}
		if (code === 'Space') {
			this.velocity -= PHYSICS.MAX_VEL * 0.45;
			return true;
		}
		if (code === 'PageDown') {
			this.velocity -= PHYSICS.MAX_VEL * 0.7;
			return true;
		}
		if (code === 'PageUp') {
			this.velocity += PHYSICS.MAX_VEL * 0.7;
			return true;
		}
		if (code === 'Home') {
			this.scrollTo(0);
			return true;
		}
		if (code === 'End') {
			this.scrollTo(this.maxScroll);
			return true;
		}
		return false;
	}

	update(isPaused: boolean = false): void {
		if (!this.isPlaying || isPaused) return;

		// 1. Continuous input forces (held keys)
		if (!this.isDragging) {
			if (this.keys.has('ArrowUp') || this.keys.has('KeyK')) this.velocity += PHYSICS.ACCEL;
			if (this.keys.has('ArrowDown') || this.keys.has('KeyJ')) this.velocity -= PHYSICS.ACCEL;

			this.y += this.velocity;
		}

		// 2. Constraints & Spring Physics
		const min = 0;
		const max = this.maxScroll;

		if (this.isDragging) {
			this.velocity = 0;
		} else {
			if (this.y > min) {
				this.velocity += (min - this.y) * PHYSICS.SPRING;
				this.velocity *= PHYSICS.DAMPING;
			} else if (this.y < max) {
				this.velocity += (max - this.y) * PHYSICS.SPRING;
				this.velocity *= PHYSICS.DAMPING;
			} else {
				this.velocity *= PHYSICS.FRICTION;
			}

			if (Math.abs(this.velocity) < 0.08 && this.y <= min && this.y >= max) {
				this.velocity = 0;
			}
		}
	}

	startDrag(y: number): void {
		this.isDragging = true;
		this.lastDragY = y;
		this.velocity = 0;
	}

	drag(y: number): void {
		if (!this.isDragging) return;
		const delta = y - this.lastDragY;
		this.y += delta;
		this.lastDragY = y;
		this.velocity = delta;
	}

	endDrag(): void {
		this.isDragging = false;
	}
}

export const scrollState = new ScrollPhysicsState();
