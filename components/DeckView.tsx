
import React, { useState } from 'react';
import Button from './Button';
import Modal from './Modal';
import CardForm from './CardForm';
import FlashcardDisplay from './FlashcardDisplay';
import { Deck, Flashcard } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface DeckViewProps {
  deck: Deck;
  onBackToDeckList: () => void;
  onAddCard: (deckId: string, front: string, back: string) => void;
  onEditCard: (deckId: string, card: Flashcard) => void;
  onDeleteCard: (deckId: string, cardId: string) => void;
  onStartMode: (deckId: string, mode: 'review' | 'quiz') => void;
}

const DeckView: React.FC<DeckViewProps> = ({
  deck,
  onBackToDeckList,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onStartMode,
}) => {
  const [showCardFormModal, setShowCardFormModal] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<Flashcard | null>(null);

  const handleOpenAddCard = () => {
    setEditingCard(null); // Ensure we're adding a new card
    setShowCardFormModal(true);
  };

  const handleOpenEditCard = (card: Flashcard) => {
    setEditingCard(card);
    setShowCardFormModal(true);
  };

  const handleSaveCard = (front: string, back: string) => {
    if (editingCard) {
      onEditCard(deck.id, { ...editingCard, front, back });
    } else {
      onAddCard(deck.id, front, back);
    }
    setShowCardFormModal(false);
  };

  const confirmDeleteCard = (card: Flashcard) => {
    setCardToDelete(card);
    setShowConfirmDeleteModal(true);
  };

  const handleDeleteCard = () => {
    if (cardToDelete) {
      onDeleteCard(deck.id, cardToDelete.id);
      setShowConfirmDeleteModal(false);
      setCardToDelete(null);
    }
  };

  // Disable quiz if fewer than 4 cards for meaningful multiple-choice options
  const isQuizDisabled = deck.cards.length < 4;

  return (
    <div className="flex flex-col items-center p-4 w-full">
      <div className="relative w-full max-w-4xl flex items-center justify-between mb-8">
        <Button variant="secondary" onClick={onBackToDeckList} size="sm">
          Back to Decks
        </Button>
        <h1 className="text-4xl md:text-5xl font-extrabold drop-shadow-lg text-white text-center flex-grow">
          {deck.name}
        </h1>
        <div className="w-[80px]"> {/* Placeholder to keep title centered */}</div>
      </div>

      <div className="flex justify-center space-x-4 mb-8 w-full max-w-lg">
        <Button onClick={handleOpenAddCard} variant="primary" size="md" className="flex-1">
          Add New Card
        </Button>
        <Button
          onClick={() => onStartMode(deck.id, 'review')}
          variant="primary"
          size="md"
          className="flex-1"
          disabled={deck.cards.length === 0}
        >
          {deck.cards.length === 0 ? 'No Cards to Review' : 'Start Review'}
        </Button>
        <Button
          onClick={() => onStartMode(deck.id, 'quiz')}
          variant="primary"
          size="md"
          className="flex-1"
          disabled={isQuizDisabled}
          title={isQuizDisabled ? "Add at least 4 cards to enable Quiz Mode" : undefined}
        >
          {isQuizDisabled ? 'Quiz (Min 4 Cards)' : 'Start Quiz'}
        </Button>
      </div>

      {deck.cards.length === 0 ? (
        <p className="text-gray-300 text-lg">This deck is empty. Add some cards!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
          {deck.cards.map((card) => (
            <FlashcardDisplay
              key={card.id}
              card={card}
              isFlipped={false} // Always show front in this view
              className="h-48 cursor-default"
              showControls={true}
              onEdit={() => handleOpenEditCard(card)}
              onDelete={() => confirmDeleteCard(card)}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showCardFormModal} onClose={() => setShowCardFormModal(false)} title={editingCard ? "Edit Flashcard" : "Add New Flashcard"}>
        <CardForm
          initialCard={editingCard || undefined}
          onSave={handleSaveCard}
          onCancel={() => setShowCardFormModal(false)}
        />
      </Modal>

      <Modal isOpen={showConfirmDeleteModal} onClose={() => setShowConfirmDeleteModal(false)} title="Confirm Delete Card">
        <p className="text-gray-800 mb-6">Are you sure you want to delete this card?</p>
        <p className="text-gray-600 text-sm mb-6 italic">Front: "{cardToDelete?.front.substring(0, 50)}..."</p>
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={() => setShowConfirmDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteCard}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default DeckView;
    