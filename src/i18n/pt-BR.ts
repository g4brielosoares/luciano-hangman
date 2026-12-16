import { plural } from './format';

/** Idioma de referência: o formato deste objeto define o tipo Messages. */
export const ptBR = {
  meta: {
    title: 'HANGMAN: jogo da forca',
    description:
      'Jogo da forca em estilo fliperama. Adivinhe a palavra antes que o boneco se complete.',
  },
  common: {
    close: 'Fechar',
    back: 'Voltar',
    cancel: 'Cancelar',
  },
  home: {
    tagline: 'O jogo da forca',
    /** A tecla Enter aparece desenhada entre as duas partes. */
    pressStart: { before: 'Aperte', after: 'para jogar' },
    play: 'Jogar',
    resume: 'Continuar partida',
    howToPlay: 'Como jogar',
    options: 'Opções',
    bestStreak: 'Melhor sequência',
    lucianoOn: 'Modo Luciano Hang ativado!',
    lucianoOff: 'Modo Luciano Hang desativado.',
  },
  setup: {
    title: 'Novo jogo',
    difficulty: 'Dificuldade',
    difficulties: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' },
    attempts: (n: number) => `${n} tentativas`,
    hints: (n: number) => (n === 0 ? 'sem dicas' : plural(n, '1 dica', `${n} dicas`)),
    record: (n: number) => `Recorde ${n}`,
    start: 'Começar',
  },
  game: {
    streak: 'Sequência',
    best: 'Recorde',
    hints: 'Dicas',
    lives: (left: number, total: number) => `Vidas: ${left} de ${total}`,
    wrongLetters: 'Erradas',
    noWrongLetters: 'Nenhuma letra errada ainda',
    useHint: 'Usar dica',
    pause: 'Pausar',
    keyboard: 'Teclado',
    word: 'Palavra',
    hiddenLetter: 'letra oculta',
    repeated: (letter: string) => `Você já tentou ${letter}`,
    noHints: 'Sem dicas por enquanto. Ganhe mais vencendo palavras.',
    keyState: {
      correct: (letter: string) => `${letter}, certa`,
      wrong: (letter: string) => `${letter}, errada`,
    },
    announce: {
      revealed: (letter: string, count: number) =>
        plural(count, `${letter} aparece 1 vez`, `${letter} aparece ${count} vezes`),
      missed: (letter: string, left: number) =>
        `${letter} não está na palavra. ${plural(left, 'Resta 1 tentativa', `Restam ${left} tentativas`)}.`,
      hint: (letter: string) => `Dica: ${letter}`,
    },
  },
  result: {
    won: 'Você ganhou!',
    lost: 'Você perdeu!',
    wordWas: 'A palavra era',
    newRecord: 'Novo recorde!',
    streak: (n: number) => `Sequência: ${n}`,
    hintsEarned: (n: number) => plural(n, '+1 dica', `+${n} dicas`),
    next: 'Próxima palavra',
    menu: 'Menu',
  },
  pause: {
    title: 'Pausa',
    resume: 'Continuar',
    options: 'Opções',
    quit: 'Desistir',
  },
  quit: {
    title: 'Desistir desta palavra?',
    body: 'Conta como derrota e sua sequência volta a zero.',
    confirm: 'Desistir',
    cancel: 'Continuar jogando',
  },
  options: {
    title: 'Opções',
    language: 'Idioma',
    languageNote:
      'Vale para a interface e para as palavras. A palavra em jogo não muda; a próxima já vem no idioma escolhido.',
    sound: 'Som',
    volume: 'Volume',
    mute: 'Desligar som',
    unmute: 'Ligar som',
  },
  help: {
    title: 'Como jogar',
    goal: 'Descubra a palavra secreta letra por letra antes que o boneco seja enforcado.',
    rules: [
      'Cada letra errada custa um coração e acrescenta uma parte ao desenho da forca. Sem corações, a palavra está perdida.',
      'Letra repetida não custa nada, e acentos não importam: C revela Ç, A revela Á e Ã.',
      'A dica revela todas as posições de uma letra ainda oculta.',
      'Ao fim de cada palavra você ganha um pedaço de dica (maior na vitória), até juntar 5.',
      'Acertar palavras seguidas aumenta sua sequência; perder ou desistir zera. Cada dificuldade tem seu recorde.',
    ],
    keysTitle: 'Teclas',
    keys: {
      letters: 'Chutar uma letra',
      hint: 'Usar dica',
      enter: 'Confirmar ou ir para a próxima palavra',
      esc: 'Voltar ou pausar',
      arrows: 'Mover entre opções',
    },
  },
};

export type Messages = typeof ptBR;
