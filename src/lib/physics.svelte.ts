import { base } from '$app/paths';

// 1. PHYSICS CONSTANTS (Restored)
export const PHYSICS = {
    ACCEL: 1.5,
    FRICTION: 0.92,
    SPRING: 0.1,
    DAMPING: 0.75,
    MAX_VEL: 60
};

// 2. USER CONFIG DEFAULTS (JSON)
export const DEFAULT_CONFIG = {
    enableStarfield: true,
    enableVisualizer: true,
    musicUrl: '/music01.mp3',
    debug: false,
    theme: 'dark' as 'dark' | 'light',
    accentColor: '#ff6b00'
};

export class PhysicsState {
    // --- PHYSICS STATE ---
    y = $state(0);
    velocity = $state(0);
    height = $state(0);
    viewport = $state(0);
    
    // --- UI STATE ---
    isPlaying = $state(false);
    isMenuOpen = $state(false);
    theme = $state<'dark' | 'light'>('dark');
    audioActive = $state(true);
    
    // --- CONFIG STATE ---
    config = $state(DEFAULT_CONFIG);
    isConfigLoaded = $state(false);

    // --- INTERNAL ---
    keys = new Set<string>();
    isDragging = $state(false);
    lastDragY = 0;

    constructor() {
        if (typeof window !== 'undefined') {
            this.viewport = window.innerHeight;
            window.addEventListener('resize', () => this.viewport = window.innerHeight);
        }
    }

    async loadConfig() {
        try {
            const res = await fetch(`${base}/config.json`);
            if (res.ok) {
                const json = await res.json();
                this.config = { ...DEFAULT_CONFIG, ...json };
                
                // Apply immediate effects
                this.theme = this.config.theme;
            }
        } catch (e) {
            console.warn("Config load failed, using defaults", e);
        } finally {
            this.isConfigLoaded = true;
        }
    }

    toggleTheme() { this.theme = this.theme === 'dark' ? 'light' : 'dark'; }
    toggleAudio() { this.audioActive = !this.audioActive; }

    get progress() {
        const scrollable = Math.max(1, this.height - this.viewport);
        const pct = Math.min(100, Math.max(0, (Math.abs(this.y) / scrollable) * 100));
        return `${pct.toFixed(0).padStart(2, '0')}%`;
    }

    // --- MAIN PHYSICS LOOP ---
    update() {
        if (!this.isPlaying || this.isMenuOpen) return;

        // 1. Input Forces (Keyboard)
        // Only apply if NOT dragging.
        if (!this.isDragging) {
            if (this.keys.has('ArrowUp')) this.velocity += PHYSICS.ACCEL;
            if (this.keys.has('ArrowDown')) this.velocity -= PHYSICS.ACCEL;
            if (this.keys.has('Space')) this.velocity -= PHYSICS.ACCEL * 1.5;
            
            this.y += this.velocity;
        }

        // 2. Constraints & Spring Physics
        const min = 0;
        const max = -(Math.max(0, this.height - this.viewport));

        if (this.isDragging) {
             this.velocity = 0; // Handled by pointer events
        } else {
            // Spring Bounds
            if (this.y > min) {
                this.velocity += (min - this.y) * PHYSICS.SPRING;
                this.velocity *= PHYSICS.DAMPING;
            } else if (this.y < max) {
                this.velocity += (max - this.y) * PHYSICS.SPRING;
                this.velocity *= PHYSICS.DAMPING;
            } else {
                this.velocity *= PHYSICS.FRICTION;
            }

            // Stop micro-movements to save CPU
            if (Math.abs(this.velocity) < 0.1) this.velocity = 0;
        }
    }

    // --- DRAG HANDLERS ---
    startDrag(y: number) { 
        this.isDragging = true; 
        this.lastDragY = y; 
        this.velocity = 0; 
    }
    
    drag(y: number) {
        if (!this.isDragging) return;
        const delta = y - this.lastDragY;
        this.y += delta;
        this.lastDragY = y;
        this.velocity = delta; 
    }
    
    endDrag() { 
        this.isDragging = false; 
    }
}

export const appState = new PhysicsState();