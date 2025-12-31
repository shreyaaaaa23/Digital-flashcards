
export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  name: string;
  cards: Flashcard[];
}

export enum AppView {
  DeckList = 'deckList',
  DeckView = 'deckView',
  ReviewMode = 'reviewMode',
  QuizMode = 'quizMode',
}
    