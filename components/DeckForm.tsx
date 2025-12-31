
import React, { useState, useEffect } from 'react';
import Button from './Button';

interface DeckFormProps {
  initialName?: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

const DeckForm: React.FC<DeckFormProps> = ({ initialName = '', onSave, onCancel }) => {
  const [deckName, setDeckName] = useState(initialName);
  const [error, setError] = useState('');

  useEffect(() => {
    setDeckName(initialName);
  }, [initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (deckName.trim() === '') {
      setError('Deck name cannot be empty.');
      return;
    }
    setError('');
    onSave(deckName);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label htmlFor="deck-name" className="block text-gray-700 text-sm font-bold mb-2">
          Deck Name
        </label>
        <input
          id="deck-name"
          type="text"
          value={deckName}
          onChange={(e) => {
            setDeckName(e.target.value);
            if (e.target.value.trim() !== '') setError('');
          }}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="e.g., Biology Terms"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? "deck-name-error" : undefined}
        />
        {error && <p id="deck-name-error" className="text-red-500 text-xs italic mt-1">{error}</p>}
      </div>
      <div className="flex justify-end space-x-3">
        <Button variant="secondary" onClick={onCancel} type="button">
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          Save
        </Button>
      </div>
    </form>
  );
};

export default DeckForm;
    