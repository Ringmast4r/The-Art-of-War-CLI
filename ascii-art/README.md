# ASCII Art Collection

This directory contains ASCII art pieces used throughout The Art of War CLI application.

## Files

- **warriors.js** - Collection of warrior-themed ASCII art for display between sections

## Usage

### Display a random warrior

```javascript
import { displayRandomWarrior } from './ascii-art/warriors.js';
import { crimson, gold } from './splash-screens/utils.js';

// Display random warrior in crimson (default)
await displayRandomWarrior();

// Display random warrior in gold
await displayRandomWarrior(gold);

// Display with custom duration (default is 1500ms)
await displayRandomWarrior(crimson, 2000);
```

### Display a specific warrior by index

```javascript
import { displayWarrior } from './ascii-art/warriors.js';

// Display warrior at index 0 (Sword Guardian)
await displayWarrior(0);

// Display warrior at index 1 (Ancient Warrior)
await displayWarrior(1);

// Display warrior at index 2 (Spear Master)
await displayWarrior(2);
```

### Display all warriors in sequence

```javascript
import { displayAllWarriors } from './ascii-art/warriors.js';

await displayAllWarriors();
```

### Access warrior data directly

```javascript
import { warriors, getRandomWarrior } from './ascii-art/warriors.js';

// Get all warriors
console.log(warriors);

// Get a random warrior object
const warrior = getRandomWarrior();
console.log(warrior.name);  // e.g., "Spear Master"
console.log(warrior.art);   // The ASCII art string
```

## Integration Examples

### Between chapters

```javascript
// In displayChapter function
await displayRandomWarrior(crimson, 1000);
// ... show chapter content
```

### After completing a reading session

```javascript
await displayAllWarriors(gold, 1200);
```

### In menu transitions

```javascript
// Random warrior before returning to main menu
await displayRandomWarrior();
```

## Available Warriors

1. **Sword Guardian** - A warrior with a ceremonial sword and "The Art of War CLI" banner
2. **Ancient Warrior** - A detailed armored warrior figure
3. **Spear Master** - A warrior wielding a spear in dynamic pose
