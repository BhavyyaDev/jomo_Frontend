import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Textarea } from '../Textarea';

describe('Textarea Component', () => {
  it('renders with default props', () => {
    render(<Textarea placeholder="Enter description" />);
    const textarea = screen.getByPlaceholderText('Enter description');
    
    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveClass('border-input', 'resize-y');
    expect(textarea).toHaveAttribute('rows', '3');
  });

  it('renders with label', () => {
    render(<Textarea label="Description" placeholder="Enter description" />);
    
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByText('Description')).toHaveClass('text-sm', 'font-medium');
  });

  it('shows error state and message', () => {
    render(<Textarea label="Comments" error="Comments are required" />);
    
    const textarea = screen.getByLabelText('Comments');
    const errorMessage = screen.getByText('Comments are required');
    
    expect(textarea).toHaveClass('border-destructive');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(errorMessage).toHaveClass('text-destructive');
    expect(errorMessage).toHaveAttribute('role', 'alert');
  });

  it('shows helper text when no error', () => {
    render(<Textarea label="Bio" helperText="Tell us about yourself" />);
    
    const helperText = screen.getByText('Tell us about yourself');
    expect(helperText).toHaveClass('text-muted-foreground');
  });

  it('prioritizes error over helper text', () => {
    render(
      <Textarea 
        label="Message" 
        error="Message is too short" 
        helperText="Minimum 10 characters" 
      />
    );
    
    expect(screen.getByText('Message is too short')).toBeInTheDocument();
    expect(screen.queryByText('Minimum 10 characters')).not.toBeInTheDocument();
  });

  it('renders with full width', () => {
    render(<Textarea fullWidth />);
    const container = screen.getByRole('textbox').closest('div');
    expect(container).toHaveClass('w-full');
  });

  it('handles different resize options', () => {
    const { rerender } = render(<Textarea resize="none" />);
    expect(screen.getByRole('textbox')).toHaveClass('resize-none');

    rerender(<Textarea resize="vertical" />);
    expect(screen.getByRole('textbox')).toHaveClass('resize-y');

    rerender(<Textarea resize="horizontal" />);
    expect(screen.getByRole('textbox')).toHaveClass('resize-x');

    rerender(<Textarea resize="both" />);
    expect(screen.getByRole('textbox')).toHaveClass('resize');
  });

  it('handles custom rows', () => {
    render(<Textarea rows={5} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '5');
  });

  it('handles input changes', () => {
    const handleChange = vi.fn();
    render(<Textarea onChange={handleChange} />);
    
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'test content' } });
    
    expect(handleChange).toHaveBeenCalled();
    expect(textarea).toHaveValue('test content');
  });

  it('can be disabled', () => {
    render(<Textarea disabled />);
    const textarea = screen.getByRole('textbox');
    
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveClass('disabled:cursor-not-allowed', 'disabled:opacity-50');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} />);
    
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('generates unique IDs when not provided', () => {
    render(
      <div>
        <Textarea label="First" />
        <Textarea label="Second" />
      </div>
    );
    
    const textareas = screen.getAllByRole('textbox');
    expect(textareas[0].id).not.toBe(textareas[1].id);
    expect(textareas[0].id).toMatch(/^textarea-/);
    expect(textareas[1].id).toMatch(/^textarea-/);
  });

  it('uses provided ID', () => {
    render(<Textarea id="custom-textarea" label="Custom" />);
    
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('id', 'custom-textarea');
  });

  it('links label and textarea with correct IDs', () => {
    render(<Textarea id="test-textarea" label="Test Label" />);
    
    const label = screen.getByText('Test Label');
    const textarea = screen.getByRole('textbox');
    
    expect(label).toHaveAttribute('for', 'test-textarea');
    expect(textarea).toHaveAttribute('id', 'test-textarea');
  });

  it('has proper ARIA attributes', () => {
    render(<Textarea label="Test" error="Error message" />);
    
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAttribute('aria-describedby');
  });

  it('applies custom className', () => {
    render(<Textarea className="custom-textarea" />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-textarea');
  });

  it('passes through HTML textarea attributes', () => {
    render(
      <Textarea 
        placeholder="Enter text"
        maxLength={100}
        data-testid="test-textarea"
      />
    );
    
    const textarea = screen.getByTestId('test-textarea');
    expect(textarea).toHaveAttribute('placeholder', 'Enter text');
    expect(textarea).toHaveAttribute('maxLength', '100');
  });
});