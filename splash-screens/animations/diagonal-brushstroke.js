import { crimson, centerText, clearScreen, sleep, getTerminalHeight } from '../utils.js';

export const name = 'Diagonal Brushstroke';
export const duration = 1800;

// Create frames for diagonal sweep with actual movement across screen
export const frames = [
    // Frame 1: Start top-left corner
    [
        '╱╱╱',
        ' ╱╱',
        '  ╱',
        '',
        '',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 2: Moving down and right
    [
        '  ╱╱╱╱',
        '   ╱╱╱',
        '    ╱╱',
        '     ╱',
        '',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 3: Continue sweep
    [
        '     ╱╱╱╱╱',
        '      ╱╱╱╱',
        '       ╱╱╱',
        '        ╱╱',
        '         ╱',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 4: Moving across
    [
        '         ╱╱╱╱╱╱',
        '          ╱╱╱╱╱',
        '           ╱╱╱╱',
        '            ╱╱╱',
        '             ╱╱',
        '              ╱',
        '',
        '',
        '',
        ''
    ],
    // Frame 5: Thickening brush mid-sweep
    [
        '              ▓▓▓▓▓',
        '               ▓▓▓▓',
        '                ▓▓▓',
        '                 ▓▓',
        '                  ▓',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 6: Brush getting bolder
    [
        '',
        '                   ▓▓▓▓▓',
        '                    ▓▓▓▓',
        '                     ▓▓▓',
        '                      ▓▓',
        '                       ▓',
        '',
        '',
        '',
        ''
    ],
    // Frame 7: Continue sweep lower
    [
        '',
        '',
        '                        ▓▓▓▓▓',
        '                         ▓▓▓▓',
        '                          ▓▓▓',
        '                           ▓▓',
        '                            ▓',
        '',
        '',
        ''
    ],
    // Frame 8: Almost to bottom-right
    [
        '',
        '',
        '',
        '                             ▓▓▓▓▓',
        '                              ▓▓▓▓',
        '                               ▓▓▓',
        '                                ▓▓',
        '                                 ▓',
        '',
        ''
    ],
    // Frame 9: Reaching corner
    [
        '',
        '',
        '',
        '',
        '                                  ▓▓▓▓▓',
        '                                   ▓▓▓▓',
        '                                    ▓▓▓',
        '                                     ▓▓',
        '                                      ▓',
        ''
    ],
    // Frame 10: Final position
    [
        '',
        '',
        '',
        '',
        '',
        '                                       ▓▓▓▓▓',
        '                                        ▓▓▓▓',
        '                                         ▓▓▓',
        '                                          ▓▓',
        '                                           ▓'
    ],
    // Frame 11: Fade trail
    [
        '',
        '',
        '',
        '',
        '',
        '',
        '                                            ▓▓▓',
        '                                             ▓▓',
        '                                              ▓',
        ''
    ],
    // Frame 12: Final sweep complete
    [
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '                                               ▓▓',
        '                                                ▓',
        ''
    ]
];

export async function animate() {
    const height = getTerminalHeight();
    const startY = Math.floor(height / 3);
    const frameDelay = duration / frames.length;

    // Animate diagonal sweep moving across screen
    for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];
        clearScreen();
        console.log('\n'.repeat(startY));

        for (const line of frame) {
            console.log(centerText(crimson(line)));
        }

        await sleep(frameDelay);
    }

    // Hold the final frame briefly
    await sleep(200);
}
