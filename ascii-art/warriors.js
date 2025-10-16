import { crimson, gold, centerText, clearScreen, sleep } from '../splash-screens/utils.js';

// Collection of warrior-themed ASCII art for display between sections

export const warriors = [
    {
        name: 'Sword Guardian',
        art: `=================  THE ART OF WAR CLI  =================


__________________|_,,,.___
__________________))/__))_)
            ___    | \\ \\)
    ,  /|.'    '.|\\  .\\.-.
    \\\\_\\ \\______/ /_//\\.-'-.
     '.____\\/____.'  )__.'
      /__|  ><  |__\\  /   \\
     /___\\  --  /___\\/    |
    /____\\\\'--'//____\\  __|


=========================================================`
    },
    {
        name: 'Ancient Warrior',
        art: `                                   /\\
                                  //
               __*_              //
            /-(____)            //
           ////- -|\\           //
        ,___o%---,_           //
       /  \\\\   |||  ;        //
      /____\\....::./\\       //
     _/__/#\\_  _,_/--\\     //
    /___/#####\\/   ""-(\\ </
   _/__/ ###### ""^^(/ </
  __/ /  ,)))=:=(,   //.
  |,--\\  /Q...... \\. (/
  /      .Q....../..\\
        /.Q ..../...\\
       /......./.....\\
      /...../   \\.....\\
      /_.._./    \\..._\\
       (\` )       (\` )
       | /         \\ |
       '(           )'
      /+|           |+\\
      |,/           \\,/`
    },
    {
        name: 'Spear Master',
        art: `                    _
                    \\\`\\
                     \\ \\
                      \\ \\
                       \\ \\
                        \\.\\
                         \\.\\
                          \\.\\
                 _         \\.\\/)
            _ _-' ')__     (\\.\\/)
           /       /  \\.\` '-\\/)\\\\
           \\__ ,.-'(_  Y    (_\\.\\)
            / <     ,\\  \\    ,\\\\.\\\\
            \\_ \\ _. /y(_|    : |\\.\\|
             _\\_\\<o>\\   |    : | \\.\
            (   \` '-._>/ )     \\|  \\.\
            \\         \`:=.    (\\   \\.\
             \\_      (    \`--._)\`--'\\.\\=7
            _/|\\_    \\-._     \`-:_ /\`\`\`-3
           /  |  \`-   \\  t--._    Y    _3
        ,-'   |       /  |   /\`\`'-.\\--T x\\
      _/     _(    ,./  /   (          \\ x\\
         _.-/  \\  /    <     \\          \\ x\\
      <\`'  /   |\\/      \`-.   :          \\_x\\
       \\  /    |           \`. |
        \\_|    /             \`.
          |   /                \`.
        /  _/\\                /
      /  /  /                /
     /__/__/                /`
    }
];

// Get a random warrior art
export function getRandomWarrior() {
    return warriors[Math.floor(Math.random() * warriors.length)];
}

// Display a random warrior art with optional color
export async function displayRandomWarrior(color = crimson, duration = 1500) {
    const warrior = getRandomWarrior();
    clearScreen();
    console.log('\n\n');

    const lines = warrior.art.split('\n');
    for (const line of lines) {
        console.log(centerText(color(line)));
    }

    await sleep(duration);
}

// Display a specific warrior by index
export async function displayWarrior(index, color = crimson, duration = 1500) {
    if (index < 0 || index >= warriors.length) {
        throw new Error(`Invalid warrior index: ${index}`);
    }

    const warrior = warriors[index];
    clearScreen();
    console.log('\n\n');

    const lines = warrior.art.split('\n');
    for (const line of lines) {
        console.log(centerText(color(line)));
    }

    await sleep(duration);
}

// Display all warriors in sequence
export async function displayAllWarriors(color = crimson, duration = 1500) {
    for (const warrior of warriors) {
        clearScreen();
        console.log('\n\n');

        const lines = warrior.art.split('\n');
        for (const line of lines) {
            console.log(centerText(color(line)));
        }

        await sleep(duration);
    }
}
