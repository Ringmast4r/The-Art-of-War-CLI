import { createGameTUI } from './game-tui.js';
import { displayWarrior } from '../ascii-art/warriors.js';
import { clearScreen, sleep } from '../splash-screens/utils.js';

// Game state
let reputation = 50; // 0-100 scale
let wisdomScore = 0;
let decisionsCount = 0;
let hasTrainedConcubines = false;
let hasWonBattle = false;
let endingPath = 'neutral';

export async function startGameTUI() {
    // Show intro screen
    const introResult = await createGameTUI({
        title: 'INTRODUCTION',
        content: `In this story, YOU are Sun Tzu, the legendary strategist.

Your decisions will shape history and determine your legacy.

Remember: "The supreme art of war is to subdue the enemy without fighting."`,
        choices: [
            { text: 'Begin Your Journey', value: 'start' },
            { text: 'Exit to Main Menu', value: 'exit' }
        ],
        onChoice: null,
        onExit: () => {}
    });

    if (introResult.exit || introResult.choice === 'exit') {
        return;
    }

    // Reset game state
    reputation = 50;
    wisdomScore = 0;
    decisionsCount = 0;
    hasTrainedConcubines = false;
    hasWonBattle = false;
    endingPath = 'neutral';

    // Start the story
    await chapter1_TheCall();
}

// CHAPTER 1: The Call to Service
async function chapter1_TheCall() {
    const content = `You are Sun Wu, a military theorist from the State of Qi, living in self-imposed exile. For years, you have studied warfare, observing how kingdoms rise and fall through strategy—or the lack of it.

One day, a messenger arrives from King Helü of Wu, bearing an invitation. The King has heard of your writings on military strategy and wishes to meet you. The Kingdom of Wu faces threats from the powerful State of Chu, and the King seeks a military advisor who thinks differently.

However, accepting this call means leaving your peaceful life of study and entering the dangerous world of court politics and warfare.`;

    const result = await createGameTUI({
        title: 'CHAPTER 1: THE CALL TO SERVICE',
        content: content,
        choices: [
            { text: 'Accept the invitation - Your knowledge should serve the people', value: 'accept' },
            { text: 'Decline politely - Continue your studies in peace', value: 'decline' },
            { text: 'Negotiate terms - Only serve if given full military authority', value: 'negotiate' }
        ],
        stats: { reputation, wisdom: wisdomScore, decisions: decisionsCount },
        onExit: () => {}
    });

    if (result.exit) return;

    decisionsCount++;

    if (result.choice === 'accept') {
        reputation += 10;
        wisdomScore += 5;
        await showMessage(
            'DECISION MADE',
            'You accept the call to serve.\n\n"A leader without wisdom cannot command respect, but wisdom unused serves no one."'
        );
        await chapter2_TheConcubineTest();
    } else if (result.choice === 'decline') {
        reputation -= 5;
        await showMessage(
            'DECISION MADE',
            'You decline the invitation and return to your studies.\n\nSometimes the wisest battle is the one not fought...\n\nBut history is made by those who act.'
        );
        await gameOver('hermit');
    } else {
        reputation += 15;
        wisdomScore += 10;
        await showMessage(
            'DECISION MADE',
            'You negotiate terms with the messenger.\n\n"To know when you can fight and when you cannot is victory." - Sun Tzu\n\nThe King agrees to your terms. You will have full authority.'
        );
        await chapter2_TheConcubineTest();
    }
}

