
import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import useLocalStorage from './hooks/useLocalStorage';
import { AppView, Deck, Flashcard } from './types';
import DeckList from './components/DeckList';
import DeckView from './components/DeckView';
import ReviewMode from './components/ReviewMode';
import QuizMode from './components/QuizMode';
import SettingsModal from './components/SettingsModal';
import Button from './components/Button'; // Assuming Button is available for the settings icon

interface QuizSettings {
  quizTimeLimit: number;
}

const App: React.FC = () => {
  const [decks, setDecks] = useLocalStorage<Deck[]>('digital-flashcards-decks', []);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DeckList);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [quizSettings, setQuizSettings] = useLocalStorage<QuizSettings>('digital-flashcards-quiz-settings', { quizTimeLimit: 20 });
  const [showSettingsModal, setShowSettingsModal] = useState(false);


  const selectedDeck = selectedDeckId ? decks.find((deck) => deck.id === selectedDeckId) : null;

  // Deck Management
  const handleCreateDeck = useCallback(
    (name: string) => {
      const newDeck: Deck = {
        id: uuidv4(),
        name,
        cards: [],
      };
      setDecks((prevDecks) => [...prevDecks, newDeck]);
    },
    [setDecks]
  );

  const handleSelectDeck = useCallback((id: string) => {
    setSelectedDeckId(id);
    setCurrentView(AppView.DeckView);
  }, []);

  const handleDeleteDeck = useCallback(
    (id: string) => {
      setDecks((prevDecks) => prevDecks.filter((deck) => deck.id !== id));
      if (selectedDeckId === id) {
        setSelectedDeckId(null);
        setCurrentView(AppView.DeckList);
      }
    },
    [setDecks, selectedDeckId]
  );

  // Card Management
  const handleAddCard = useCallback(
    (deckId: string, front: string, back: string) => {
      const newCard: Flashcard = {
        id: uuidv4(),
        front,
        back,
      };
      setDecks((prevDecks) =>
        prevDecks.map((deck) =>
          deck.id === deckId ? { ...deck, cards: [...deck.cards, newCard] } : deck
        )
      );
    },
    [setDecks]
  );

  const handleEditCard = useCallback(
    (deckId: string, updatedCard: Flashcard) => {
      setDecks((prevDecks) =>
        prevDecks.map((deck) =>
          deck.id === deckId
            ? {
                ...deck,
                cards: deck.cards.map((card) => (card.id === updatedCard.id ? updatedCard : card)),
              }
            : deck
        )
      );
    },
    [setDecks]
  );

  const handleDeleteCard = useCallback(
    (deckId: string, cardId: string) => {
      setDecks((prevDecks) =>
        prevDecks.map((deck) =>
          deck.id === deckId ? { ...deck, cards: deck.cards.filter((card) => card.id !== cardId) } : deck
        )
      );
    },
    [setDecks]
  );

  // Review & Quiz Modes
  const handleStartMode = useCallback((deckId: string, mode: 'review' | 'quiz') => {
    setSelectedDeckId(deckId);
    if (mode === 'review') {
      setCurrentView(AppView.ReviewMode);
    } else if (mode === 'quiz') {
      setCurrentView(AppView.QuizMode);
    }
  }, []);

  const handleModeComplete = useCallback(() => {
    setCurrentView(AppView.DeckView); // After review or quiz, go back to deck view
  }, []);

  // Settings Management
  const handleOpenSettings = useCallback(() => {
    setShowSettingsModal(true);
  }, []);

  const handleSaveSettings = useCallback((newSettings: QuizSettings) => {
    setQuizSettings(newSettings);
    setShowSettingsModal(false);
  }, [setQuizSettings]);

  useEffect(() => {
    // If a deck was selected but then deleted, go back to list view
    if (selectedDeckId && !selectedDeck) {
      setSelectedDeckId(null);
      setCurrentView(AppView.DeckList);
    }
  }, [decks, selectedDeckId, selectedDeck]);


  return (
    <div className="relative flex flex-col items-center justify-center p-4 min-h-screen text-white w-full">
      <div className="absolute top-4 right-4 z-10">
        <Button onClick={handleOpenSettings} variant="secondary" size="sm" aria-label="Open settings">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.017-1.464-1.7-2.583-1.7s-2.203.683-2.583 1.7a1.25 1.25 0 00-1.58.544l-.845 1.564a1.25 1.25 0 00-.022 1.34L3.623 8.35a1.25 1.25 0 00.323 1.76l.732.55c.376.282.68.647.902 1.053a1.25 1.25 0 00-.28 1.337l-.95 1.76a1.25 1.25 0 00.544 1.58c1.017.38 1.7 1.464 1.7 2.583s-.683 2.203-1.7 2.583a1.25 1.25 0 00-.544 1.58l.95 1.76c.19.352.477.639.829.829a1.25 1.25 0 001.337-.28l.732-.55a1.25 1.25 0 001.76.323l1.564.845a1.25 1.25 0 001.34-.022l1.76-.95c.352-.19.639-.477.829-.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l-.55-.732c-.282-.376-.647-.68-1.053-.902a1.25 1.25 0 00-1.337.28l-1.76.95c-.352.19-.639.477-.829.829a1.25 1.25 0 00-.28-1.337l