import { crimson, gold, white, centerText, clearScreen, sleep, getTerminalHeight, boxLine } from '../utils.js';

export const name = 'Full Title Screen';
export const duration = 4000; // Hold for 4 seconds

// Generate the full title screen
export function generateFullTitle() {
    return [
        '╔══════════════════════════════════════════════════════╗',
        boxLine(''),
        boxLine('<<< ANCIENT * STRATEGY * GUIDE >>>'),
        boxLine(''),
        boxLine('████████╗██╗  ██╗███████╗'),
        boxLine('╚══██╔══╝██║  ██║██╔════╝'),
        boxLine('   ██║   ███████║█████╗  '),
        boxLine('   ██║   ██╔══██║██╔══╝  '),
        boxLine('   ██║   ██║  ██║███████╗'),
        boxLine('   ╚═╝   ╚═╝  ╚═╝╚══════╝'),
        boxLine(''),
        boxLine(' █████╗ ██████╗ ████████╗'),
        boxLine('██╔══██╗██╔══██╗╚══██╔══╝'),
        boxLine('███████║██████╔╝   ██║   '),
        boxLine('██╔══██║██╔══██╗   ██║   '),
        boxLine('██║  ██║██║  ██║   ██║   '),
        boxLine('╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   '),
        boxLine(''),
        boxLine('  ██████╗ ███████╗'),
        boxLine(' ██╔═══██╗██╔════╝'),
        boxLine(' ██║   ██║█████╗  '),
        boxLine(' ██║   ██║██╔══╝  '),
        boxLine(' ╚██████╔╝██║     '),
        boxLine('  ╚═════╝ ╚═╝     '),
        boxLine(''),
        boxLine('██╗    ██╗ █████╗ ██████╗ '),
        boxLine('██║    ██║██╔══██╗██╔══██╗'),
        boxLine('██║ █╗ ██║███████║██████╔╝'),
        boxLine('██║███╗██║██╔══██║██╔══██╗'),
        boxLine('╚███╔███╔╝██║  ██║██║  ██║'),
        boxLine(' ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝'),
        boxLine(''),
        boxLine('══════════════════════════════════════════════════'),
        boxLine(''),
        boxLine('By Sun Tzu'),
        boxLine('Master Strategist'),
        boxLine('544-496 BC'),
        boxLine(''),
        '╚══════════════════════════════════════════════════════╝'
    ];
}

// Export function to generate final content for dissolve effect
export function generateContent() {
    return generateFullTitle();
}

export async function animate(options = {}) {
    clearScreen();
    const height = getTerminalHeight();
    const fullTitle = generateFullTitle();
    const startY = Math.floor((height - fullTitle.length) / 2);

    if (options.buildEffect) {
        // Build effect - line by line from top
        for (let i = 0; i <= fullTitle.length; i++) {
            clearScreen();
            console.log('\n'.repeat(Math.max(0, startY)));
            const visibleLines = fullTitle.slice(0, i);

            for (let j = 0; j < visibleLines.length; j++) {
                const line = visibleLines[j];
                // Everything in crimson
                console.log(centerText(crimson(line)));
            }
            await sleep(80); // Slightly slower for dramatic effect
        }
    } else {
        // Just show it all at once
        console.log('\n'.repeat(Math.max(0, startY)));
        for (let j = 0; j < fullTitle.length; j++) {
            const line = fullTitle[j];
            // Everything in crimson
            console.log(centerText(crimson(line)));
        }
    }

    await sleep(duration);
}