// CHAPTER 2: The Concubine Test
async function chapter2_TheConcubineTest() {
    const content = `You arrive at the palace of Wu. King Helü greets you warmly but with skepticism in his eyes. He has read your writings but questions whether your theories work in practice.

"Sun Wu," the King says, "your treatise speaks of discipline and command. But can you truly turn anyone into a soldier? Even my palace women?"

It's a test—and a trap. The King wants to see if you will back down from an impossible challenge, or if you truly believe in your principles.

The court laughs. Training the King's 180 concubines in military drill? It seems absurd. Yet you know that discipline and leadership apply to anyone, anywhere.`;

    const result = await createGameTUI({
        title: 'CHAPTER 2: THE CONCUBINE TEST',
        content: content,
        choices: [
            { text: 'Accept the challenge - Prove your principles are universal', value: 'accept' },
            { text: 'Refuse diplomatically - Suggest training actual soldiers instead', value: 'refuse' },
            { text: 'Accept but request serious commitment from all parties', value: 'conditional' }
        ],
        stats: { reputation, wisdom: wisdomScore, decisions: decisionsCount },
        onExit: () => {}
    });

    if (result.exit) return;

    decisionsCount++;

    if (result.choice === 'accept') {
        reputation += 20;
        wisdomScore += 15;
        hasTrainedConcubines = true;
        await showMessage(
            'DECISION MADE',
            '"If your commands are clear and understood, then failure lies with the soldiers."\n\nYou accept the challenge and begin the training...'
        );
        await concubineTrainingSequence();
    } else if (result.choice === 'refuse') {
        reputation -= 20;
        await showMessage(
            'DECISION MADE',
            'You refuse the challenge, suggesting it is beneath both you and them.\n\nThe King dismisses you. "Theory without practice is worthless," he says.'
        );
        await gameOver('dismissed');
    } else {
        reputation += 15;
        wisdomScore += 20;
        hasTrainedConcubines = true;
        await showMessage(
            'DECISION MADE',
            '"I will train them, but they must follow orders as soldiers would."\n\nThe King agrees to your conditions...'
        );
        await concubineTrainingSequence();
    }
}

// Training sequence sub-scene
async function concubineTrainingSequence() {
    const content1 = `You divide the 180 women into two companies, appointing the King's two favorite concubines as company commanders. You explain the commands: left, right, forward, backward.

"Do you understand?" you ask.

"Yes!" they reply in unison.

"When I say 'right,' you turn right. Do you understand?"

"Yes!"

But when you give the command "Right!" the women giggle and talk amongst themselves. They do not turn. The King watches from his pavilion, amused.`;

    await showMessage('THE TRAINING BEGINS', content1);

    const content2 = `"When commands are clear but not followed, it is the fault of the officers."

You announce that the two company commanders—the King's favorites—must be executed for failing to maintain discipline.

The King sends a messenger: "I know you are capable. But I cannot bear to lose these two women. Please spare them."

This is the defining moment.`;

    const result = await createGameTUI({
        title: 'THE DEFINING MOMENT',
        content: content2,
        choices: [
            { text: 'Execute the commanders - Discipline must be absolute', value: 'execute' },
            { text: 'Spare them and find another way - Mercy has its place', value: 'spare' },
            { text: 'Compromise - Demote them but give second chance', value: 'compromise' }
        ],
        stats: { reputation, wisdom: wisdomScore, decisions: decisionsCount },
        onExit: () => {}
    });

    if (result.exit) return;

    decisionsCount++;

    if (result.choice === 'execute') {
        reputation += 25;
        wisdomScore += 25;
        endingPath = 'legendary';
        await showMessage(
            'DECISION MADE',
            'You execute the two company commanders.\n\n"Once a general receives his commands from the sovereign, he must carry them out, even if it means disregarding further orders from the sovereign."\n\nThe remaining women are shocked into absolute discipline. They perform every drill perfectly. The King realizes you are serious.'
        );
        await chapter3_TheFirstBattle();
    } else if (result.choice === 'spare') {
        reputation -= 10;
        wisdomScore -= 5;
        await showMessage(
            'DECISION MADE',
            'You spare the commanders at the King\'s request.\n\nThe women continue to giggle. The training fails. The King thanks you for your mercy but does not take you seriously.'
        );
        await gameOver('failed_test');
    } else {
        reputation += 10;
        wisdomScore += 15;
        await showMessage(
            'DECISION MADE',
            'You demote the commanders and appoint new ones.\n\nThe women see that you are serious but not cruel. Discipline improves significantly, and the training succeeds.'
        );
        await chapter3_TheFirstBattle();
    }
}

