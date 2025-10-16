# Modular Splash Screen System

This directory contains a modular system for managing splash screen animations in the Art of War CLI application.

## Directory Structure

```
splash-screens/
├── animations/      # Individual animation modules
│   ├── paint-splash.js
│   ├── brushstroke-sweep.js
│   ├── box-text-small.js
│   ├── block-letters.js
│   └── boxed-dramatic.js
├── titles/          # Title screen animations
│   ├── full-title.js
│   └── build-title.js
├── effects/         # Visual effects and transitions
│   ├── dissolve.js
│   └── quote-typewriter.js
├── manager.js       # Core animation manager
├── sequences.js     # Animation sequence definitions
├── intro.js         # Main intro controller
├── utils.js         # Shared utilities
└── README.md        # This file
```

## Usage

### Basic Usage

To use the modular system with the default full intro:

```javascript
import { showIntro } from './splash-screens/intro.js';
await showIntro();
```

### Command Line Options

The modular system (`index-modular.js`) supports various command line options:

```bash
# Run with full intro (default)
node index-modular.js

# Run with quick intro
node index-modular.js --quick

# Run with minimal intro
node index-modular.js --minimal

# Run with dramatic boxed version only
node index-modular.js --dramatic

# Skip intro entirely
node index-modular.js --no-intro

# Run specific sequence
node index-modular.js --sequence test-blocks
```

### Available Sequences

- `full-intro` - All animations in sequence (default)
- `quick-intro` - Shorter version with key animations only
- `dramatic-only` - Just the dramatic boxed version and full title
- `minimal` - Simple build title and quote
- `test-*` - Test individual animations

### Creating New Animations

To add a new animation:

1. Create a new module in the appropriate directory:

```javascript
// splash-screens/animations/my-animation.js
import { crimson, centerText, clearScreen, sleep, getTerminalHeight } from '../utils.js';

export const name = 'My Animation';
export const duration = 800; // milliseconds

export const frames = [
    // Your ASCII art frames here
];

export async function animate(options = {}) {
    const height = getTerminalHeight();
    const startY = Math.floor(height / 4);

    clearScreen();
    console.log('\n'.repeat(startY));

    // Your animation logic here

    await sleep(duration);
}
```

2. Register it in `sequences.js`:

```javascript
export const animationRegistry = [
    // ... existing animations
    ['my-animation', './animations/my-animation.js']
];
```

3. Add it to sequences as needed:

```javascript
export const sequences = {
    // ... existing sequences
    'my-sequence': [
        'paint-splash',
        'my-animation',
        'full-title'
    ]
};
```

### Customizing Existing Animations

Each animation module can be edited independently. Common customizations:

- **Colors**: Edit the color imports in each module
- **Timing**: Adjust the `duration` export
- **ASCII Art**: Modify the `frames` array or content generation
- **Box Width**: Use the `boxLine()` function with different widths

### Using Individual Animations

You can test individual animations:

```javascript
import { testAnimation } from './splash-screens/intro.js';
await testAnimation('block-letters');
```

Or from the main menu, select "Replay Intro" to choose specific animations.

## API Reference

### SplashScreenManager

Core class for managing animations:

- `registerAnimation(name, path)` - Load an animation module
- `playAnimation(name, options)` - Play a single animation
- `playSequence(name, pauseBetween)` - Play a sequence of animations
- `defineSequence(name, animations)` - Define a new sequence

### Animation Module Interface

Each animation module should export:

- `name` - Display name of the animation
- `duration` - Duration in milliseconds
- `animate(options)` - Async function to run the animation
- `frames` (optional) - Array of ASCII art frames

### Utilities

Common utilities in `utils.js`:

- `clearScreen()` - Clear the terminal
- `centerText(text)` - Center text on screen
- `boxLine(content, width, borderChar)` - Create padded box lines
- `stripAnsi(str)` - Remove ANSI codes from strings
- `sleep(ms)` - Async sleep function
- Color constants: `crimson`, `gold`, `white`, `gray`, etc.

## Tips

- Keep animations under 1 second for better flow
- Use consistent box widths (60 chars by default)
- Test animations individually before adding to sequences
- Use the `boxLine()` helper for perfect alignment
- Consider terminal size with `getTerminalHeight()` and `getTerminalWidth()`