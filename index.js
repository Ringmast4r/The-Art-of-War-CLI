#!/usr/bin/env node

import inquirer from 'inquirer';
import ora from 'ora';
import fs from 'fs/promises';
import path from 'path';
import { chapters } from './chapters.js';
import { quotes } from './quotes.js';
import {
    addBookmark,
    removeBookmark,
    getBookmarks,
    isBookmarked,
    addToHistory,
    getHistory
} from './userdata.js';

// Import the modular splash screen system
import { showIntro, showQuickIntro, showMinimalIntro, playIntro } from './splash-screens/intro.js';
import { crimson, darkRed, gold, white, gray, clearScreen, centerText, sleep } from './splash-screens/utils.js';

// Import ASCII art
import { warriors, displayRandomWarrior, displayWarrior, displayAllWarriors } from './ascii-art/warriors.js';

// Import TUI reader
import { createChapterReader } from './tui-reader.js';

// Import main menu (TUI with fixed navigation)
import { createMainMenuTUI } from './main-menu-tui-fixed.js';

// Import game
import { startGame } from './game/generals-path.js';

// Helper function to create blessed.js menu - replaces inquirer promptWithEsc
async function showBlessedMenu(title, menuItems, menuValues) {
    return new Promise((resolve) => {
        // Add small delay to ensure previous screen is fully cleaned up
        setTimeout(() => {
            import('blessed').then(blessedModule => {
                const blessed = blessedModule.default;
                const screen = blessed.screen({
                    smartCSR: true,
                    fullUnicode: true,
                    title: title
                });

                const mainBox = blessed.box({
                    parent: screen,
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: { type: 'line', fg: '#DC143C' }
                });

                const headerBox = blessed.box({
                    parent: mainBox,
                    top: 0,
                    left: 1,
                    width: '100%-2',
                    height: 3,
                    content: `{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}\n{center}{bold}{#FFD700-fg}${title.toUpperCase()}{/}\n{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}`,
                    tags: true
                });

                let selectedIndex = 0;
                let isHandlingKey = false; // Prevent double-processing

                const menuList = blessed.list({
                    parent: mainBox,
                    top: 4,
                    left: 2,
                    width: '100%-4',
                    height: '100%-7',
                    items: menuItems,
                    keys: false,
                    vi: false,
                    mouse: false,
                    interactive: true,
                    style: {
                        selected: { bg: '#DC143C', fg: '#FFD700', bold: true },
                        fg: 'white',
                        border: { fg: '#DC143C' }
                    },
                    border: { type: 'line', fg: '#DC143C' }
                });

                menuList.select(selectedIndex);
                menuList.focus();

                const footerBox = blessed.box({
                    parent: mainBox,
                    bottom: 0,
                    left: 1,
                    width: '100%-2',
                    height: 2,
                    content: '{center}{#808080-fg}UP/DOWN Navigate  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Select{/}  {#FFD700-fg}[ESC]{/} {#808080-fg}Back{/}{/center}',
                    tags: true
                });

                // Cleanup function to ensure proper screen destruction
                const cleanup = () => {
                    try {
                        screen.destroy();
                    } catch (e) {
                        // Screen already destroyed
                    }
                };

                screen.key(['up', 'k'], () => {
                    if (isHandlingKey) return;
                    selectedIndex = Math.max(0, selectedIndex - 1);
                    menuList.select(selectedIndex);
                    screen.render();
                });

                screen.key(['down', 'j'], () => {
                    if (isHandlingKey) return;
                    selectedIndex = Math.min(menuItems.length - 1, selectedIndex + 1);
                    menuList.select(selectedIndex);
                    screen.render();
                });

                screen.key(['enter'], () => {
                    if (isHandlingKey) return;
                    isHandlingKey = true;
                    const value = menuValues[selectedIndex];
                    cleanup();
                    resolve(value);
                });

                screen.key(['escape', 'q'], () => {
                    if (isHandlingKey) return;
                    isHandlingKey = true;
                    cleanup();
                    resolve('back');
                });

                screen.on('resize', () => {
                    try { screen.render(); } catch (e) {}
                });

                screen.render();
            }).catch((err) => {
                console.error('Failed to load blessed module:', err);
                resolve('back');
            });
        }, 50); // 50ms delay to ensure previous screen cleanup
    });
}

