import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { Modal } from '../Modal';

// Mock createPortal to render in the same container for testing
vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom');
  return {
    ...actual,
    createPortal: (node: React.ReactNode) => node,
  };
});

describe('Modal Component', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    children: <div>Modal content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset body overflow style
    document.body.style.overflow = 'unset';
  });

  it('renders when open', () => {
    render(<Modal {...defaultProps} />);
    
    expect(screen.getByText('Modal content')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<Modal {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders with title', () => {
    render(<Modal {...defaultProps} title="Test Modal" />);
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'modal-title');
  });

  it('renders with different sizes', () => {
    const { rerender } = render(<Modal {...defaultProps} size="sm" />);
    expect(screen.getByRole('dialog').children[1]).toHaveClass('max-w-md');

    rerender(<Modal {...defaultProps} size="md" />);
    expect(screen.getByRole('dialog').children[1]).toHaveClass('max-w-lg');

    rerender(<Modal {...defaultProps} size="lg" />);
    expect(screen.getByRole('dialog').children[1]).toHaveClass('max-w-2xl');

    rerender(<Modal {...defaultProps} size="xl" />);
    expect(screen.getByRole('dialog').children[1]).toHaveClass('max-w-4xl');
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} title="Test Modal" />);
    
    const closeButton = screen.getByLabelText('Close modal');
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when overlay is clicked', () => {
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} />);
    
    const overlay = screen.getByRole('dialog').firstChild as HTMLElement;
    fireEvent.click(overlay);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when overlay is clicked and closeOnOverlayClick is false', () => {
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} closeOnOverlayClick={false} />);
    
    const overlay = screen.getByRole('dialog').firstChild as HTMLElement;
    fireEvent.click(overlay);
    
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when modal content is clicked', () => {
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} />);
    
    const content = screen.getByText('Modal content');
    fireEvent.click(content);
    
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when Escape key is pressed', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} />);
    
    await user.keyboard('{Escape}');
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when Escape key is pressed and closeOnEscape is false', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Modal {...defaultProps} onClose={onClose} closeOnEscape={false} />);
    
    await user.keyboard('{Escape}');
    
    expect(onClose).not.toHaveBeenCalled();
  });

  it('prevents body scroll when open', () => {
    render(<Modal {...defaultProps} />);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('restores body scroll when closed', () => {
    const { rerender } = render(<Modal {...defaultProps} />);
    expect(document.body.style.overflow).toBe('hidden');
    
    rerender(<Modal {...defaultProps} isOpen={false} />);
    expect(document.body.style.overflow).toBe('unset');
  });

  it('applies custom className', () => {
    render(<Modal {...defaultProps} className="custom-modal" />);
    
    const modalContent = screen.getByRole('dialog').children[1] as HTMLElement;
    expect(modalContent).toHaveClass('custom-modal');
  });

  it('has proper accessibility attributes', () => {
    render(<Modal {...defaultProps} title="Accessible Modal" />);
    
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'modal-title');
  });

  it('focuses first focusable element when opened', async () => {
    render(
      <Modal {...defaultProps}>
        <button>First button</button>
        <button>Second button</button>
      </Modal>
    );
    
    await waitFor(() => {
      expect(screen.getByText('First button')).toHaveFocus();
    });
  });

  it('traps focus within modal', async () => {
    const user = userEvent.setup();
    render(
      <Modal {...defaultProps} title="Focus Trap Test">
        <button>First button</button>
        <button>Second button</button>
      </Modal>
    );
    
    const firstButton = screen.getByText('First button');
    const secondButton = screen.getByText('Second button');
    const closeButton = screen.getByLabelText('Close modal');
    
    // Wait for initial focus (should be first focusable element in DOM order, which is the close button)
    await waitFor(() => {
      expect(closeButton).toHaveFocus();
    });
    
    // Tab to first content button
    await user.tab();
    expect(firstButton).toHaveFocus();
    
    // Tab to second button
    await user.tab();
    expect(secondButton).toHaveFocus();
    
    // Tab should wrap back to close button (focus trap)
    await user.tab();
    expect(closeButton).toHaveFocus();
    
    // Shift+Tab should go back to second button
    await user.tab({ shift: true });
    expect(secondButton).toHaveFocus();
  });

  it('handles modal without focusable elements', async () => {
    render(
      <Modal {...defaultProps}>
        <div>No focusable elements</div>
      </Modal>
    );
    
    // Should focus the modal container itself
    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      const modalContainer = dialog.children[1] as HTMLElement;
      expect(modalContainer).toHaveFocus();
    });
  });

  it('renders close button only when title is provided', () => {
    const { rerender } = render(<Modal {...defaultProps} />);
    expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument();
    
    rerender(<Modal {...defaultProps} title="With Title" />);
    expect(screen.getByLabelText('Close modal')).toBeInTheDocument();
  });

  it('handles rapid open/close cycles', () => {
    const { rerender } = render(<Modal {...defaultProps} isOpen={false} />);
    
    // Rapidly toggle open/close
    rerender(<Modal {...defaultProps} isOpen={true} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    
    rerender(<Modal {...defaultProps} isOpen={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    
    rerender(<Modal {...defaultProps} isOpen={true} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('handles content overflow with scrolling', () => {
    const longContent = Array.from({ length: 100 }, (_, i) => (
      <p key={i}>This is line {i + 1} of very long content</p>
    ));
    
    render(
      <Modal {...defaultProps}>
        <div>{longContent}</div>
      </Modal>
    );
    
    const contentArea = screen.getByRole('dialog').querySelector('.overflow-y-auto');
    expect(contentArea).toBeInTheDocument();
    expect(contentArea).toHaveClass('max-h-[calc(90vh-8rem)]');
  });
});