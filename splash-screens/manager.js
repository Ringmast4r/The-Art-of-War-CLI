import { sleep, clearScreen, centerText, gray } from './utils.js';
import readline from 'readline';

// Animation loader
export class SplashScreenManager {
    constructor() {
        this.animations = new Map();
        this.sequences = new Map();
        this.shouldSkip = false;
    }

    // Register an animation module
    async registerAnimation(name, modulePath) {
        try {
            const module = await import(modulePath);
            this.animations.set(name, module);
            return true;
        } catch (error) {
            console.error(`Failed to load animation ${name}:`, error);
            return false;
        }
    }

    // Register multiple animations
    async registerAnimations(animations) {
        const results = [];
        for (const [name, path] of animations) {
            const result = await this.registerAnimation(name, path);
            results.push({ name, success: result });
        }
        return results;
    }

    // Define a sequence of animations
    defineSequence(name, animationNames) {
        this.sequences.set(name, animationNames);
    }

    // Play a single animation
    async playAnimation(name, options = {}) {
        const animation = this.animations.get(name);
        if (!animation) {
            console.error(`Animation '${name}' not found`);
            return false;
        }

        try {
            await animation.animate(options);
            return true;
        } catch (error) {
            console.error(`Error playing animation '${name}':`, error);
            return false;
        }
    }

    // Play a sequence of animations
    async playSequence(sequenceName, pauseBetween = 0) {
        const sequence = this.sequences.get(sequenceName);
        if (!sequence) {
            console.error(`Sequence '${sequenceName}' not found`);
            return false;
        }

        // Reset skip flag
        this.shouldSkip = false;

        // Set up spacebar listener to skip intro
        readline.emitKeypressEvents(process.stdin);
        if (process.stdin.isTTY) {
            process.stdin.setRawMode(true);
        }

        const keypressHandler = (str, key) => {
            if (key && key.name === 'space') {
                this.shouldSkip = true;
            }
        };

        process.stdin.on('keypress', keypressHandler);

        try {
            for (const animName of sequence) {
                // Check if user pressed spacebar to skip
                if (this.shouldSkip) {
                    break;
                }

                const success = await this.playAnimation(animName);
                if (!success) {
                    console.error(`Sequence '${sequenceName}' failed at animation '${animName}'`);
                    break;
                }

                // Check again after animation completes
                if (this.shouldSkip) {
                    break;
                }

                if (pauseBetween > 0) {
                    await sleep(pauseBetween);
                }
            }
        } finally {
            // Clean up keypress listener
            process.stdin.removeListener('keypress', keypressHandler);
            if (process.stdin.isTTY) {
                process.stdin.setRawMode(false);
            }

            // If skipped, clear screen for clean transition to menu
            if (this.shouldSkip) {
                clearScreen();
            }
        }

        return true;
    }

    // List available animations
    listAnimations() {
        return Array.from(this.animations.keys());
    }

    // List available sequences
    listSequences() {
        return Array.from(this.sequences.keys());
    }

    // Get animation info
    getAnimationInfo(name) {
        const animation = this.animations.get(name);
        if (!animation) return null;

        return {
            name: animation.name || name,
            duration: animation.duration || 'unknown',
            hasFrames: !!animation.frames
        };
    }
}