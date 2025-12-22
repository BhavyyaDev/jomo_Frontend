import React, { useEffect } from 'react';
import { ModalPortal } from './ModalPortal';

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
    <ModalPortal>
      <div className='fixed inset-0 z-[9999] flex items-center justify-center overscroll-contain'>
        <div
          className='absolute inset-0 cursor-default bg-primaryDark/95 backdrop-blur-2xl'
          onClick={onClose}
        />
        <div className='relative flex h-full w-full flex-col overflow-hidden bg-black shadow-[0_0_80px_rgba(0,0,0,0.9)] duration-500 animate-in fade-in zoom-in lg:max-h-[90vh] lg:max-w-6xl lg:rounded-[2rem] lg:border lg:border-white/10 lg:p-0'>
          {children}
        </div>
      </div>
    </ModalPortal>
  );
};

export default ModalOverlay;
