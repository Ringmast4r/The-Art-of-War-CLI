import blessed from 'blessed';
import { quotes } from './quotes.js';

/**
 * Create ornate TUI main menu with crimson/gold theme
 * FIXED: Manual selection tracking to prevent skipping
 */
export async function createMainMenuTUI() {
    return new Promise((resolve) => {
        // Create a screen object
        const screen = blessed.screen({
            smartCSR: true,
            fullUnicode: true,
            dockBorders: true,
            title: 'The Art of War - Interactive CLI'
        });

        // Main container with crimson borders
        const mainBox = blessed.box({
            parent: screen,
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: {
                type: 'line',
                fg: '#DC143C' // Crimson
            },
            style: {
                border: {
                    fg: '#DC143C'
                }
            }
        });

        // Ornate header with title (using safe ASCII)
        const headerBox = blessed.box({
            parent: mainBox,
            top: 0,
            left: 1,
            width: '100%-2',
            height: 5,
            content: `{center}{bold}{#DC143C-fg}=========================================={/}
{center}{bold}{#FFD700-fg}THE ART OF WAR{/}
{center}{#808080-fg}Interactive Reader & Game{/}
{center}{bold}{#DC143C-fg}=========================================={/}`,
            tags: true,
            style: {
                fg: 'white'
            }
        });

        // Random quote box
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        const maxQuoteLength = 70;
        const displayQuote = randomQuote.length > maxQuoteLength
            ? randomQuote.substring(0, maxQuoteLength) + '...'
            : randomQuote;

        const quoteBox = blessed.box({
            parent: mainBox,
            top: 6,
            left: 2,
            width: '100%-4',
            height: 4,
            content: `{center}{#808080-fg}"{/}{white-fg}${displayQuote}{/}{#808080-fg}"{/}\n{center}{#FFD700-fg}- Sun Tzu{/}`,
            tags: true,
            style: {
                fg: 'white'
            }
        });

        // Separator
        const separator1 = blessed.line({
            parent: mainBox,
            top: 10,
            left: 0,
            width: '100%',
            orientation: 'horizontal',
            type: 'line',
            fg: '#DC143C'
        });

        // Menu items
        const menuItems = [
            '  Read Chapters',
            '  Random Quote',
            '  Chapter Overview',
            '  Search Content',
            '  Play: The General\'s Path',
            '  Bookmarks',
            '  View History',
            '  Export Quotes',
            '  View Warrior Art',
            '  About Sun Tzu',
            '  Replay Intro',
            '  Exit'
        ];

        const choices = [
            'chapters',
            'quote',
            'list',
            'search',
            'game',
            'bookmarks',
            'history',
            'export',
            'warriors',
            'about',
            'replay',
            'exit'
        ];

        // Current selection index
        let selectedIndex = 0;

        // Menu list - DISABLED keys, we'll handle manually
        const menuList = blessed.list({
            parent: mainBox,
            top: 11,
            left: 2,
            width: '100%-4',
            height: '100%-16',
            items: menuItems,
            keys: false,  // IMPORTANT: Disable automatic keys
            vi: false,
            mouse: false,
            interactive: true,  // Need this for selection highlighting
            style: {
                selected: {
                    bg: '#DC143C',
                    fg: '#FFD700',
                    bold: true
                },
                fg: 'white',
                border: {
                    fg: '#DC143C'
                }
            },
            border: {
                type: 'line',
                fg: '#DC143C'
            },
            scrollbar: {
                ch: ' ',
                track: {
                    bg: '#3C0000'
                },
                style: {
                    fg: '#DC143C',
                    bg: '#DC143C'
                }
            }
        });

        // Set initial selection and focus
        menuList.select(selectedIndex);
        menuList.focus();

        // Separator above footer
        const separator2 = blessed.line({
            parent: mainBox,
            bottom: 2,
            left: 0,
            width: '100%',
            orientation: 'horizontal',
            type: 'line',
            fg: '#DC143C'
        });

        // Footer with controls
        const footerBox = blessed.box({
            parent: mainBox,
            bottom: 0,
            left: 1,
            width: '100%-2',
            height: 2,
            content: '{center}{#808080-fg}UP/DOWN Navigate  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Select{/}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}',
            tags: true,
            style: {
                fg: 'white'
            }
        });

        // Manual key handling - UP
        screen.key(['up', 'k'], () => {
            selectedIndex = Math.max(0, selectedIndex - 1);
            menuList.select(selectedIndex);
            screen.render();
        });

        // Manual key handling - DOWN
        screen.key(['down', 'j'], () => {
            selectedIndex = Math.min(menuItems.length - 1, selectedIndex + 1);
            menuList.select(selectedIndex);
            screen.render();
        });

        // ENTER key
        screen.key(['enter'], () => {
            screen.destroy();
            resolve({ choice: choices[selectedIndex] });
        });

        // ESC/Q to exit
        screen.key(['escape', 'q'], () => {
            screen.destroy();
            resolve({ choice: 'exit' });
        });

        // Handle window resize gracefully
        screen.on('resize', () => {
            try {
                screen.render();
            } catch (e) {
                // Ignore resize errors
            }
        });

        // Render everything
        try {
            screen.render();
        } catch (e) {
            // If rendering fails, fall back to exit
            screen.destroy();
            resolve({ choice: 'exit' });
        }
    });
}
