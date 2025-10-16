import blessed from 'blessed';

/**
 * Create TUI interface for game content with gold theme
 * @param {Object} options - Configuration options
 * @param {string} options.title - Title of the screen
 * @param {string} options.content - Main content text
 * @param {Array} options.choices - Array of choice objects {text, value}
 * @param {Object} options.stats - Optional stats object {reputation, wisdom, decisions}
 * @param {Function} options.onChoice - Callback when user makes a choice
 * @param {Function} options.onExit - Callback when user exits
 */
export async function createGameTUI(options) {
    const {
        title,
        content,
        choices = [],
        stats = null,
        onChoice,
        onExit
    } = options;

    return new Promise((resolve) => {
        // Create a screen object
        const screen = blessed.screen({
            smartCSR: true,
            fullUnicode: true,
            dockBorders: true,
            title: 'The General\'s Path',
            cursor: {
                artificial: true,
                shape: 'line',
                blink: true,
                color: null
            }
        });

        // Main container with gold borders
        const mainBox = blessed.box({
            parent: screen,
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: {
                type: 'line',
                fg: '#FFD700' // Gold
            },
            style: {
                border: {
                    fg: '#FFD700'
                }
            }
        });

        // Header box - Game title
        const headerBox = blessed.box({
            parent: mainBox,
            top: 0,
            left: 1,
            width: '100%-2',
            height: 3,
            content: `{center}{bold}【 THE GENERAL'S PATH 】{/bold}\n{center}${title}{/center}`,
            tags: true,
            style: {
                fg: '#FFD700', // Gold
                bold: true
            }
        });

        // Separator line
        const separator1 = blessed.line({
            parent: mainBox,
            top: 3,
            left: 0,
            width: '100%',
            orientation: 'horizontal',
            type: 'line',
            fg: '#FFD700'
        });

        // Stats box (if provided)
        let statsHeight = 0;
        if (stats) {
            statsHeight = 3;
            const statsBox = blessed.box({
                parent: mainBox,
                top: 4,
                left: 2,
                width: '100%-4',
                height: statsHeight,
                content: formatStats(stats),
                tags: true,
                style: {
                    fg: 'white'
                }
            });

            // Separator after stats
            const separator2 = blessed.line({
                parent: mainBox,
                top: 4 + statsHeight,
                left: 0,
                width: '100%',
                orientation: 'horizontal',
                type: 'line',
                fg: '#FFD700'
            });
        }

        // Scrollable content box
        const contentTop = 4 + (stats ? statsHeight + 1 : 0);
        const contentHeight = choices.length > 0 ? '100%-' + (contentTop + 7 + choices.length) : '100%-' + (contentTop + 4);

        const contentBox = blessed.box({
            parent: mainBox,
            top: contentTop,
            left: 2,
            width: '100%-4',
            height: contentHeight,
            content: formatContent(content),
            tags: true,
            scrollable: true,
            alwaysScroll: true,
            scrollbar: {
                ch: '█',
                track: {
                    bg: '#3C2F00'
                },
                style: {
                    fg: '#FFD700',
                    bg: '#FFD700'
                }
            },
            keys: true,
            vi: true,
            mouse: true,
            style: {
                fg: 'white',
                scrollbar: {
                    bg: '#FFD700'
                }
            }
        });

        // Choices list (if provided)
        let choicesList = null;
        if (choices.length > 0) {
            const choicesTop = contentTop + parseInt(contentHeight.replace('100%-', ''));

            // Separator before choices
            const separator3 = blessed.line({
                parent: mainBox,
                bottom: choices.length + 3,
                left: 0,
                width: '100%',
                orientation: 'horizontal',
                type: 'line',
                fg: '#FFD700'
            });

            choicesList = blessed.list({
                parent: mainBox,
                bottom: 3,
                left: 2,
                width: '100%-4',
                height: choices.length + 2,
                items: choices.map((c, i) => `  ${i + 1}. ${c.text}`),
                keys: true,
                vi: true,
                mouse: true,
                style: {
                    selected: {
                        bg: '#FFD700',
                        fg: 'black',
                        bold: true
                    },
                    fg: 'white'
                },
                tags: true
            });

            choicesList.focus();
        } else {
            contentBox.focus();
        }

        // Separator line above footer
        const separator4 = blessed.line({
            parent: mainBox,
            bottom: 2,
            left: 0,
            width: '100%',
            orientation: 'horizontal',
            type: 'line',
            fg: '#FFD700'
        });

        // Footer with controls
        const footerContent = choicesList
            ? '{center}{#808080-fg}↑↓ Select  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Confirm{/}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}'
            : '{center}{#808080-fg}↑↓ Scroll  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Continue{/}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}';

        const footerBox = blessed.box({
            parent: mainBox,
            bottom: 0,
            left: 1,
            width: '100%-2',
            height: 2,
            content: footerContent,
            tags: true,
            style: {
                fg: 'white'
            }
        });

        // Key bindings
        screen.key(['escape', 'q'], () => {
            screen.destroy();
            if (onExit) {
                onExit();
            }
            resolve({ exit: true });
        });

        screen.key(['enter'], () => {
            if (choicesList) {
                const selectedIndex = choicesList.selected;
                const selectedChoice = choices[selectedIndex];
                screen.destroy();
                if (onChoice) {
                    onChoice(selectedChoice.value);
                }
                resolve({ choice: selectedChoice.value });
            } else {
                // No choices, just continue
                screen.destroy();
                resolve({ continue: true });
            }
        });

        // Handle window resize
        screen.on('resize', () => {
            screen.render();
        });

        // Render everything
        screen.render();
    });
}

/**
 * Format game stats display
 */
function formatStats(stats) {
    const { reputation, wisdom, decisions } = stats;
    return `{#FFD700-fg}{bold}Your Status:{/bold}{/}  {#DC143C-fg}◆{/} Reputation: ${reputation}  {#DC143C-fg}◆{/} Wisdom: ${wisdom}  {#DC143C-fg}◆{/} Decisions: ${decisions}`;
}

/**
 * Format content with proper spacing
 */
function formatContent(content) {
    // Handle both string and array content
    if (Array.isArray(content)) {
        return content.join('\n\n');
    }

    const paragraphs = content.split('\n\n');
    return paragraphs.map(p => p.trim()).join('\n\n');
}
