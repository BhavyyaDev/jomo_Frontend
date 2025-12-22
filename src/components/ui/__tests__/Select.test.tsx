import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Select } from '../Select';

const mockOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3', disabled: true },
];

describe('Select Component', () => {
  it('renders with default props', () => {
    render(<Select options={mockOptions} />);
    const select = screen.getByRole('combobox');

    expect(select).toBeInTheDocument();
    expect(select).toHaveClass('border-input');
  });

  it('renders with label', () => {
    render(<Select label='Choose option' options={mockOptions} />);

    expect(screen.getByLabelText('Choose option')).toBeInTheDocument();
    expect(screen.getByText('Choose option')).toHaveClass(
      'text-sm',
      'font-medium'
    );
  });

  it('renders all options', () => {
    render(<Select options={mockOptions} />);

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('renders placeholder option', () => {
    render(<Select options={mockOptions} placeholder='Select an option' />);

    const placeholder = screen.getByText('Select an option');
    expect(placeholder).toBeInTheDocument();
    expect(placeholder.closest('option')).toHaveAttribute('value', '');
    expect(placeholder.closest('option')).toHaveAttribute('disabled');
  });

  it('handles disabled options', () => {
    render(<Select options={mockOptions} />);

    const option3 = screen.getByText('Option 3').closest('option');
    expect(option3).toHaveAttribute('disabled');
  });

  it('shows error state and message', () => {
    render(
      <Select
        label='Category'
        options={mockOptions}
        error='Please select a category'
      />
    );

    const select = screen.getByLabelText('Category');
    const errorMessage = screen.getByText('Please select a category');

    expect(select).toHaveClass('border-destructive');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(errorMessage).toHaveClass('text-destructive');
    expect(errorMessage).toHaveAttribute('role', 'alert');
  });

  it('shows helper text when no error', () => {
    render(
      <Select
        label='Priority'
        options={mockOptions}
        helperText='Choose priority level'
      />
    );

    const helperText = screen.getByText('Choose priority level');
    expect(helperText).toHaveClass('text-muted-foreground');
  });

  it('prioritizes error over helper text', () => {
    render(
      <Select
        label='Status'
        options={mockOptions}
        error='Status is required'
        helperText='Select current status'
      />
    );

    expect(screen.getByText('Status is required')).toBeInTheDocument();
    expect(screen.queryByText('Select current status')).not.toBeInTheDocument();
  });

  it('renders with full width', () => {
    render(<Select options={mockOptions} fullWidth />);
    const container = screen.getByRole('combobox').parentElement?.parentElement;
    expect(container).toHaveClass('w-full');
  });

  it('handles selection changes', () => {
    const handleChange = vi.fn();
    render(<Select options={mockOptions} onChange={handleChange} />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'option2' } });

    expect(handleChange).toHaveBeenCalled();
    expect(select).toHaveValue('option2');
  });

  it('can be disabled', () => {
    render(<Select options={mockOptions} disabled />);
    const select = screen.getByRole('combobox');

    expect(select).toBeDisabled();
    expect(select).toHaveClass(
      'disabled:cursor-not-allowed',
      'disabled:opacity-50'
    );
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLSelectElement>();
    render(<Select ref={ref} options={mockOptions} />);

    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
  });

  it('generates unique IDs when not provided', () => {
    render(
      <div>
        <Select label='First' options={mockOptions} />
        <Select label='Second' options={mockOptions} />
      </div>
    );

    const selects = screen.getAllByRole('combobox');
    expect(selects[0].id).not.toBe(selects[1].id);
    expect(selects[0].id).toMatch(/^select-/);
    expect(selects[1].id).toMatch(/^select-/);
  });

  it('uses provided ID', () => {
    render(<Select id='custom-select' label='Custom' options={mockOptions} />);

    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('id', 'custom-select');
  });

  it('links label and select with correct IDs', () => {
    render(
      <Select id='test-select' label='Test Label' options={mockOptions} />
    );

    const label = screen.getByText('Test Label');
    const select = screen.getByRole('combobox');

    expect(label).toHaveAttribute('for', 'test-select');
    expect(select).toHaveAttribute('id', 'test-select');
  });

  it('has proper ARIA attributes', () => {
    render(<Select label='Test' options={mockOptions} error='Error message' />);

    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAttribute('aria-describedby');
  });

  it('applies custom className', () => {
    render(<Select className='custom-select' options={mockOptions} />);
    expect(screen.getByRole('combobox')).toHaveClass('custom-select');
  });

  it('renders dropdown arrow', () => {
    render(<Select options={mockOptions} />);

    // Check for the SVG arrow icon
    const arrow = screen
      .getByRole('combobox')
      .parentElement?.querySelector('svg');
    expect(arrow).toBeInTheDocument();
    expect(arrow).toHaveClass('w-4', 'h-4', 'text-muted-foreground');
  });
});
