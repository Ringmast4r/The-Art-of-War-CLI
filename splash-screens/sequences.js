// Define animation sequences for the intro
// Each sequence is an array of animation names to play in order

export const sequences = {
    // Full intro sequence with randomized animations
    // NOTE: This sequence is handled specially in intro.js:
    // 1. Three brushstrokes (fixed): paint-splash, brushstroke-sweep, diagonal-brushstroke
    // 2. ONE random title from all 5: box-text-small, boxed-dramatic, block-letters, build-title, full-title
    // 3. dissolve (fades out the selected title to black)
    // 4. quote-typewriter (final)
    'full-intro': [
        'paint-splash',
        'brushstroke-sweep',
        'diagonal-brushstroke',
        'box-text-small',  // These are randomized - only ONE plays
        'boxed-dramatic',
        'block-letters',
        'build-title',
        'full-title',
        'dissolve',
        'quote-typewriter'
    ],

    // Shorter intro without all the animations
    'quick-intro': [
        'block-letters',
        'full-title',
        'quote-typewriter'
    ],

    // Just the dramatic boxed version
    'dramatic-only': [
        'boxed-dramatic',
        'full-title'
    ],

    // Minimal intro
    'minimal': [
        'build-title',
        'quote-typewriter'
    ],

    // Test individual animations
    'test-paint': ['paint-splash'],
    'test-brush': ['brushstroke-sweep'],
    'test-explosive': ['explosive-brush'],
    'test-sword': ['sword-slash'],
    'test-diagonal': ['diagonal-brushstroke'],
    'test-small': ['box-text-small', 'dissolve'],
    'test-blocks': ['block-letters', 'dissolve'],
    'test-boxed': ['boxed-dramatic', 'dissolve'],
    'test-build': ['build-title', 'dissolve'],
    'test-full': ['full-title', 'dissolve'],
    'test-dissolve': ['full-title', 'dissolve'],
    'test-quote': ['quote-typewriter']
};

// Animation registry - maps names to module paths
export const animationRegistry = [
    ['paint-splash', './animations/paint-splash.js'],
    ['brushstroke-sweep', './animations/brushstroke-sweep.js'],
    ['explosive-brush', './animations/explosive-brush.js'],
    ['sword-slash', './animations/sword-slash.js'],
    ['diagonal-brushstroke', './animations/diagonal-brushstroke.js'],
    ['box-text-small', './animations/box-text-small.js'],
    ['block-letters', './animations/block-letters.js'],
    ['boxed-dramatic', './animations/boxed-dramatic.js'],
    ['build-title', './titles/build-title.js'],
    ['full-title', './titles/full-title.js'],
    ['dissolve', './effects/dissolve.js'],
    ['quote-typewriter', './effects/quote-typewriter.js']
];

// Export a function to get a random sequence
export function getRandomSequence() {
    const sequenceNames = Object.keys(sequences).filter(name => !name.startsWith('test-'));
    return sequenceNames[Math.floor(Math.random() * sequenceNames.length)];
}