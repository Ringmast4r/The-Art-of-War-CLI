import { crimson, centerText, clearScreen, sleep, getTerminalHeight } from '../utils.js';

export const name = 'Paint Splash';
export const duration = 1600; // Total duration for the animation

// Multiple frames for the trickle effect
export const frames = [
    // Frame 1: Single drop
    [
        '',
        '',
        '',
        '                        .',
        '',
        '',
        '',
        ''
    ],
    // Frame 2: Drop expands
    [
        '',
        '',
        '                        .',
        '                       .:.',
        '',
        '',
        '',
        ''
    ],
    // Frame 3: More expansion
    [
        '',
        '                        .',
        '                       .:.',
        '                      .:::.',
        '                       .:.',
        '',
        '',
        ''
    ],
    // Frame 4: Splash grows
    [
        '',
        '                        .',
        '                       .:.',
        '                      .:::.',
        '                     .::::o.',
        '                      .:::.',
        '',
        ''
    ],
    // Frame 5: More splash
    [
        '',
        '                        .',
        '                       .:.',
        '                      .:::.',
        '                     .::::o.',
        '                    .::::::o:.',
        '                     .::::o.',
        ''
    ],
    // Frame 6: Full splash
    [
        '',
        '                        .',
        '                       .:.',
        '                      .:::.',
        '                     .::::o.',
        '                    .::::::o:.',
        '                   .::::::::o::.',
        '                    .::::::o:.'
    ],
    // Frame 7: Final expansion
    [
        '',
        '                        .',
        '                       .:.',
        '                      .:::.',
        '                     .::::o.',
        '                    .::::::o:.',
        '                   .::::::::o::.',
        '                  .::::::::::o:::.'
    ]
];

export async function animate() {
    const height = getTerminalHeight();
    const startY = Math.floor(height / 4);
    const frameDelay = duration / frames.length;

    // Animate through each frame
    for (const frame of frames) {
        clearScreen();
        console.log('\n'.repeat(startY));

        for (const line of frame) {
            console.log(centerText(crimson(line)));
        }

        await sleep(frameDelay);
    }

    // Hold the final frame briefly
    await sleep(300);
}