import { writable } from 'svelte/store'; // Not strictly needed if using Runes, but good for some generic stores if preferred. We stick to Runes.

export const CONFIG = {
    ACCEL: 1.5,
    FRICTION: 0.92,
    SPRING: 0.1,
    DAMPING: 0.75,
    MAX_VEL: 60
};

export class PhysicsState {
    // Physics
    y = $state(0);
    velocity = $state(0);
    height = $state(0);
    viewport = $state(0);
    
    // App State
    isPlaying = $state(false);      // "Engine" is running (content loaded)
    isMenuOpen = $state(false);     // ToC Overlay is visible
    theme = $state<'dark' | 'light'>('dark');
    audioActive = $state(false);    // Music playing?
    
    // Internal
    keys = new Set<string>();
    isDragging = $state(false);
    lastDragY = 0;

    constructor() {
        if (typeof window !== 'undefined') {
            this.viewport = window.innerHeight;
            window.addEventListener('resize', () => this.viewport = window.innerHeight);
        }
    }

    toggleTheme() { this.theme = this.theme === 'dark' ? 'light' : 'dark'; }
    toggleAudio() { this.audioActive = !this.audioActive; }

    get progress() {
        const scrollable = Math.max(1, this.height - this.viewport);
        const pct = Math.min(100, Math.max(0, (Math.abs(this.y) / scrollable) * 100));
        return `${pct.toFixed(0).padStart(2, '0')}%`;
    }

    update() {
        if (!this.isPlaying || this.isMenuOpen) return;

        // Input Forces
        if (!this.isDragging) {
            if (this.keys.has('ArrowUp')) this.velocity += CONFIG.ACCEL;
            if (this.keys.has('ArrowDown')) this.velocity -= CONFIG.ACCEL;
            if (this.keys.has('Space')) this.velocity -= CONFIG.ACCEL * 1.5;
            this.y += this.velocity;
        }

        // Constraints
        const min = 0;
        const max = -(Math.max(0, this.height - this.viewport));

        if (this.isDragging) {
             this.velocity = 0; 
        } else {
            if (this.y > min) {
                this.velocity += (min - this.y) * CONFIG.SPRING;
                this.velocity *= CONFIG.DAMPING;
            } else if (this.y < max) {
                this.velocity += (max - this.y) * CONFIG.SPRING;
                this.velocity *= CONFIG.DAMPING;
            } else {
                this.velocity *= CONFIG.FRICTION;
            }
            if (Math.abs(this.velocity) < 0.1) this.velocity = 0;
        }
    }

    startDrag(y: number) { this.isDragging = true; this.lastDragY = y; this.velocity = 0; }
    drag(y: number) {
        if (!this.isDragging) return;
        const delta = y - this.lastDragY;
        this.y += delta;
        this.lastDragY = y;
        this.velocity = delta; 
    }
    endDrag() { this.isDragging = false; }
}

export const appState = new PhysicsState();