// CHAPTER 3: The First Battle
async function chapter3_TheFirstBattle() {
    const content = `Impressed by your demonstration, King Helü appoints you General of the armies of Wu. Your first campaign is against the State of Chu, which has five times your forces.

Your scouts report that the Chu army is camped near a river, confident in their superior numbers. They have made camp in a location with the river at their back—a tactically poor position, but they don't expect an attack.

Your officers are nervous. "We are outnumbered five to one," they say. "Should we request reinforcements? Should we wait?"

"All warfare is based on deception."

You remember your own teachings.`;

    const result = await createGameTUI({
        title: 'CHAPTER 3: THE FIRST CAMPAIGN',
        content: content,
        choices: [
            { text: 'Attack swiftly before they realize we\'re here - Speed over strength', value: 'swift' },
            { text: 'Divide forces to appear larger - Create illusion of greater numbers', value: 'deceive' },
            { text: 'Wait and gather intelligence - Know your enemy first', value: 'wait' },
            { text: 'Attack their supply lines - Win without fighting', value: 'supply' }
        ],
        stats: { reputation, wisdom: wisdomScore, decisions: decisionsCount },
        onExit: () => {}
    });

    if (result.exit) return;

    decisionsCount++;

    if (result.choice === 'swift') {
        reputation += 20;
        wisdomScore += 20;
        hasWonBattle = true;
        await showMessage(
            'VICTORY!',
            'You order a swift attack at dawn.\n\n"Rapidity is the essence of war. Take advantage of the enemy\'s unpreparedness."\n\nYour forces strike before sunrise. The Chu army, trapped against the river, cannot maneuver. They panic and flee. Victory is yours.'
        );
        await chapter4_TheChoice();
    } else if (result.choice === 'deceive') {
        reputation += 25;
        wisdomScore += 30;
        hasWonBattle = true;
        endingPath = 'master';
        await showMessage(
            'FLAWLESS VICTORY!',
            'You divide your forces into multiple camps with many fires.\n\n"All warfare is based on deception. When capable, feign incapacity."\n\nThe enemy believes they face a much larger army. They retreat without fighting.\n\nYou have won without losing a single soldier.'
        );
        await chapter4_TheChoice();
    } else if (result.choice === 'wait') {
        reputation -= 5;
        await showMessage(
            'DEFEAT',
            'You wait to gather more intelligence.\n\nBut the enemy receives reinforcements. They now outnumber you eight to one. You are forced to retreat. The campaign is lost.'
        );
        await gameOver('hesitation');
    } else {
        reputation += 30;
        wisdomScore += 35;
        hasWonBattle = true;
        endingPath = 'sage';
        await showMessage(
            'SUPREME VICTORY!',
            'You send small groups to raid supply caravans.\n\n"The supreme art of war is to subdue the enemy without fighting."\n\nWithout supplies, the Chu army cannot sustain itself. They withdraw.\n\nYou have conquered through wisdom, not bloodshed.'
        );
        await chapter4_TheChoice();
    }
}

// CHAPTER 4: The Final Choice
async function chapter4_TheChoice() {
    const content = `Years pass. Under your command, the armies of Wu have achieved many victories. King Helü respects you deeply, and your reputation spreads throughout the kingdoms.

One evening, the King asks you to remain as his permanent military advisor, offering you great wealth, a palace, and a high position in court.

But you also receive a letter from your homeland. Scholars wish to study your military writings. They ask you to return and teach the next generation.

You are at a crossroads. Continue as a general, or return to being a teacher?`;

    const result = await createGameTUI({
        title: 'CHAPTER 4: THE LEGACY',
        content: content,
        choices: [
            { text: 'Remain as general - Continue serving Wu', value: 'general' },
            { text: 'Return to teaching - Pass on your wisdom', value: 'teacher' },
            { text: 'Write your treatise - Document everything for posterity', value: 'write' }
        ],
        stats: { reputation, wisdom: wisdomScore, decisions: decisionsCount },
        onExit: () => {}
    });

    if (result.exit) return;

    decisionsCount++;

    if (result.choice === 'general') {
        await ending_General();
    } else if (result.choice === 'teacher') {
        await ending_Teacher();
    } else {
        await ending_Author();
    }
}

