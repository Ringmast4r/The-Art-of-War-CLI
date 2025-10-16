import { crimson, centerText, clearScreen, sleep, getTerminalHeight, getTerminalWidth } from '../utils.js';

export const name = 'Brushstroke Sweep';
export const duration = 1500;

// Create frames for a sweeping brush effect
export const frames = [
    // Frame 1: Start from left
    [
        '',
        '~',
        '~~',
        '~~~',
        '~~~~',
        '~~~',
        '~~',
        '~'
    ],
    // Frame 2: Moving right
    [
        '',
        '    ~~~~',
        '   ~~~~~~',
        '  ~~~~~~~~~',
        ' ~~~~~~~~~~~',
        '  ~~~~~~~~~',
        '   ~~~~~~',
        '    ~~~~'
    ],
    // Frame 3: Further right
    [
        '',
        '        ~~~~~~~',
        '       ~~~~~~~~~~',
        '      ~~~~~~~~~~~~~~',
        '     ~~~~~~~~~~~~~~~~~',
        '      ~~~~~~~~~~~~~~',
        '       ~~~~~~~~~~',
        '        ~~~~~~~'
    ],
    // Frame 4: Mid sweep
    [
        '',
        '            ~~~~~~~~~~~~~',
        '          ~~~~~~~~~~~~~~~~~',
        '        ~~~~~~~~~~~~~~~~~~~~~',
        '       ~~~~~~~~~~~~~~~~~~~~~~~~',
        '        ~~~~~~~~~~~~~~~~~~~~~',
        '          ~~~~~~~~~~~~~~~~~',
        '            ~~~~~~~~~~~~~'
    ],
    // Frame 5: Full center
    [
        '',
        '                ~~~~~~~~~~~~~~~~~~',
        '              ~~~~~~~~~~~~~~~~~~~~~~',
        '           ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '         ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '           ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '              ~~~~~~~~~~~~~~~~~~~~~~',
        '                ~~~~~~~~~~~~~~~~~~'
    ],
    // Frame 6: Moving out right
    [
        '',
        '                     ~~~~~~~~~~~~~~~~~~~~',
        '                   ~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                   ~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                     ~~~~~~~~~~~~~~~~~~~~'
    ],
    // Frame 7: Fading right
    [
        '',
        '                            ~~~~~~~~~~~~~~~~~~~',
        '                         ~~~~~~~~~~~~~~~~~~~~~~~~',
        '                      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                         ~~~~~~~~~~~~~~~~~~~~~~~~',
        '                            ~~~~~~~~~~~~~~~~~~~'
    ],
    // Frame 8: Almost gone
    [
        '',
        '                                    ~~~~~~~~~~~~',
        '                                 ~~~~~~~~~~~~~~~~~',
        '                              ~~~~~~~~~~~~~~~~~~~~~~~',
        '                            ~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '                              ~~~~~~~~~~~~~~~~~~~~~~~',
        '                                 ~~~~~~~~~~~~~~~~~',
        '                                    ~~~~~~~~~~~~'
    ],
    // Frame 9: Trail
    [
        '',
        '                                            ~~~~~',
        '                                          ~~~~~~~~~',
        '                                        ~~~~~~~~~~~~~',
        '                                      ~~~~~~~~~~~~~~~~~',
        '                                        ~~~~~~~~~~~~~',
        '                                          ~~~~~~~~~',
        '                                            ~~~~~'
    ]
];

export async function animate() {
    const height = getTerminalHeight();
    const width = getTerminalWidth();
    const startY = Math.floor(height / 4);
    const frameDelay = duration / frames.length;

    // Animate the sweep
    for (const frame of frames) {
        clearScreen();
        console.log('\n'.repeat(startY));

        for (const line of frame) {
            // For proper centering, pad lines that are shorter
            const paddedLine = line.padEnd(width * 0.6);
            console.log(centerText(crimson(paddedLine)));
        }

        await sleep(frameDelay);
    }

    // Brief hold at the end
    await sleep(200);
}
