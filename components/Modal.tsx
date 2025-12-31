
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
        {title && <h2 id="modal-title" className="text-2xl font-bold mb-6 text-gray-800 text-center">{title}</h2>}
        {children}
      </div>
    </div>
  );
};

export default Modal;
    