// ENDINGS
async function ending_General() {
    clearScreen();
    await displayWarrior(0, () => '\x1b[38;5;220m', 2000); // Gold color function

    const content = `You remain in service to the Kingdom of Wu, leading its armies to glory for many more years. Your strategies become legendary, and Wu becomes the most powerful state in the region.

However, your teachings remain mostly within the military. Only soldiers know your name, and when you die, your wisdom dies with those who served under you.

History remembers you as a brilliant general, but your philosophy does not spread beyond the battlefield.

Your legacy: A LEGENDARY WARRIOR

Sometimes, greatness is measured in victories won.`;

    await showFinalStats(content);
}

async function ending_Teacher() {
    clearScreen();
    await displayWarrior(1, () => '\x1b[38;5;220m', 2000); // Gold color function

    const content = `You return home and establish a school of military strategy. Students come from all kingdoms to learn from you. You teach not just tactics, but philosophy—how to win without fighting, how to lead with wisdom.

Your students become generals, advisors, and leaders throughout China. Your ideas spread far beyond any battlefield victory could achieve.

Though you never write a formal treatise, your oral teachings are passed down for generations.

Your legacy: THE ENLIGHTENED SAGE

The greatest victory is changing minds, not conquering lands.`;

    await showFinalStats(content);
}

async function ending_Author() {
    clearScreen();
    await displayWarrior(2, () => '\x1b[38;5;196m', 2000); // Crimson color function

    const content = `You spend your final years writing "The Art of War"—a treatise of 13 chapters distilling everything you have learned about strategy, leadership, and warfare.

The work is so profound that it transcends military application. Business leaders, politicians, athletes, and philosophers study it for millennia.

2,500 years later, people around the world still read your words and apply your wisdom to their lives. You have achieved true immortality.

Your legacy: IMMORTAL WISDOM

The pen is mightier than the sword, and words can conquer eternity.`;

    await showFinalStats(content);
}

// GAME OVER SCENARIOS
async function gameOver(reason) {
    let content = '';

    if (reason === 'hermit') {
        content = 'You live a peaceful life of study but never test your theories.\n\nYour writings gather dust. History forgets your name.';
    } else if (reason === 'dismissed') {
        content = 'The King dismisses you as all talk, no action.\n\nYou return home. Your theories remain unproven.';
    } else if (reason === 'failed_test') {
        content = 'The concubine test fails. The King loses faith in you.\n\nWithout discipline, there can be no victory.';
    } else if (reason === 'hesitation') {
        content = 'Your hesitation costs Wu the campaign.\n\n"He who is prudent and waits for opportunity will defeat the enemy."\n\nBut he who waits too long will find opportunity has passed.';
    }

    const result = await createGameTUI({
        title: 'GAME OVER',
        content: content,
        choices: [
            { text: 'Try Again - Walk a different path', value: 'retry' },
            { text: 'Return to Main Menu', value: 'exit' }
        ],
        onExit: () => {}
    });

    if (result.choice === 'retry') {
        await startGameTUI();
    }
}

// Helper to show a simple message
async function showMessage(title, content) {
    await createGameTUI({
        title: title,
        content: content,
        choices: [
            { text: 'Continue', value: 'continue' }
        ],
        onExit: () => {}
    });
}

// Show final stats
async function showFinalStats(content) {
    const statsText = `\n\nReputation: ${reputation}/100
Wisdom Score: ${wisdomScore}
Major Decisions: ${decisionsCount}
Trained the Concubines: ${hasTrainedConcubines ? 'Yes' : 'No'}
Won First Campaign: ${hasWonBattle ? 'Yes' : 'No'}`;

    await createGameTUI({
        title: 'YOUR JOURNEY COMPLETE',
        content: content + statsText,
        choices: [
            { text: 'Return to Main Menu', value: 'exit' }
        ],
        onExit: () => {}
    });
}
