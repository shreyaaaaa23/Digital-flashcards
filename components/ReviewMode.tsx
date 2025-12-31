
import React, { useState, useEffect, useCallback } from 'react';
import Button from './Button';
import FlashcardDisplay from './FlashcardDisplay';
import { Deck, Flashcard } from '../types';

interface ReviewModeProps {
  deck: Deck;
  onReviewComplete: () => void;
}

const ReviewMode: React.FC<ReviewModeProps> = ({ deck, onReviewComplete }) => {
  const [shuffledCards, setShuffledCards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false); // Controls visibility of feedback buttons
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [cardsToRetry, setCardsToRetry] = useState<Flashcard[]>([]);
  const [isReviewFinished, setIsReviewFinished] = useState(false);

  useEffect(() => {
    if (deck.cards.length > 0) {
      // Shuffle cards for a new session
      const shuffled = [...deck.cards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setShowAnswer(false);
      setCorrectCount(0);
      setIncorrectCount(0);
      setCardsToRetry([]);
      setIsReviewFinished(false);
    }
  }, [deck]);

  const currentCard = shuffledCards[currentCardIndex];
  const totalCardsInInitialDeck = deck.cards.length; // Use initial deck size for progress

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
    setShowAnswer(true);
  }, []);

  const moveToNextCard = useCallback(() => {
    setIsFlipped(false);
    setShowAnswer(false);
    // If there are cards in the retry queue, prioritize them
    if (cardsToRetry.length > 0 && currentCardIndex === shuffledCards.length - 1) {
      setShuffledCards(cardsToRetry);
      setCurrentCardIndex(0);
      setCardsToRetry([]); // Clear retry queue once moved to main shuffledCards
    } else if (currentCardIndex < shuffledCards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      // End of review session (initial cards + retries processed)
      setIsReviewFinished(true);
    }
  }, [currentCardIndex, shuffledCards.length, cardsToRetry]);

  const handleGotIt = useCallback(() => {
    setCorrectCount((prev) => prev + 1);
    moveToNextCard();
  }, [moveToNextCard]);

  const handleTryAgain = useCallback(() => {
    setIncorrectCount((prev) => prev + 1);
    // Add current card back to a retry list
    if (currentCard) {
      setCardsToRetry((prev) => [...prev, currentCard]);
    }
    moveToNextCard();
  }, [moveToNextCard, currentCard]);

  if (deck.cards.length === 0) {
    return (
      <div className="text-white text-center p-8">
        <p className="text-lg mb-4">This deck has no cards to review.</p>
        <Button onClick={onReviewComplete} variant="primary">
          Back to Deck
        </Button>
      </div>
    );
  }

  if (isReviewFinished) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-white">
        <h2 className="text-3xl font-bold mb-4 drop-shadow-lg">Review Complete!</h2>
        <p className="text-xl mb-2">You reviewed {totalCardsInInitialDeck} cards.</p>
        <p className="text-green-300 text-lg">Correct: {correctCount}</p>
        <p className="text-red-300 text-lg mb-6">Needs Practice: {incorrectCount}</p>
        <Button onClick={onReviewComplete} variant="primary" size="lg">
          Back to Deck
        </Button>
      </div>
    );
  }

  if (!currentCard) {
    return <p className="text-white text-center p-8">Loading cards...</p>;
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full h-full text-white">
      <h2 className="text-3xl md:text-4xl font-extrabold mb-8 drop-shadow-lg text-white">
        Reviewing: {deck.name}
      </h2>

      <div className="w-full max-w-md h-64 md:h-80 mb-8">
        <FlashcardDisplay card={currentCard} isFlipped={isFlipped} onFlip={handleFlip} />
      </div>

      {!showAnswer && (
        <Button onClick={handleFlip} variant="primary" size="lg" className="mb-4">
          Show Answer
        </Button>
      )}

      {showAnswer && (
        <div className="flex space-x-4 mb-4">
          <Button onClick={handleGotIt} variant="primary" size="lg">
            Got It!
          </Button>
          <Button onClick={handleTryAgain} variant="secondary" size="lg">
            Try Again
          </Button>
        </div>
      )}

      <p className="text-gray-300 text-lg mt-4">
        Card {currentCardIndex + 1} / {shuffledCards.length}
      </p>
      {cardsToRetry.length > 0 && (
        <p className="text-yellow-300 text-sm mt-1">
          {cardsToRetry.length} cards in retry queue
        </p>
      )}
      <Button onClick={onReviewComplete} variant="secondary" size="sm" className="mt-8">
          End Review
      </Button>
    </div>
  );
};

export default ReviewMode;
    