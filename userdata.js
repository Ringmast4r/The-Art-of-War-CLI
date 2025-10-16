import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// User data file path (stored in user's home directory)
const USER_DATA_DIR = path.join(process.env.APPDATA || process.env.HOME || '.', '.art-of-war-cli');
const USER_DATA_FILE = path.join(USER_DATA_DIR, 'userdata.json');

// Default user data structure
const defaultUserData = {
    bookmarks: [],      // Array of { type: 'chapter'|'quote', index: number, title: string, content: string, date: timestamp }
    history: [],        // Array of { type: 'chapter', index: number, title: string, date: timestamp }
    preferences: {
        introSequence: 'full-intro',
        lastVisited: null
    }
};

// Ensure user data directory exists
async function ensureDataDirectory() {
    try {
        await fs.mkdir(USER_DATA_DIR, { recursive: true });
    } catch (error) {
        console.error('Could not create data directory:', error);
    }
}

// Load user data
export async function loadUserData() {
    await ensureDataDirectory();

    try {
        const data = await fs.readFile(USER_DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // File doesn't exist or is corrupt, return defaults
        return { ...defaultUserData };
    }
}

// Save user data
export async function saveUserData(data) {
    await ensureDataDirectory();

    try {
        await fs.writeFile(USER_DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Could not save user data:', error);
        return false;
    }
}

// Add a bookmark
export async function addBookmark(type, index, title, content) {
    const userData = await loadUserData();

    // Check if already bookmarked
    const exists = userData.bookmarks.some(b => b.type === type && b.index === index);
    if (exists) {
        return { success: false, message: 'Already bookmarked' };
    }

    userData.bookmarks.push({
        type,
        index,
        title,
        content: content ? content.substring(0, 200) : '', // Store first 200 chars
        date: Date.now()
    });

    const saved = await saveUserData(userData);
    return { success: saved, message: saved ? 'Bookmark added' : 'Failed to save bookmark' };
}

// Remove a bookmark
export async function removeBookmark(type, index) {
    const userData = await loadUserData();

    const initialLength = userData.bookmarks.length;
    userData.bookmarks = userData.bookmarks.filter(b => !(b.type === type && b.index === index));

    if (userData.bookmarks.length === initialLength) {
        return { success: false, message: 'Bookmark not found' };
    }

    const saved = await saveUserData(userData);
    return { success: saved, message: saved ? 'Bookmark removed' : 'Failed to remove bookmark' };
}

// Get all bookmarks
export async function getBookmarks() {
    const userData = await loadUserData();
    return userData.bookmarks;
}

// Check if item is bookmarked
export async function isBookmarked(type, index) {
    const userData = await loadUserData();
    return userData.bookmarks.some(b => b.type === type && b.index === index);
}

// Add to history
export async function addToHistory(chapterIndex, title) {
    const userData = await loadUserData();

    // Remove if already in history (will re-add at end)
    userData.history = userData.history.filter(h => h.index !== chapterIndex);

    // Add to end of history
    userData.history.push({
        type: 'chapter',
        index: chapterIndex,
        title,
        date: Date.now()
    });

    // Keep only last 20 items
    if (userData.history.length > 20) {
        userData.history = userData.history.slice(-20);
    }

    await saveUserData(userData);
}

// Get history
export async function getHistory() {
    const userData = await loadUserData();
    return userData.history;
}

// Update preferences
export async function updatePreferences(preferences) {
    const userData = await loadUserData();
    userData.preferences = { ...userData.preferences, ...preferences };
    return await saveUserData(userData);
}

// Get preferences
export async function getPreferences() {
    const userData = await loadUserData();
    return userData.preferences;
}

// Clear all user data
export async function clearUserData() {
    return await saveUserData(defaultUserData);
}