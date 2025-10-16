import { crimson, centerText, clearScreen, sleep, getTerminalHeight } from '../utils.js';

export const name = 'Small Box Text';
export const duration = 800;

export const frames = [
    [
        ' ╔╦╗╦ ╦╔═╗',
        '  ║ ╠═╣║╣ ',
        '  ╩ ╩ ╩╚═╝',
        '',
        ' ╔═╗╦═╗╔╦╗',
        ' ╠═╣╠╦╝ ║ ',
        ' ╩ ╩╩╚═ ╩ ',
        '',
        ' ╔═╗╔═╗',
        ' ║ ║╠╣ ',
        ' ╚═╝╚  ',
        '',
        ' ╦ ╦╔═╗╦═╗',
        ' ║║║╠═╣╠╦╝',
        ' ╚╩╝╩ ╩╩╚═'
    ]
];

// Export function to generate final content for dissolve effect
export function generateContent() {
    return frames[0];
}

export async function animate() {
    const height = getTerminalHeight();
    const content = frames[0];
    const startY = Math.floor((height - content.length) / 2);

    clearScreen();
    console.log('\n'.repeat(Math.max(0, startY)));

    for (const line of content) {
        console.log(centerText(crimson(line)));
    }

    await sleep(duration);
}