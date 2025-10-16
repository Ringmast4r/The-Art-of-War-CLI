import { gold, crimson, centerText, clearScreen, sleep } from '../utils.js';
import { quotes } from '../../quotes.js';

export const name = 'Quote Typewriter';
export const duration = 3000; // Hold time after displaying

export async function animate(customQuote = null) {
    clearScreen();

    // Select random quote or use custom one (ignore non-string arguments like empty objects)
    let quote = (customQuote && typeof customQuote === 'string')
        ? customQuote
        : quotes[Math.floor(Math.random() * quotes.length)];

    // Ensure quote is a string
    if (typeof quote !== 'string') {
        quote = quote.text || quote.quote || String(quote);
    }

    // Fade in the quote character by character
    const chars = quote.split('');
    let displayedQuote = '';

    console.log('\n\n\n\n\n\n\n\n\n\n');

    for (let i = 0; i < chars.length; i++) {
        displayedQuote += chars[i];
        process.stdout.write('\r' + centerText(gold(displayedQuote)));
        await sleep(30);
    }

    // Add quotation attribution
    await sleep(1000);
    console.log('\n\n' + centerText(crimson('- Sun Tzu')));

    // Hold
    await sleep(duration);

    // Fade to main menu
    await sleep(500);
}