// Check for command line arguments
const args = process.argv.slice(2);
let introSequence = 'full-intro'; // Default

// Parse command line options
if (args.includes('--quick')) {
    introSequence = 'quick-intro';
} else if (args.includes('--minimal')) {
    introSequence = 'minimal';
} else if (args.includes('--dramatic')) {
    introSequence = 'dramatic-only';
} else if (args.includes('--no-intro')) {
    introSequence = null;
} else if (args.includes('--sequence')) {
    const seqIndex = args.indexOf('--sequence');
    if (seqIndex !== -1 && args[seqIndex + 1]) {
        introSequence = args[seqIndex + 1];
    }
}

// Main menu
async function mainMenu(skipClear = false) {
    // Use TUI menu with manual key handling (no skipping!)
    const { choice } = await createMainMenuTUI();

    switch (choice) {
        case 'chapters':
            await readChapters();
            break;
        case 'quote':
            await showRandomQuote();
            break;
        case 'list':
            await showChapterList();
            break;
        case 'search':
            await searchContent();
            break;
        case 'game':
            await startGame();
            await mainMenu();
            break;
        case 'bookmarks':
            await viewBookmarks();
            break;
        case 'history':
            await viewHistory();
            break;
        case 'export':
            await exportQuotes();
            break;
        case 'warriors':
            await viewWarriorArt();
            break;
        case 'about':
            await showAbout();
            break;
        case 'replay':
            await selectAndPlayIntro();
            await mainMenu();
            break;
        case 'exit':
            await exitApp();
            break;
    }
}

// Allow user to select which intro to play - using blessed.js to avoid skipping
async function selectAndPlayIntro() {
    return new Promise((resolve) => {
        const blessed = (async () => (await import('blessed')).default)();

        blessed.then(blessedModule => {
            const screen = blessedModule.screen({
                smartCSR: true,
                fullUnicode: true,
                title: 'Select Intro Sequence'
            });

            const mainBox = blessedModule.box({
                parent: screen,
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: {
                    type: 'line',
                    fg: '#DC143C'
                }
            });

            const headerBox = blessedModule.box({
                parent: mainBox,
                top: 0,
                left: 1,
                width: '100%-2',
                height: 3,
                content: `{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}
{center}{bold}{#FFD700-fg}SELECT INTRO SEQUENCE{/}
{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}`,
                tags: true
            });

            const menuItems = [
                'Full Intro (All Animations)',
                'Quick Intro',
                'Dramatic Only',
                'Minimal',
                '─────────────────',
                'Paint Splash Only',
                'Brushstroke Only',
                'Explosive Brush Only',
                'Sword Slash Only',
                'Diagonal Brush Only',
                'Small Box Text Only',
                'Block Letters Only',
                'Boxed Dramatic Only',
                'Build Title Only',
                'Full Title Only',
                '─────────────────',
                'Cancel'
            ];

            const sequenceValues = [
                'full-intro',
                'quick-intro',
                'dramatic-only',
                'minimal',
                null, // separator
                'test-paint',
                'test-brush',
                'test-explosive',
                'test-sword',
                'test-diagonal',
                'test-small',
                'test-blocks',
                'test-boxed',
                'test-build',
                'test-full',
                null, // separator
                'cancel'
            ];

            let selectedIndex = 0;

            const menuList = blessedModule.list({
                parent: mainBox,
                top: 4,
                left: 2,
                width: '100%-4',
                height: '100%-7',
                items: menuItems,
                keys: false,
                vi: false,
                mouse: false,
                interactive: true,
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
                }
            });

            menuList.select(selectedIndex);
            menuList.focus();

            const footerBox = blessedModule.box({
                parent: mainBox,
                bottom: 0,
                left: 1,
                width: '100%-2',
                height: 2,
                content: '{center}{#808080-fg}UP/DOWN Navigate  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Select{/}  {#FFD700-fg}[ESC]{/} {#808080-fg}Cancel{/}{/center}',
                tags: true
            });

            // Manual key handling - UP
            screen.key(['up', 'k'], () => {
                // Skip separators
                do {
                    selectedIndex = Math.max(0, selectedIndex - 1);
                } while (sequenceValues[selectedIndex] === null && selectedIndex > 0);

                menuList.select(selectedIndex);
                screen.render();
            });

            // Manual key handling - DOWN
            screen.key(['down', 'j'], () => {
                // Skip separators
                do {
                    selectedIndex = Math.min(menuItems.length - 1, selectedIndex + 1);
                } while (sequenceValues[selectedIndex] === null && selectedIndex < menuItems.length - 1);

                menuList.select(selectedIndex);
                screen.render();
            });

            // ENTER key
            screen.key(['enter'], async () => {
                const sequence = sequenceValues[selectedIndex];
                screen.destroy();

                if (sequence && sequence !== 'cancel') {
                    await playIntro(sequence);
                }

                resolve();
            });

            // ESC to cancel
            screen.key(['escape', 'q'], () => {
                screen.destroy();
                resolve();
            });

            screen.on('resize', () => {
                try {
                    screen.render();
                } catch (e) {
                    // Ignore resize errors
                }
            });

            screen.render();
        }).catch((err) => {
            console.error('Failed to load blessed module:', err);
            resolve();
        });
    });
}

