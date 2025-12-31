
import React, { useState, useEffect } from 'react';
import Button from './Button';
import { Flashcard } from '../types';

interface CardFormProps {
  initialCard?: Flashcard;
  onSave: (front: string, back: string) => void;
  onCancel: () => void;
}

const CardForm: React.FC<CardFormProps> = ({ initialCard, onSave, onCancel }) => {
  const [front, setFront] = useState(initialCard?.front || '');
  const [back, setBack] = useState(initialCard?.back || '');
  const [frontError, setFrontError] = useState('');
  const [backError, setBackError] = useState('');

  useEffect(() => {
    setFront(initialCard?.front || '');
    setBack(initialCard?.back || '');
    setFrontError('');
    setBackError('');
  }, [initialCard]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;
    if (front.trim() === '') {
      setFrontError('Front content cannot be empty.');
      valid = false;
    } else {
      setFrontError('');
    }
    if (back.trim() === '') {
      setBackError('Back content cannot be empty.');
      valid = false;
    } else {
      setBackError('');
    }

    if (valid) {
      onSave(front, back);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label htmlFor="card-front" className="block text-gray-700 text-sm font-bold mb-2">
          Front
        </label>
        <textarea
          id="card-front"
          value={front}
          onChange={(e) => {
            setFront(e.target.value);
            if (e.target.value.trim() !== '') setFrontError('');
          }}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-y"
          placeholder="e.g., What is the capital of France?"
          aria-invalid={frontError ? "true" : "false"}
          aria-describedby={frontError ? "card-front-error" : undefined}
        ></textarea>
        {frontError && <p id="card-front-error" className="text-red-500 text-xs italic mt-1">{frontError}</p>}
      </div>

      <div className="mb-6">
        <label htmlFor="card-back" className="block text-gray-700 text-sm font-bold mb-2">
          Back
        </label>
        <textarea
          id="card-back"
          value={back}
          onChange={(e) => {
            setBack(e.target.value);
            if (e.target.value.trim() !== '') setBackError('');
          }}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-y"
          placeholder="e.g., Paris"
          aria-invalid={backError ? "true" : "false"}
          aria-describedby={backError ? "card-back-error" : undefined}
        ></textarea>
        {backError && <p id="card-back-error" className="text-red-500 text-xs italic mt-1">{backError}</p>}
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

export default CardForm;
    