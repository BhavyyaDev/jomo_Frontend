
import React, { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalOverlay: React.FC<Props> = ({ isOpen, onClose, children }) => {
  // Prevent scrolling on the body when the modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    // Cleanup function to ensure scroll is restored if component unmounts
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain">
      <div 
        className="absolute inset-0 bg-primaryDark/95 backdrop-blur-2xl cursor-default"
        onClick={onClose}
      />
      <div className="relative w-full lg:max-w-7xl h-full lg:max-h-[90vh] lg:p-0 overflow-hidden bg-black lg:rounded-[2rem] shadow-[0_0_80px_rgba(0,0,0,0.9)] lg:border lg:border-white/10 animate-in fade-in zoom-in duration-500 flex flex-col">
        {children}
      </div>
    </div>
  );
};

export default ModalOverlay;