// Chapter selection - using blessed.js to avoid skipping
async function readChapters() {
    return new Promise((resolve) => {
        const blessed = (async () => (await import('blessed')).default)();

        blessed.then(async blessedModule => {
            const screen = blessedModule.screen({
                smartCSR: true,
                fullUnicode: true,
                title: 'Select Chapter'
            });

            const mainBox = blessedModule.box({
                parent: screen,
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: {
                    type: 'line',
                    fg: '#DC143C'
                }
            });

            const headerBox = blessedModule.box({
                parent: mainBox,
                top: 0,
                left: 1,
                width: '100%-2',
                height: 3,
                content: `{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}
{center}{bold}{#FFD700-fg}SELECT A CHAPTER{/}
{center}{bold}{#DC143C-fg}═══════════════════════════════════════{/}`,
                tags: true
            });

            const menuItems = chapters.map((ch, index) => `${index + 1}. ${ch.title}`);
            menuItems.push('← Back to Menu');

            const chapterIndices = chapters.map((ch, index) => index);
            chapterIndices.push('back');

            let selectedIndex = 0;

            const menuList = blessedModule.list({
                parent: mainBox,
                top: 4,
                left: 2,
                width: '100%-4',
                height: '100%-7',
                items: menuItems,
                keys: false,
                vi: false,
                mouse: false,
                interactive: true,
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

            menuList.select(selectedIndex);
            menuList.focus();

            const footerBox = blessedModule.box({
                parent: mainBox,
                bottom: 0,
                left: 1,
                width: '100%-2',
                height: 2,
                content: '{center}{#808080-fg}UP/DOWN Navigate  {/}  {#FFD700-fg}[ENTER]{/} {#808080-fg}Select{/}  {#FFD700-fg}[ESC]{/} {#808080-fg}Back{/}{/center}',
                tags: true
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
            screen.key(['enter'], async () => {
                const chapter = chapterIndices[selectedIndex];
                screen.destroy();

                if (chapter === 'back') {
                    await mainMenu();
                    resolve();
                } else {
                    await displayChapter(chapter);
                    resolve();
                }
            });

            // ESC to cancel
            screen.key(['escape', 'q'], async () => {
                screen.destroy();
                await mainMenu();
                resolve();
            });

            screen.on('resize', () => {
                try {
                    screen.render();
                } catch (e) {
                    // Ignore resize errors
                }
            });

            screen.render();
        }).catch(async (err) => {
            console.error('Failed to load blessed module:', err);
            await mainMenu();
            resolve();
        });
    });
}

// Display chapter using TUI reader
async function displayChapter(chapterIndex) {
    const chapter = chapters[chapterIndex];

    // Add to history
    await addToHistory(chapterIndex, chapter.title);

    // Create TUI reader with navigation callbacks
    await createChapterReader(
        chapterIndex,
        // onExit - return to chapters menu
        async () => {
            await readChapters();
        },
        // onNext - go to next chapter
        async (nextIndex) => {
            await displayChapter(nextIndex);
        },
        // onPrev - go to previous chapter
        async (prevIndex) => {
            await displayChapter(prevIndex);
        }
    );
}

// Random quote display
async function showRandomQuote() {
    clearScreen();

    const quote = quotes[Math.floor(Math.random() * quotes.length)];

    console.log('\n\n\n\n\n\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(gold('WISDOM OF SUN TZU')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n\n');

    // Display quote with proper word wrapping
    const maxWidth = Math.min(80, process.stdout.columns || 80);
    const words = quote.split(' ');
    let lines = [];
    let currentLine = '';

    for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (testLine.length <= maxWidth - 10) { // Leave margin
            currentLine = testLine;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    if (currentLine) {
        lines.push(currentLine);
    }

    // Display each line cleanly without typewriter effect
    for (const line of lines) {
        console.log(centerText(gold(line)));
        await sleep(100); // Small delay between lines for smooth appearance
    }

    console.log('\n' + centerText(crimson('- Sun Tzu')));
    console.log('\n\n');

    const menuItems = ['Another Quote', 'Main Menu'];
    const menuValues = ['another', 'menu'];
    const action = await showBlessedMenu('Options', menuItems, menuValues);

    if (action === 'another') {
        await showRandomQuote();
    } else {
        await mainMenu();
    }
}

// Chapter overview list
async function showChapterList() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('ALL CHAPTERS')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    chapters.forEach((ch, index) => {
        console.log(gold(`${index + 1}. ${ch.title}`));
        console.log(gray(`   ${ch.summary}\n`));
    });

    console.log(gray(centerText('\nPress ENTER to return...')));
    await inquirer.prompt([{
        type: 'input',
        name: 'continue',
        message: '',
        prefix: ''
    }]);

    await mainMenu();
}

// Search functionality
async function searchContent() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('SEARCH')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    const { keyword } = await inquirer.prompt([
        {
            type: 'input',
            name: 'keyword',
            message: crimson('Enter search term:'),
            prefix: gold('▸'),
            validate: input => input.length > 0 || 'Please enter a search term'
        }
    ]);

    clearScreen();

    const spinner = ora({
        text: crimson(`Searching for "${keyword}"...`),
        spinner: 'dots',
        color: 'red'
    }).start();

    await sleep(1000);
    spinner.stop();

    const results = [];

    // Search quotes
    quotes.forEach(quote => {
        if (quote.toLowerCase().includes(keyword.toLowerCase())) {
            results.push({ type: 'Quote', content: quote });
        }
    });

    // Search chapters
    chapters.forEach((ch, index) => {
        if (ch.content.toLowerCase().includes(keyword.toLowerCase()) ||
            ch.title.toLowerCase().includes(keyword.toLowerCase())) {
            results.push({
                type: `Chapter ${index + 1}`,
                content: ch.title
            });
        }
    });

    if (results.length > 0) {
        console.log(gold(`Found ${results.length} results:\n`));
        results.forEach(result => {
            console.log(crimson(`• ${result.type}:`));
            console.log(white(`  ${result.content}\n`));
        });
    } else {
        console.log(crimson('No results found.'));
    }

    console.log(gray(centerText('\nPress ENTER to return...')));
    await inquirer.prompt([{
        type: 'input',
        name: 'continue',
        message: '',
        prefix: ''
    }]);

    await mainMenu();
}

// View Warrior Art
async function viewWarriorArt() {
    const menuItems = [
        'View All Warriors (Sequence)',
        'Random Warrior',
        'Sword Guardian',
        'Ancient Warrior',
        'Spear Master',
        '← Back to Menu'
    ];
    const menuValues = ['all', 'random', 0, 1, 2, 'back'];

    const artChoice = await showBlessedMenu('Warrior Art Gallery', menuItems, menuValues);

    if (artChoice === 'back') {
        await mainMenu();
        return;
    }

    if (artChoice === 'all') {
        await displayAllWarriors(crimson, 2000);
        await viewWarriorArt();
    } else if (artChoice === 'random') {
        await displayRandomWarrior(gold, 2000);
        await viewWarriorArt();
    } else {
        await displayWarrior(artChoice, crimson, 2000);
        await viewWarriorArt();
    }
}

// About section with expanded history
async function showAbout() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('ABOUT SUN TZU & THE ART OF WAR')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    // Section 1: Sun Tzu's Biography
    console.log(gold('═══ THE MASTER STRATEGIST ═══\n'));
    console.log(white(`Sun Tzu (孫子, 544-496 BC), also known as Sun Wu or Sunzi, was a Chinese
military general, strategist, and philosopher during the Eastern Zhou period's
Spring and Autumn Period. Born in the State of Qi, he later served the King
of Wu, where he trained the king's army and achieved legendary victories.

According to historical records, Sun Tzu's military genius was first recognized
when he successfully trained the King of Wu's royal concubines in military
discipline - a dramatic demonstration that proved his theories could transform
even the most unlikely individuals into effective soldiers.
`));

    console.log(gray('\nPress ENTER to continue...\n'));
    await inquirer.prompt([{ type: 'input', name: 'c1', message: '', prefix: '' }]);
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('ABOUT SUN TZU & THE ART OF WAR')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    // Section 2: The Art of War
    console.log(gold('═══ THE ART OF WAR ═══\n'));
    console.log(white(`The Art of War (孫子兵法) is an ancient Chinese military treatise composed
of 13 chapters, each devoted to a distinct aspect of warfare and strategy.
Written in the 5th century BC, it is one of the oldest and most successful
military strategy texts in history.

The text emphasizes:
${crimson('•')} Winning without fighting through superior strategy
${crimson('•')} Understanding terrain, weather, and human psychology
${crimson('•')} Deception, intelligence gathering, and adaptability
${crimson('•')} The importance of preparation and knowing oneself

The work advocates a philosophy where the acme of skill is to subdue the
enemy without fighting, making it relevant far beyond the battlefield.
`));

    console.log(gray('\nPress ENTER to continue...\n'));
    await inquirer.prompt([{ type: 'input', name: 'c2', message: '', prefix: '' }]);
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('ABOUT SUN TZU & THE ART OF WAR')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    // Section 3: Cao Cao's Commentary
    console.log(gold('═══ CAO CAO\'S LEGACY ═══\n'));
    console.log(white(`While Sun Tzu wrote The Art of War, one of its most important commentaries
was written by Cao Cao (曹操, 155-220 AD), the legendary warlord, military
genius, and eventual founder of the Wei dynasty during the Three Kingdoms period.

Cao Cao didn't write The Art of War itself - he wrote the definitive ancient
commentary on it. His annotations, compiled around 200 AD, became so influential
that they were passed down through generations as the standard interpretation.

Cao Cao's commentary was crucial because:
${crimson('•')} He was a brilliant military strategist who applied Sun Tzu's principles
${crimson('•')} His notes clarified obscure passages and provided practical examples
${crimson('•')} He validated Sun Tzu's theories through his own battlefield successes
${crimson('•')} His version became the basis for most later translations

Many historians credit Cao Cao with preserving and popularizing The Art of War
for future generations. His military campaigns demonstrated the effectiveness
of Sun Tzu's strategies, cementing the text's reputation.
`));

    console.log(gray('\nPress ENTER to continue...\n'));
    await inquirer.prompt([{ type: 'input', name: 'c3', message: '', prefix: '' }]);
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('ABOUT SUN TZU & THE ART OF WAR')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    // Section 4: Modern Influence
    console.log(gold('═══ ENDURING INFLUENCE ═══\n'));
    console.log(white(`The Art of War remains the most influential strategy text in East Asian
warfare and has profoundly affected both Western and Eastern military thinking,
business tactics, legal strategy, politics, sports, and beyond.

Modern Applications:
${crimson('•')} Military academies worldwide study it as essential reading
${crimson('•')} Business leaders apply its principles to corporate strategy
${crimson('•')} Sports coaches use it for competitive advantage
${crimson('•')} Negotiators employ its tactics in diplomacy and law
${crimson('•')} Technology companies apply it to market competition

The text has been translated into dozens of languages and continues to be
studied over 2,500 years after its composition. Its emphasis on wisdom over
force, strategy over brute strength, and knowledge over ignorance makes it
timelessly relevant.
`));

    console.log('\n');
    console.log(centerText(crimson('"The supreme art of war is to subdue')));
    console.log(centerText(crimson('the enemy without fighting."')));
    console.log(centerText(gold('- Sun Tzu')));

    console.log('\n' + gray(centerText('Press ENTER to return to main menu...')));
    await inquirer.prompt([{
        type: 'input',
        name: 'continue',
        message: '',
        prefix: ''
    }]);

    await mainMenu();
}

// View bookmarks
async function viewBookmarks() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(gold('★ BOOKMARKS ★')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    const bookmarks = await getBookmarks();

    if (bookmarks.length === 0) {
        console.log(centerText(gray('No bookmarks yet.')));
        console.log(centerText(gray('Bookmark chapters or quotes to see them here.')));
        console.log('\n');
        console.log(gray(centerText('Press ENTER to return...')));
        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: '',
            prefix: ''
        }]);
        await mainMenu();
        return;
    }

    // Sort bookmarks by date (newest first)
    bookmarks.sort((a, b) => b.date - a.date);

    // Display bookmarks
    bookmarks.forEach((bookmark, index) => {
        const date = new Date(bookmark.date).toLocaleDateString();
        console.log(gold(`${index + 1}. [${bookmark.type.toUpperCase()}] ${bookmark.title}`));
        if (bookmark.content) {
            console.log(gray(`   "${bookmark.content.substring(0, 60)}..."`));
        }
        console.log(gray(`   Saved: ${date}\n`));
    });

    const menuItems = bookmarks.map((bookmark) => `${bookmark.type === 'chapter' ? '📖' : '💭'} ${bookmark.title}`);
    menuItems.push('← Back to Menu');
    const menuValues = bookmarks.map((bookmark, index) => index);
    menuValues.push('back');

    const choice = await showBlessedMenu('Select Bookmark', menuItems, menuValues);

    if (choice === 'back') {
        await mainMenu();
        return;
    }

    const bookmark = bookmarks[choice];
    if (bookmark.type === 'chapter') {
        await displayChapter(bookmark.index);
    } else {
        // Display the bookmarked quote
        clearScreen();
        console.log('\n\n\n\n\n\n');
        console.log(centerText(crimson('═══════════════════════════════════════')));
        console.log(centerText(gold('BOOKMARKED QUOTE')));
        console.log(centerText(crimson('═══════════════════════════════════════')));
        console.log('\n\n');
        console.log(centerText(white(`"${bookmark.content}"`)));
        console.log('\n\n' + centerText(crimson('- Sun Tzu')));
        console.log('\n\n');
        console.log(gray(centerText('Press ENTER to return...')));
        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: '',
            prefix: ''
        }]);
        await viewBookmarks();
    }
}

