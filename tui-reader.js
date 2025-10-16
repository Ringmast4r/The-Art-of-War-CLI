import blessed from 'blessed';
import { chapters } from './chapters.js';
import { addBookmark, removeBookmark, isBookmarked } from './userdata.js';

/**
 * Create and display a TUI chapter reader with Chinese-style borders
 * @param {number} chapterIndex - The index of the chapter to display
 * @param {Function} onExit - Callback when user exits the reader
 * @param {Function} onNext - Callback when user navigates to next chapter
 * @param {Function} onPrev - Callback when user navigates to previous chapter
 */
export async function createChapterReader(chapterIndex, onExit, onNext, onPrev) {
    const chapter = chapters[chapterIndex];

    // Create a screen object
    const screen = blessed.screen({
        smartCSR: true,
        fullUnicode: true,
        dockBorders: true,
        title: `The Art of War - Chapter ${chapterIndex + 1}`,
        cursor: {
            artificial: true,
            shape: 'line',
            blink: true,
            color: null
        }
    });

    // Main container with Chinese-style borders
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

    // Header box - Chapter title
    const headerBox = blessed.box({
        parent: mainBox,
        top: 0,
        left: 1,
        width: '100%-2',
        height: 3,
        content: `{center}{bold}【 CHAPTER ${chapterIndex + 1} 】{/bold}\n{center}${chapter.title}{/center}`,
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
        fg: '#DC143C'
    });

    // Summary box
    const summaryBox = blessed.box({
        parent: mainBox,
        top: 4,
        left: 2,
        width: '100%-4',
        height: 4,
        content: `{#FFD700-fg}{bold}Summary:{/bold}{/}\n${chapter.summary}`,
        tags: true,
        style: {
            fg: 'white'
        }
    });

    // Separator line
    const separator2 = blessed.line({
        parent: mainBox,
        top: 8,
        left: 0,
        width: '100%',
        orientation: 'horizontal',
        type: 'line',
        fg: '#DC143C'
    });

    // Scrollable content box
    const contentBox = blessed.box({
        parent: mainBox,
        top: 9,
        left: 2,
        width: '100%-4',
        height: '100%-13',
        content: formatChapterContent(chapter),
        tags: true,
        scrollable: true,
        alwaysScroll: true,
        wrap: true,  // Enable word wrapping
        shrink: false,
        scrollbar: {
            ch: '█',
            track: {
                bg: '#3C060C'
            },
            style: {
                fg: '#DC143C',
                bg: '#DC143C'
            }
        },
        keys: true,
        vi: true,
        mouse: true,
        style: {
            fg: 'white',
            scrollbar: {
                bg: '#DC143C'
            }
        }
    });

    // Key principles box at bottom
    const principlesBox = blessed.box({
        parent: mainBox,
        bottom: 3,
        left: 2,
        width: '100%-4',
        height: 2,
        content: formatPrinciples(chapter.principles),
        tags: true,
        style: {
            fg: 'white'
        },
        scrollable: false
    });

    // Separator line above footer
    const separator3 = blessed.line({
        parent: mainBox,
        bottom: 2,
        left: 0,
        width: '100%',
        orientation: 'horizontal',
        type: 'line',
        fg: '#DC143C'
    });

    // Check if bookmarked and create footer
    const bookmarked = await isBookmarked('chapter', chapterIndex);
    const bookmarkText = bookmarked
        ? '{#FFD700-fg}[B]{/} {#808080-fg}Remove Bookmark ★{/}'
        : '{#FFD700-fg}[B]{/} {#808080-fg}Add Bookmark ☆{/}';

    // Footer with controls
    const footerBox = blessed.box({
        parent: mainBox,
        bottom: 0,
        left: 1,
        width: '100%-2',
        height: 2,
        content: `{center}{#808080-fg}↑↓ Scroll  {/}  {#FFD700-fg}[N]{/} {#808080-fg}Next{/}  {#FFD700-fg}[P]{/} {#808080-fg}Previous{/}  ${bookmarkText}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}`,
        tags: true,
        style: {
            fg: 'white'
        }
    });

    // Focus on content box for scrolling
    contentBox.focus();

    // Key bindings
    screen.key(['escape', 'q'], () => {
        screen.destroy();
        if (onExit) onExit();
    });

    screen.key(['n'], () => {
        if (chapterIndex < chapters.length - 1) {
            screen.destroy();
            if (onNext) onNext(chapterIndex + 1);
        }
    });

    screen.key(['p'], () => {
        if (chapterIndex > 0) {
            screen.destroy();
            if (onPrev) onPrev(chapterIndex - 1);
        }
    });

    screen.key(['b'], async () => {
        const currentlyBookmarked = await isBookmarked('chapter', chapterIndex);

        if (currentlyBookmarked) {
            await removeBookmark('chapter', chapterIndex);
            footerBox.setContent(`{center}{#808080-fg}↑↓ Scroll  {/}  {#FFD700-fg}[N]{/} {#808080-fg}Next{/}  {#FFD700-fg}[P]{/} {#808080-fg}Previous{/}  {#FFD700-fg}[B]{/} {#808080-fg}Add Bookmark ☆{/}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}`);
        } else {
            await addBookmark('chapter', chapterIndex, chapter.title, chapter.summary);
            footerBox.setContent(`{center}{#808080-fg}↑↓ Scroll  {/}  {#FFD700-fg}[N]{/} {#808080-fg}Next{/}  {#FFD700-fg}[P]{/} {#808080-fg}Previous{/}  {#FFD700-fg}[B]{/} {#808080-fg}Remove Bookmark ★{/}  {#FFD700-fg}[Q/ESC]{/} {#808080-fg}Exit{/}{/center}`);
        }

        screen.render();
    });

    // Handle window resize
    screen.on('resize', () => {
        screen.render();
    });

    // Render everything
    screen.render();

    return screen;
}

/**
 * Format chapter content with proper spacing
 */
function formatChapterContent(chapter) {
    const paragraphs = chapter.content.split('\n\n');
    return paragraphs.map(p => p.trim()).join('\n\n');
}

/**
 * Format key principles list
 */
function formatPrinciples(principles) {
    if (!principles || principles.length === 0) return '';

    const principlesList = principles
        .slice(0, 2) // Show first 2 principles to save space
        .map(p => `{#DC143C-fg}•{/} ${p}`)
        .join('  ');

    const remaining = principles.length - 2;
    const moreText = remaining > 0 ? `  {#808080-fg}(+${remaining} more){/}` : '';

    return `{#FFD700-fg}{bold}Key Principles:{/bold}{/} ${principlesList}${moreText}`;
}
