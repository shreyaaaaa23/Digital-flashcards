
import React from 'react';
import { Flashcard } from '../types';

interface FlashcardDisplayProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip?: () => void; // Optional if parent controls flip
  className?: string;
  showControls?: boolean; // To show edit/delete icons in DeckView
  onEdit?: () => void;
  onDelete?: () => void;
}

const FlashcardDisplay: React.FC<FlashcardDisplayProps> = ({
  card,
  isFlipped,
  onFlip,
  className = '',
  showControls = false,
  onEdit,
  onDelete,
}) => {
  return (
    <div
      className={`relative w-full h-full max-h-[400px] bg-white/10 rounded-xl shadow-lg cursor-pointer transform-gpu perspective-1000 ${className}`}
      onClick={onFlip}
      role="button"
      tabIndex={0}
      aria-label={isFlipped ? "Flashcard back, click to flip to front" : "Flashcard front, click to flip to back"}
      onKeyPress={(e) => { if (e.key === 'Enter' && onFlip) onFlip(); }}
    >
      <div
        className={`relative w-full h-full text-white text-center flex items-center justify-center 
                    backface-hidden transition-transform duration-500 ease-in-out rounded-xl
                    ${isFlipped ? 'rotate-y-180 absolute inset-0' : 'rotate-y-0'}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front of the card */}
        <div
          className={`absolute inset-0 p-6 flex flex-col items-center justify-center text-xl md:text-2xl font-bold rounded-xl
                      bg-gradient-to-br from-purple-700 to-indigo-700
                      ${isFlipped ? 'opacity-0' : 'opacity-100'}`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="max-h-full overflow-y-auto break-words">{card.front}</span>
          {showControls && (
            <div className="absolute top-2 right-2 flex space-x-2 text-gray-200">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit?.(); }}
                className="hover:text-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 rounded"
                aria-label="Edit card"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.38-2.827-2.828z" />
                </svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
                className="hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-400 rounded"
                aria-label="Delete card"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm6 0a1 1 0 11-2 0v6a1 1 0 112 0V8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Back of the card */}
        <div
          className={`absolute inset-0 p-6 flex items-center justify-center text-lg md:text-xl rounded-xl
                      bg-gradient-to-br from-indigo-600 to-purple-600
                      ${isFlipped ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
        >
          <span className="max-h-full overflow-y-auto break-words">{card.back}</span>
        </div>
      </div>
    </div>
  );
};

export default FlashcardDisplay;
    