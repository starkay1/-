import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 p-2 rounded-lg shadow-xl max-w-4xl max-h-[90vh] relative"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal content
      >
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 text-white bg-red-500 rounded-full h-8 w-8 flex items-center justify-center hover:bg-red-600 transition-colors z-10"
          aria-label="Close modal"
        >
          &times;
        </button>
        <div className="max-h-[calc(90vh-1rem)] overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
