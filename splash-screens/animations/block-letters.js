import { crimson, gold, centerText, clearScreen, sleep, getTerminalHeight, getTerminalWidth } from '../utils.js';

export const name = 'Block Letters';
export const duration = 1200;

// Large version (60+ chars wide)
const largeFrame = [
    '████████╗██╗  ██╗███████╗     █████╗ ██████╗ ████████╗',
    '╚══██╔══╝██║  ██║██╔════╝    ██╔══██╗██╔══██╗╚══██╔══╝',
    '   ██║   ███████║█████╗      ███████║██████╔╝   ██║   ',
    '   ██║   ██╔══██║██╔══╝      ██╔══██║██╔══██╗   ██║   ',
    '   ██║   ██║  ██║███████╗    ██║  ██║██║  ██║   ██║   ',
    '   ╚═╝   ╚═╝  ╚═╝╚══════╝    ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ',
    '',
    '',
    '    ██████╗ ███████╗    ██╗    ██╗ █████╗ ██████╗ ',
    '   ██╔═══██╗██╔════╝    ██║    ██║██╔══██╗██╔══██╗',
    '   ██║   ██║█████╗      ██║ █╗ ██║███████║██████╔╝',
    '   ██║   ██║██╔══╝      ██║███╗██║██╔══██║██╔══██╗',
    '   ╚██████╔╝██║         ╚███╔███╔╝██║  ██║██║  ██║',
    '    ╚═════╝ ╚═╝          ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝'
];

// Medium version (40-60 chars wide)
const mediumFrame = [
    '╔╦╗╦ ╦╔═╗  ╔═╗╦═╗╔╦╗',
    ' ║ ╠═╣║╣   ╠═╣╠╦╝ ║ ',
    ' ╩ ╩ ╩╚═╝  ╩ ╩╩╚═ ╩ ',
    '',
    '╔═╗╔═╗  ╦ ╦╔═╗╦═╗',
    '║ ║╠╣   ║║║╠═╣╠╦╝',
    '╚═╝╚    ╚╩╝╩ ╩╩╚═'
];

// Small version (< 40 chars wide)
const smallFrame = [
    'THE ART',
    '',
    'OF WAR'
];

export const frames = [largeFrame]; // Keep for compatibility

// Export function to generate final content for dissolve effect
export function generateContent() {
    const width = getTerminalWidth();

    // Choose frame based on terminal width
    if (width >= 70) {
        return largeFrame;
    } else if (width >= 40) {
        return mediumFrame;
    } else {
        return smallFrame;
    }
}

export async function animate() {
    const height = getTerminalHeight();
    const width = getTerminalWidth();

    // Choose frame based on terminal width
    let selectedFrame;
    if (width >= 70) {
        selectedFrame = largeFrame;
    } else if (width >= 40) {
        selectedFrame = mediumFrame;
    } else {
        selectedFrame = smallFrame;
    }

    const startY = Math.floor((height - selectedFrame.length) / 2);

    clearScreen();
    console.log('\n'.repeat(Math.max(0, startY)));

    // Display all in crimson (consistent with dissolve effect)
    for (let i = 0; i < selectedFrame.length; i++) {
        const line = selectedFrame[i];
        console.log(centerText(crimson(line)));
    }

    await sleep(duration);
}