import { crimson, gold, white, centerText, clearScreen, sleep, getTerminalHeight, boxLine } from '../utils.js';

export const name = 'Building Title';
export const duration = 700; // Per stage

const titleStages = [
    // Stage 1: Just underscores
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         ___ ___ __ ___'
    ],
    // Stage 2: THE appears
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         THE ___ __ ___'
    ],
    // Stage 3: ART appears
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         THE ART __ ___'
    ],
    // Stage 4: OF appears
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         THE ART OF ___'
    ],
    // Stage 5: Complete title
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         THE ART OF WAR'
    ],
    // Stage 6: Add author
    [
        '╔══════════════════════════════════════╗',
        boxLine('* Ancient * Wisdom *', 42),
        '╚══════════════════════════════════════╝',
        '',
        '         THE ART OF WAR',
        '',
        '           By Sun Tzu'
    ]
];

// Export function to generate final content for dissolve effect
export function generateContent() {
    // Return the final stage (with full title and author)
    return titleStages[titleStages.length - 1];
}

export async function animate() {
    const height = getTerminalHeight();
    // Use final stage length for consistent positioning across all stages
    const finalStage = titleStages[titleStages.length - 1];
    const startY = Math.floor((height - finalStage.length) / 2);

    for (let i = 0; i < titleStages.length; i++) {
        const stage = titleStages[i];

        clearScreen();
        console.log('\n'.repeat(Math.max(0, startY)));

        for (let j = 0; j < stage.length; j++) {
            const line = stage[j];
            if (j < 3) {
                // Title and borders in crimson
                console.log(centerText(crimson(line)));
            } else if (j === 4) {
                // THE ART OF WAR in gold
                console.log(centerText(gold(line)));
            } else if (j === 6) {
                // Author in white
                console.log(centerText(white(line)));
            } else {
                console.log(centerText(line));
            }
        }
        await sleep(duration);
    }

    await sleep(500); // Extra pause at the end
}