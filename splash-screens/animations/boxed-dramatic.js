import { crimson, gold, centerText, clearScreen, sleep, getTerminalHeight, stripAnsi } from '../utils.js';

export const name = 'Boxed Dramatic';
export const duration = 1000;

// Helper to create a centered line in the box
function centeredBoxLine(content, boxWidth = 70, borderChar = '▓') {
    const innerWidth = boxWidth - 2; // Subtract borders
    const cleanContent = stripAnsi(content);
    const totalPadding = innerWidth - cleanContent.length;
    const leftPad = Math.floor(totalPadding / 2);
    const rightPad = totalPadding - leftPad;

    return borderChar + ' '.repeat(Math.max(0, leftPad)) + content + ' '.repeat(Math.max(0, rightPad)) + borderChar;
}

// Generate the boxed content with proper alignment
function generateBoxedContent() {
    const boxWidth = 70;
    const borderLine = '▓'.repeat(boxWidth);

    // Define the ASCII art with consistent line lengths
    const artLines = [
        '████████╗██╗  ██╗███████╗     █████╗ ██████╗ ████████╗',
        '╚══██╔══╝██║  ██║██╔════╝    ██╔══██╗██╔══██╗╚══██╔══╝',
        '   ██║   ███████║█████╗      ███████║██████╔╝   ██║   ',
        '   ██║   ██╔══██║██╔══╝      ██╔══██║██╔══██╗   ██║   ',
        '   ██║   ██║  ██║███████╗    ██║  ██║██║  ██║   ██║   ',
        '   ╚═╝   ╚═╝  ╚═╝╚══════╝    ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   '
    ];

    const ofWarLines = [
        '    ██████╗ ███████╗    ██╗    ██╗ █████╗ ██████╗ ',
        '   ██╔═══██╗██╔════╝    ██║    ██║██╔══██╗██╔══██╗',
        '   ██║   ██║█████╗      ██║ █╗ ██║███████║██████╔╝',
        '   ██║   ██║██╔══╝      ██║███╗██║██╔══██║██╔══██╗',
        '   ╚██████╔╝██║         ╚███╔███╔╝██║  ██║██║  ██║',
        '    ╚═════╝ ╚═╝          ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝'
    ];

    const result = [
        borderLine,
        centeredBoxLine('', boxWidth),
        centeredBoxLine('', boxWidth),
        centeredBoxLine('THE ART', boxWidth),
        centeredBoxLine('', boxWidth)
    ];

    // Add "THE ART" lines
    for (const line of artLines) {
        result.push(centeredBoxLine(line, boxWidth));
    }

    result.push(centeredBoxLine('', boxWidth));
    result.push(centeredBoxLine('', boxWidth));
    result.push(centeredBoxLine('OF WAR', boxWidth));
    result.push(centeredBoxLine('', boxWidth));

    // Add "OF WAR" lines
    for (const line of ofWarLines) {
        result.push(centeredBoxLine(line, boxWidth));
    }

    result.push(centeredBoxLine('', boxWidth));
    result.push(centeredBoxLine('', boxWidth));
    result.push(borderLine);

    return result;
}

// Export function to generate final content for dissolve effect
export function generateContent() {
    return generateBoxedContent();
}

export async function animate() {
    const height = getTerminalHeight();
    const content = generateBoxedContent();
    const startY = Math.floor((height - content.length) / 2);

    clearScreen();
    console.log('\n'.repeat(Math.max(0, startY)));
    for (const line of content) {
        console.log(centerText(crimson(line)));
    }

    await sleep(duration);
}