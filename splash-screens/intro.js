import { SplashScreenManager } from './manager.js';
import { sequences, animationRegistry } from './sequences.js';
import { sleep } from './utils.js';

// Create and initialize the splash screen manager
export async function initializeSplashScreens() {
    const manager = new SplashScreenManager();

    // Register all animations
    const results = await manager.registerAnimations(animationRegistry);

    const failed = results.filter(r => !r.success);
    if (failed.length > 0) {
        console.warn('Failed to load some animations:', failed.map(f => f.name));
    }

    // Define all sequences
    for (const [name, sequence] of Object.entries(sequences)) {
        manager.defineSequence(name, sequence);
    }

    return manager;
}

// Play the intro sequence
export async function playIntro(sequenceName = 'full-intro', pauseBetween = 500) {
    const manager = await initializeSplashScreens();

    // Check if sequence exists
    if (!sequences[sequenceName]) {
        console.error(`Sequence '${sequenceName}' not found. Available sequences:`);
        console.log(manager.listSequences());
        return false;
    }

    // Special handling for full-intro with randomized animations
    if (sequenceName === 'full-intro') {
        // Three brushstroke animations (fixed order)
        const brushstrokes = ['paint-splash', 'brushstroke-sweep', 'diagonal-brushstroke'];

        // All title animations (pick ONE randomly from all options)
        // Use Date.now() for better randomization
        const allTitles = ['box-text-small', 'boxed-dramatic', 'block-letters', 'build-title', 'full-title'];
        const randomIndex = Math.floor((Math.random() + Date.now() % 1000 / 1000) * allTitles.length) % allTitles.length;
        const randomTitle = allTitles[randomIndex];

        // Play brushstrokes
        for (const animName of brushstrokes) {
            const success = await manager.playAnimation(animName);
            if (!success) {
                console.error(`Failed to play animation '${animName}'`);
                return false;
            }
            await sleep(pauseBetween);
        }

        // Play the randomly selected title animation
        const titleSuccess = await manager.playAnimation(randomTitle);
        if (!titleSuccess) {
            console.error(`Failed to play animation '${randomTitle}'`);
            return false;
        }
        // NO PAUSE - dissolve immediately for smooth transition

        // Get the content from the title animation for dissolve
        const titleModule = manager.animations.get(randomTitle);
        const titleContent = titleModule?.generateContent ? titleModule.generateContent() : null;

        // Dissolve the title
        if (titleContent) {
            await manager.playAnimation('dissolve', titleContent);
            await sleep(pauseBetween);
        }

        // Play quote typewriter
        const quoteSuccess = await manager.playAnimation('quote-typewriter');
        if (!quoteSuccess) {
            console.error(`Failed to play animation 'quote-typewriter'`);
            return false;
        }

        return true;
    }

    // Special handling for test title sequences (they need dissolve content passed)
    const testTitleSequences = ['test-small', 'test-blocks', 'test-boxed', 'test-build', 'test-full'];
    const titleAnimationMap = {
        'test-small': 'box-text-small',
        'test-blocks': 'block-letters',
        'test-boxed': 'boxed-dramatic',
        'test-build': 'build-title',
        'test-full': 'full-title'
    };

    if (testTitleSequences.includes(sequenceName)) {
        const titleAnimName = titleAnimationMap[sequenceName];

        // Play the title animation
        const titleSuccess = await manager.playAnimation(titleAnimName);
        if (!titleSuccess) {
            console.error(`Failed to play animation '${titleAnimName}'`);
            return false;
        }

        // Get the content from the title animation
        const titleModule = manager.animations.get(titleAnimName);
        const titleContent = titleModule?.generateContent ? titleModule.generateContent() : null;

        // Play dissolve with the title content
        if (titleContent) {
            await manager.playAnimation('dissolve', titleContent);
        }

        return true;
    }

    // Play the sequence normally for other sequences
    const success = await manager.playSequence(sequenceName, pauseBetween);

    if (!success) {
        console.error(`Failed to play intro sequence '${sequenceName}'`);
        return false;
    }

    return true;
}

// Export individual functions for backward compatibility
export async function showIntro() {
    return await playIntro('full-intro', 500);
}

export async function showQuickIntro() {
    return await playIntro('quick-intro', 500);
}

export async function showMinimalIntro() {
    return await playIntro('minimal', 500);
}

// Test function to play individual animations
export async function testAnimation(animationName) {
    const manager = await initializeSplashScreens();
    return await manager.playAnimation(animationName);
}

// List available animations and sequences
export async function listAvailable() {
    const manager = await initializeSplashScreens();

    console.log('\nAvailable Animations:');
    manager.listAnimations().forEach(name => {
        const info = manager.getAnimationInfo(name);
        console.log(`  - ${name}: ${info.duration}ms`);
    });

    console.log('\nAvailable Sequences:');
    manager.listSequences().forEach(name => {
        const sequence = sequences[name];
        console.log(`  - ${name}: [${sequence.join(' → ')}]`);
    });
}