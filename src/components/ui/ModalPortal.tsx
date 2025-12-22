import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalPortalProps {
  children: ReactNode;
}

export const ModalPortal = ({ children }: ModalPortalProps) => {
  const modalRoot = document.getElementById('modal-root');

  if (!modalRoot) {
    console.warn('Modal root element not found');
    return null;
  }

  return createPortal(children, modalRoot);
};
