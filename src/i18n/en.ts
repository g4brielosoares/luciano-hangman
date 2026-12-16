import { plural } from './format';
import type { Messages } from './pt-BR';

export const en = {
  meta: {
    title: 'HANGMAN: the word-guessing game',
    description: 'An arcade-style hangman game. Guess the word before the figure is complete.',
  },
  common: {
    close: 'Close',
    back: 'Back',
    cancel: 'Cancel',
  },
  home: {
    tagline: 'The word-guessing game',
    pressStart: { before: 'Press', after: 'to play' },
    play: 'Play',
    resume: 'Resume game',
    howToPlay: 'How to play',
    options: 'Options',
    bestStreak: 'Best streak',
    lucianoOn: 'Luciano Hang mode on!',
    lucianoOff: 'Luciano Hang mode off.',
  },
  setup: {
    title: 'New game',
    difficulty: 'Difficulty',
    difficulties: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    attempts: (n: number) => `${n} attempts`,
    hints: (n: number) => (n === 0 ? 'no hints' : plural(n, '1 hint', `${n} hints`)),
    record: (n: number) => `Record ${n}`,
    start: 'Start',
  },
  game: {
    streak: 'Streak',
    best: 'Record',
    hints: 'Hints',
    lives: (left: number, total: number) => `Lives: ${left} of ${total}`,
    wrongLetters: 'Misses',
    noWrongLetters: 'No wrong letters yet',
    useHint: 'Use hint',
    pause: 'Pause',
    keyboard: 'Keyboard',
    word: 'Word',
    hiddenLetter: 'hidden letter',
    repeated: (letter: string) => `You already tried ${letter}`,
    noHints: 'No hints left. Win words to earn more.',
    keyState: {
      correct: (letter: string) => `${letter}, correct`,
      wrong: (letter: string) => `${letter}, wrong`,
    },
    announce: {
      revealed: (letter: string, count: number) =>
        plural(count, `${letter} appears once`, `${letter} appears ${count} times`),
      missed: (letter: string, left: number) =>
        `${letter} is not in the word. ${plural(left, '1 attempt left', `${left} attempts left`)}.`,
      hint: (letter: string) => `Hint: ${letter}`,
    },
  },
  result: {
    won: 'You won!',
    lost: 'You lost!',
    wordWas: 'The word was',
    newRecord: 'New record!',
    streak: (n: number) => `Streak: ${n}`,
    hintsEarned: (n: number) => plural(n, '+1 hint', `+${n} hints`),
    next: 'Next word',
    menu: 'Menu',
  },
  pause: {
    title: 'Paused',
    resume: 'Resume',
    options: 'Options',
    quit: 'Give up',
  },
  quit: {
    title: 'Give up this word?',
    body: 'It counts as a loss and your streak goes back to zero.',
    confirm: 'Give up',
    cancel: 'Keep playing',
  },
  options: {
    title: 'Options',
    language: 'Language',
    languageNote:
      'Applies to the interface and the words. The word in play stays the same; the next one comes in the new language.',
    sound: 'Sound',
    volume: 'Volume',
    mute: 'Turn sound off',
    unmute: 'Turn sound on',
  },
  help: {
    title: 'How to play',
    goal: 'Find the secret word letter by letter before the figure is hanged.',
    rules: [
      'Each wrong letter costs a heart and adds a piece to the gallows drawing. Out of hearts, the word is lost.',
      'Repeating a letter costs nothing, and accents do not matter.',
      'A hint reveals every position of a letter that is still hidden.',
      'At the end of each word you earn part of a hint (more for a win), up to 5.',
      'Winning words in a row builds your streak; losing or giving up resets it. Each difficulty keeps its own record.',
    ],
    keysTitle: 'Keys',
    keys: {
      letters: 'Guess a letter',
      hint: 'Use a hint',
      enter: 'Confirm or go to the next word',
      esc: 'Go back or pause',
      arrows: 'Move between options',
    },
  },
} satisfies Messages;
