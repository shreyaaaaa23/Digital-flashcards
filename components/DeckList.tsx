
import React, { useState } from 'react';
import Button from './Button';
import Modal from './Modal';
import DeckForm from './DeckForm';
import { Deck } from '../types';

interface DeckListProps {
  decks: Deck[];
  onCreateDeck: (name: string) => void;
  onSelectDeck: (id: string) => void;
  onDeleteDeck: (id: string) => void;
}

const DeckList: React.FC<DeckListProps> = ({ decks, onCreateDeck, onSelectDeck, onDeleteDeck }) => {
  const [showCreateDeckModal, setShowCreateDeckModal] = useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);

  const handleCreateDeck = (name: string) => {
    onCreateDeck(name);
    setShowCreateDeckModal(false);
  };

  const confirmDelete = (deck: Deck) => {
    setDeckToDelete(deck);
    setShowConfirmDeleteModal(true);
  };

  const handleDelete = () => {
    if (deckToDelete) {
      onDeleteDeck(deckToDelete.id);
      setShowConfirmDeleteModal(false);
      setDeckToDelete(null);
    }
  };

  return (
    <div className="flex flex-col items-center p-4">
      <h1 className="text-4xl md:text-5xl font-extrabold mb-8 drop-shadow-lg text-white">Your Flashcard Decks</h1>

      <Button onClick={() => setShowCreateDeckModal(true)} variant="primary" size="lg" className="mb-8 w-full max-w-sm">
        Add New Deck
      </Button>

      {decks.length === 0 ? (
        <p className="text-gray-300 text-lg">No decks yet. Click "Add New Deck" to get started!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="relative bg-white/10 backdrop-blur-sm p-6 rounded-xl shadow-lg 
                         hover:bg-white/20 transition duration-200 ease-in-out cursor-pointer 
                         flex flex-col justify-between items-start"
              onClick={() => onSelectDeck(deck.id)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => { if (e.key === 'Enter') onSelectDeck(deck.id); }}
            >
              <h2 className="text-2xl font-semibold text-white mb-2">{deck.name}</h2>
              <p className="text-gray-300 text-sm">{deck.cards.length} cards</p>
              <div 
                className="absolute top-2 right-2 text-gray-400 hover:text-red-400"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card click from firing
                  confirmDelete(deck);
                }}
                role="button"
                tabIndex={0}
                aria-label={`Delete deck ${deck.name}`}
                onKeyPress={(e) => { if (e.key === 'Enter') { e.stopPropagation(); confirmDelete(deck); } }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showCreateDeckModal} onClose={() => setShowCreateDeckModal(false)} title="Create New Deck">
        <DeckForm onSave={handleCreateDeck} onCancel={() => setShowCreateDeckModal(false)} />
      </Modal>

      <Modal isOpen={showConfirmDeleteModal} onClose={() => setShowConfirmDeleteModal(false)} title="Confirm Delete">
        <p className="text-gray-800 mb-6">Are you sure you want to delete the deck "<span className="font-semibold">{deckToDelete?.name}</span>"? This action cannot be undone.</p>
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={() => setShowConfirmDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default DeckList;
    