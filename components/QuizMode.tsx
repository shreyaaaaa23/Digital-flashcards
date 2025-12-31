
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Button from './Button';
import { Deck, Flashcard } from '../types';

interface QuizModeProps {
  deck: Deck;
  onQuizComplete: () => void;
}

const TIME_PER_QUESTION_SECONDS = 20; // Default time per question

const QuizMode: React.FC<QuizModeProps> = ({ deck, onQuizComplete }) => {
  const [shuffledQuestions, setShuffledQuestions] = useState<Flashcard[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [correctAnswer, setCorrectAnswer] = useState<string>('');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION_SECONDS);

  const timerIntervalRef = useRef<number | null>(null);

  const totalQuestions = useMemo(() => shuffledQuestions.length, [shuffledQuestions.length]);

  // Helper to shuffle an array
  const shuffleArray = useCallback(<T extends unknown[]>(array: T): T => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }, []);

  // Generate quiz options for a given card
  const generateQuizOptions = useCallback((card: Flashcard, allCards: Flashcard[]): string[] => {
    const correct = card.back;
    const distractors: string[] = [];

    // Filter out the correct answer's text and the current card's ID
    const potentialDistractors = allCards
      .filter((c) => c.id !== card.id && c.back !== correct)
      .map((c) => c.back);

    // Get unique distractors from the potential list
    const uniqueDistractors = Array.from(new Set(potentialDistractors));

    // Randomly select up to 3 distractors
    shuffleArray(uniqueDistractors);
    for (let i = 0; i < Math.min(3, uniqueDistractors.length); i++) {
      distractors.push(uniqueDistractors[i]);
    }

    // Combine correct answer and selected distractors, then shuffle
    const allOptions = shuffleArray([correct, ...distractors]);

    return allOptions;
  }, [shuffleArray]);

  // Effect to initialize quiz or reset for a new deck
  useEffect(() => {
    if (deck.cards.length < 4) {
      setQuizFinished(true); // Deck is not suitable for quiz
      return;
    }

    const shuffled = shuffleArray([...deck.cards]);
    setShuffledQuestions(shuffled);
    setCurrentQuestionIndex(0);
    setScore(0);
    setQuizFinished(false);
    // All other states will be reset by the timer effect or next question logic
  }, [deck, shuffleArray]);

  // Effect for timer and question content setup
  useEffect(() => {
    // Clear any existing timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    // Reset state for the new question
    setTimeLeft(TIME_PER_QUESTION_SECONDS);
    setSelectedAnswer(null);
    setIsAnswered(false);

    if (!quizFinished && shuffledQuestions.length > 0) {
      const currentCard = shuffledQuestions[currentQuestionIndex];
      setCorrectAnswer(currentCard.back);
      setOptions(generateQuizOptions(currentCard, deck.cards));

      // Start new timer
      timerIntervalRef.current = window.setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
            handleTimeUp(); // Call when time is up
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    // Cleanup function when component unmounts or dependencies change
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [currentQuestionIndex, shuffledQuestions, quizFinished, deck.cards, generateQuizOptions]); // Dependencies for this effect

  const handleTimeUp = useCallback(() => {
    if (isAnswered) return; // Already answered
    setSelectedAnswer('Time out'); // Indicate timeout
    setIsAnswered(true);
    // Score is not incremented for a timeout
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, [isAnswered]);


  const handleAnswer = useCallback((answer: string) => {
    if (isAnswered) return; // Prevent re-answering
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current); // Stop timer immediately
      timerIntervalRef.current = null;
    }
    setSelectedAnswer(answer);
    setIsAnswered(true);

    if (answer === correctAnswer) {
      setScore((prev) => prev + 1);
    }
  }, [isAnswered, correctAnswer]);

  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  }, [currentQuestionIndex, totalQuestions]);

  if (deck.cards.length === 0 || deck.cards.length < 4) {
    return (
      <div className="text-white text-center p-8">
        <p className="text-lg mb-4">This deck needs at least 4 cards to start a quiz.</p>
        <Button onClick={onQuizComplete} variant="primary">
          Back to Deck
        </Button>
      </div>
    );
  }

  if (quizFinished) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-white">
        <h2 className="text-3xl font-bold mb-4 drop-shadow-lg">Quiz Complete!</h2>
        <p className="text-xl mb-2">You scored {score} out of {totalQuestions} correct.</p>
        <Button onClick={onQuizComplete} variant="primary" size="lg">
          Back to Deck
        </Button>
      </div>
    );
  }

  const currentQuestionCard = shuffledQuestions[currentQuestionIndex];
  if (!currentQuestionCard) {
    return <p className="text-white text-center p-8">Loading quiz...</p>;
  }

  const getOptionButtonClass = (option: string) => {
    if (!isAnswered) {
      return 'bg-indigo-700 hover:bg-indigo-800 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
    }
    if (option === correctAnswer) {
      return 'bg-green-600 text-white cursor-not-allowed'; // Correct answer
    }
    if (option === selectedAnswer) {
      return 'bg-red-600 text-white cursor-not-allowed'; // Incorrectly selected
    }
    return 'bg-gray-700 text-gray-300 cursor-not-allowed'; // Unselected incorrect
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full h-full text-white">
      <h2 className="text-3xl md:text-4xl font-extrabold mb-8 drop-shadow-lg text-white">
        Quiz: {deck.name}
      </h2>

      <div className="relative bg-white/10 backdrop-blur-sm p-6 rounded-xl shadow-lg w-full max-w-md min-h-[150px] flex items-center justify-center mb-4">
        <p className="text-2xl font-semibold text-white text-center break-words">
          {currentQuestionCard.front}
        </p>
        {!isAnswered && (
          <div className="absolute top-2 right-2 text-xl font-bold text-yellow-300 bg-gray-800 px-3 py-1 rounded-md">
            {timeLeft}s
          </div>
        )}
      </div>
      <div className="w-full max-w-md bg-gray-700 rounded-full h-2 mb-8">
        <div 
          className="bg-yellow-400 h-2 rounded-full transition-all duration-1000 ease-linear" 
          style={{ width: `${(timeLeft / TIME_PER_QUESTION_SECONDS) * 100}%` }}
          role="progressbar"
          aria-valuenow={timeLeft}
          aria-valuemin={0}
          aria-valuemax={TIME_PER_QUESTION_SECONDS}
          aria-label="Time remaining"
        ></div>
      </div>

      <div className="grid grid-cols-1 gap-4 w-full max-w-md mb-8">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(option)}
            disabled={isAnswered}
            className={`w-full py-3 px-4 rounded-lg text-lg text-left transition duration-200 ease-in-out
                        ${getOptionButtonClass(option)}`}
            aria-label={`Option ${index + 1}: ${option}`}
            aria-pressed={selectedAnswer === option}
          >
            {option}
          </button>
        ))}
      </div>

      {isAnswered && (
        <div className="flex flex-col items-center">
          <p className={`text-xl font-bold mb-4 ${selectedAnswer === correctAnswer ? 'text-green-300' : 'text-red-300'}`}>
            {selectedAnswer === 'Time out'
              ? 'Time out! The answer was:'
              : selectedAnswer === correctAnswer
                ? 'Correct!'
                : 'Incorrect. The answer was:'}
          </p>
          {selectedAnswer !== correctAnswer && (
            <p className="text-xl font-bold text-green-300 mb-4">{correctAnswer}</p>
          )}
          <Button onClick={handleNextQuestion} variant="primary" size="lg">
            {currentQuestionIndex < totalQuestions - 1 ? 'Next Question' : 'Finish Quiz'}
          </Button>
        </div>
      )}

      <p className="text-gray-300 text-lg mt-8">
        Question {currentQuestionIndex + 1} / {totalQuestions}
      </p>
      <p className="text-gray-300 text-md">Score: {score}</p>
    </div>
  );
};

export default QuizMode;
    