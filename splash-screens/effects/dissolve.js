import { centerText, clearScreen, softClear, sleep, getTerminalHeight } from '../utils.js';
import { generateFullTitle } from '../titles/full-title.js';
import chalk from 'chalk';

export const name = 'Dissolve to Black';
export const duration = 150; // Faster per level

// Create smooth fade from crimson (#DC143C) to black by progressively darkening
// Crimson RGB: (220, 20, 60)
const fadeLevels = [
    chalk.hex('#DC143C'),  // 100% - Full crimson
    chalk.hex('#C81236'),  // 90%
    chalk.hex('#B41130'),  // 80%
    chalk.hex('#A00F2A'),  // 70%
    chalk.hex('#8C0D24'),  // 60%
    chalk.hex('#780C1E'),  // 50%
    chalk.hex('#640A18'),  // 40%
    chalk.hex('#500812'),  // 30%
    chalk.hex('#3C060C'),  // 20%
    chalk.hex('#280406'),  // 10%
    chalk.hex('#140200'),  // 5%
    null                   // 0% - Black screen
];

export async function animate(contentToDissolve = null) {
    // Use provided content or fallback to full title
    const content = contentToDissolve || generateFullTitle();
    const height = getTerminalHeight();
    const startY = Math.floor((height - content.length) / 2);

    // Skip the first frame (100% crimson) since content is already on screen from the animation
    // This prevents position shift/"dipping"
    await sleep(duration);

    // Start from second frame (90%) and fade to black
    for (let i = 1; i < fadeLevels.length; i++) {
        const fadeColor = fadeLevels[i];

        // Use soft clear (cursor to top) instead of full clear to prevent flicker
        softClear();

        if (fadeColor !== null) {
            // Dissolve the content with progressively darker crimson
            console.log('\n'.repeat(Math.max(0, startY)));
            for (const line of content) {
                console.log(centerText(fadeColor(line)));
            }
        } else {
            // Complete black screen - only now do a full clear
            clearScreen();
        }

        await sleep(duration);
    }

    // Keep black for a moment
    await sleep(300);
}