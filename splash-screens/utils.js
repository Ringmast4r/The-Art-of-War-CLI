import chalk from 'chalk';

// Color theme exports
export const crimson = chalk.hex('#DC143C');
export const darkRed = chalk.hex('#8B0000');
export const gold = chalk.hex('#FFD700');
export const white = chalk.white;
export const gray = chalk.gray;
export const black = chalk.black;

// Terminal dimensions
export const getTerminalWidth = () => process.stdout.columns || 80;
export const getTerminalHeight = () => process.stdout.rows || 24;

// Clear screen function - no flicker
export function clearScreen() {
    console.clear();
}

// Soft clear - moves cursor to top without full clear (reduces flicker)
export function softClear() {
    process.stdout.write('\x1B[H');
}

// Remove ANSI color codes to get true length
export function stripAnsi(str) {
    return str.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
}

// Center text properly
export function centerText(text) {
    const width = getTerminalWidth();
    const lines = text.split('\n');
    return lines.map(line => {
        const cleanLine = stripAnsi(line);
        const padding = Math.max(0, Math.floor((width - cleanLine.length) / 2));
        return ' '.repeat(padding) + line;
    }).join('\n');
}

// Sleep function
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to create properly padded box line
export function boxLine(content, width = 60, borderChar = '║') {
    const innerWidth = width - 2; // Subtract 2 for borders
    const contentLength = stripAnsi(content).length;
    const totalPadding = innerWidth - contentLength;
    const leftPad = Math.floor(totalPadding / 2);
    const rightPad = totalPadding - leftPad;

    return borderChar + ' '.repeat(leftPad) + content + ' '.repeat(rightPad) + borderChar;
}