// View history
async function viewHistory() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('READING HISTORY')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    const history = await getHistory();

    if (history.length === 0) {
        console.log(centerText(gray('No reading history yet.')));
        console.log(centerText(gray('Start reading chapters to build your history.')));
        console.log('\n');
        console.log(gray(centerText('Press ENTER to return...')));
        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: '',
            prefix: ''
        }]);
        await mainMenu();
        return;
    }

    // Display history (most recent first)
    const reversedHistory = [...history].reverse();
    reversedHistory.forEach((item, index) => {
        const date = new Date(item.date).toLocaleString();
        console.log(gold(`${index + 1}. Chapter ${item.index + 1}: ${item.title}`));
        console.log(gray(`   Read: ${date}\n`));
    });

    const menuItems = reversedHistory.map((item) => `Chapter ${item.index + 1}: ${item.title}`);
    menuItems.push('← Back to Menu');
    const menuValues = reversedHistory.map((item) => item.index);
    menuValues.push('back');

    const choice = await showBlessedMenu('Select Chapter', menuItems, menuValues);

    if (choice === 'back') {
        await mainMenu();
    } else {
        await displayChapter(choice);
    }
}

// Export quotes to file
async function exportQuotes() {
    clearScreen();

    console.log('\n');
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log(centerText(crimson('EXPORT QUOTES')));
    console.log(centerText(crimson('═══════════════════════════════════════')));
    console.log('\n');

    const menuItems = ['All Quotes', 'Random Selection (10 quotes)', 'Select Number of Quotes', '← Back'];
    const menuValues = ['all', 'random', 'custom', 'back'];
    const exportChoice = await showBlessedMenu('Export Quotes', menuItems, menuValues);

    if (exportChoice === 'back') {
        await mainMenu();
        return;
    }

    let quotesToExport = [];
    let filename = 'art_of_war_quotes.txt';

    switch (exportChoice) {
        case 'all':
            quotesToExport = quotes;
            break;
        case 'random':
            // Get 10 random quotes
            const shuffled = [...quotes].sort(() => 0.5 - Math.random());
            quotesToExport = shuffled.slice(0, 10);
            filename = 'art_of_war_quotes_selection.txt';
            break;
        case 'custom':
            const { numQuotes } = await inquirer.prompt([
                {
                    type: 'number',
                    name: 'numQuotes',
                    message: crimson('How many quotes to export?'),
                    prefix: gold('▸'),
                    default: 5,
                    validate: (input) => {
                        if (input > 0 && input <= quotes.length) {
                            return true;
                        }
                        return `Please enter a number between 1 and ${quotes.length}`;
                    }
                }
            ]);
            const shuffledCustom = [...quotes].sort(() => 0.5 - Math.random());
            quotesToExport = shuffledCustom.slice(0, numQuotes);
            filename = `art_of_war_${numQuotes}_quotes.txt`;
            break;
    }

    // Ask for filename
    const { customFilename } = await inquirer.prompt([
        {
            type: 'input',
            name: 'customFilename',
            message: crimson('Enter filename (or press ENTER for default):'),
            prefix: gold('▸'),
            default: filename
        }
    ]);

    // Ensure .txt extension
    const finalFilename = customFilename.endsWith('.txt') ? customFilename : `${customFilename}.txt`;

    // Create content
    let content = '═══════════════════════════════════════════════════════════\n';
    content += '                    THE ART OF WAR\n';
    content += '                      By Sun Tzu\n';
    content += '                  Selected Quotes\n';
    content += '═══════════════════════════════════════════════════════════\n\n';
    content += `Exported on: ${new Date().toLocaleDateString()}\n`;
    content += `Total quotes: ${quotesToExport.length}\n\n`;
    content += '─────────────────────────────────────────────────────────\n\n';

    quotesToExport.forEach((quote, index) => {
        content += `${index + 1}.\n`;
        content += `"${quote}"\n`;
        content += '                                        - Sun Tzu\n\n';
        content += '─────────────────────────────────────────────────────────\n\n';
    });

    content += '\n═══════════════════════════════════════════════════════════\n';
    content += 'Generated by The Art of War CLI\n';
    content += 'https://github.com/Ringmast4r/art-of-war-cli\n';

    // Save file
    const spinner = ora({
        text: crimson(`Saving to ${finalFilename}...`),
        spinner: 'dots',
        color: 'red'
    }).start();

    try {
        const filePath = path.join(process.cwd(), finalFilename);
        await fs.writeFile(filePath, content, 'utf8');
        await sleep(1000);
        spinner.succeed(gold(`Successfully exported to ${finalFilename}`));

        console.log('\n' + white(`File saved at: ${filePath}`));
        console.log(gray('\nPress ENTER to return...'));

        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: '',
            prefix: ''
        }]);
    } catch (error) {
        spinner.fail(crimson('Failed to save file'));
        console.error(darkRed(`Error: ${error.message}`));

        console.log(gray('\nPress ENTER to return...'));
        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: '',
            prefix: ''
        }]);
    }

    await mainMenu();
}

// Exit with style
async function exitApp() {
    clearScreen();

    console.log('\n\n\n\n\n\n\n\n');

    // Typewriter farewell
    const farewell = '"Victory comes from finding opportunities in problems."';
    let displayed = '';

    for (const char of farewell) {
        displayed += char;
        process.stdout.write('\r' + centerText(gold(displayed)));
        await sleep(40);
    }

    await sleep(1000);
    console.log('\n\n' + centerText(crimson('- Sun Tzu')));
    await sleep(1500);
    console.log('\n' + centerText(white('Farewell, warrior.')));

    await sleep(1500);
    clearScreen();
    process.exit(0);
}

// Main entry point
(async function start() {
    try {
        // Show the intro sequence if not disabled
        if (introSequence) {
            await playIntro(introSequence);
        }

        // Then go to main menu
        await mainMenu();
    } catch (error) {
        if (error.isTtyError) {
            console.error('This app requires an interactive terminal');
        } else if (error.message && error.message.includes('User force closed')) {
            clearScreen();
            console.log(crimson('\nExiting...'));
            process.exit(0);
        } else {
            console.error('An error occurred:', error);
        }
        process.exit(1);
    }
})();