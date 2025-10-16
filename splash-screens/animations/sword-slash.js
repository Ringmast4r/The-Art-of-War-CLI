import { crimson, centerText, clearScreen, sleep, getTerminalHeight } from '../utils.js';
import chalk from 'chalk';

export const name = 'Sword Slash';
export const duration = 3500;

// Epic katana slashing through screen with realistic blood spray
export const frames = [
    // Frame 1: Glint appears
    [
        '                    *',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 2: Blade flash incoming
    [
        '                * /',
        '               */',
        '              /',
        '',
        '',
        '',
        '',
        '',
        '',
        ''
    ],
    // Frame 3: Rapid slash begins
    [
        '              *  //',
        '             * //',
        '            ==///',
        '           ===//',
        '          ====//',
        '         =====//',
        '        ======/',
        '',
        '',
        ''
    ],
    // Frame 4: Blade tears through - first blood spray
    [
        '            *    ///',
        '           *   ///',
        '          ====/// .',
        '         =====//..',
        '        ======/  ..',
        '       =======/  .',
        '      ========/  .',
        '     =========//',
        '    ==========/',
        ''
    ],
    // Frame 5: Deep cut - blood erupts
    [
        '          *      ////',
        '         *     ////',
        '        ======/// ...',
        '       =======// ....',
        '      ========/  ....',
        '     =========/  .....',
        '    ==========/ ....',
        '   ===========/  ...',
        '  ============/  ..',
        ' =============//'
    ],
    // Frame 6: Massive blood spray
    [
        '        *        /////',
        '       *       ///// .....',
        '      ========/// ......',
        '     =========//.......',
        '    ==========/ ........',
        '   ===========/.........',
        '  ============/ ........',
        ' =============/ .......',
        '==============/  .....',
        '==============/   ...'
    ],
    // Frame 7: SECOND SLASH - Cross cut!
    [
        '                 \\\\\\\\\\        /////',
        '      ....       \\\\\\\\\\\\      ////  .....',
        '     ......     =\\\\\\\\\\\\    ///  ......',
        '    .......    ==\\\\\\\\\\\\  /// ........',
        '   ........   ===\\\\\\\\\\\\///  .........',
        '  .........   ====\\\\\\\\X\\//  ..........',
        '   ........   =====\\\\\\\\\\\\/ ........',
        '    .......     ======\\\\\\\\\\  ......',
        '     .....       =======\\\\\\   ....',
        '                 ========\\\\'
    ],
    // Frame 8: Cross complete - BLOOD EXPLOSION
    [
        '          .....        \\\\\\            .....',
        '       .........      \\\\\\\\\\\\        .......',
        '      ............   \\\\\\\\\\\\\\\\      .........',
        '     ..............  \\\\\\\\\\\\\\\\\\    ...........',
        '    ...............  \\\\\\\\X\\\\\\\\\\  ............',
        '   ................  \\\\\\\\\\\\\\\\\\\\  .............',
        '    ...............   \\\\\\\\\\\\\\\\   ............',
        '     ..............    \\\\\\\\\\\\     ...........',
        '      .............     \\\\\\\\       ..........',
        '       .........         \\\\         ......'
    ],
    // Frame 9: Swords vanish - blood spray lingers
    [
        '          .....                    .....',
        '       .........                  .......',
        '      ............                .........',
        '     ..............               ...........',
        '    ...............               ............',
        '   ................               .............',
        '    ...............                ............',
        '     ..............                 ...........',
        '      ............                   ..........',
        '       .........                      .......'
    ],
    // Frame 10: Blood begins dripping
    [
        '           .                      .',
        '        ...                      ...',
        '       ....                      ....',
        '       ....                      ....',
        '        ..                        ..',
        '        ..                        ..',
        '        ..                        ..',
        '         .                        .',
        '         .                        .',
        '         .                        .'
    ],
    // Frame 11: Blood streams down
    [
        '',
        '         .                        .',
        '        .                          .',
        '        ..                        ..',
        '        ..                        ..',
        '         ..                      ..',
        '         ..                      ..',
        '          .                      .',
        '          .                      .',
        '          .                      .'
    ],
    // Frame 12: Dripping continues
    [
        '',
        '',
        '         .                        .',
        '         .                        .',
        '         .                        .',
        '          .                      .',
        '          .                      .',
        '          .                      .',
        '           .                    .',
        '           .                    .'
    ],
    // Frame 13: Blood pools forming
    [
        '',
        '',
        '',
        '          .                      .',
        '          .                      .',
        '          .                      .',
        '           .                    .',
        '           .                    .',
        '           .                    .',
        '            .                  .'
    ],
    // Frame 14: Final drips
    [
        '',
        '',
        '',
        '',
        '           .                    .',
        '           .                    .',
        '            .                  .',
        '            .                  .',
        '             .                .',
        '             .                .'
    ]
];

export async function animate() {
    const height = getTerminalHeight();
    const startY = Math.floor((height - 14) / 2);
    const frameDelay = duration / frames.length;

    // Animate sword slash with blood
    for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];
        clearScreen();
        console.log('\n'.repeat(Math.max(0, startY)));

        for (const line of frame) {
            let coloredLine = line;

            // Sword blade (bright white/silver)
            coloredLine = coloredLine.replace(/[/\\=]/g, (match) => chalk.hex('#E8E8E8')(match));

            // Sword glint (bright cyan/white)
            coloredLine = coloredLine.replace(/\*/g, chalk.hex('#00FFFF').bold('*'));

            // Cross mark (bright white)
            coloredLine = coloredLine.replace(/X/g, chalk.hex('#FFFFFF').bold('X'));

            // Blood spray and drips (crimson)
            coloredLine = coloredLine.replace(/\./g, chalk.hex('#DC143C')('.'));

            console.log(centerText(coloredLine));
        }

        await sleep(frameDelay);
    }

    // Hold the final drip
    await sleep(500);
}
