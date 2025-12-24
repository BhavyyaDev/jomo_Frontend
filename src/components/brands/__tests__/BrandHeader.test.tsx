import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { vi } from 'vitest';
import BrandHeader from '../BrandHeader';

const mockSubscription = {
  name: 'Pro Plan',
  usedSlots: 2,
  maxSlots: 5,
};

const mockSubscriptionLimitReached = {
  name: 'Pro Plan',
  usedSlots: 5,
  maxSlots: 5,
};

describe('BrandHeader', () => {
  it('renders without crashing', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscription}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    expect(screen.getByText('Brand Universe')).toBeInTheDocument();
  });

  it('displays subscription information correctly', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscription}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('shows "New Brand" button when slots are available', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscription}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    const button = screen.getByRole('button', { name: /create new brand/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('New Brand');
    expect(button).not.toBeDisabled();
  });

  it('shows "Limit Reached" button when slots are exhausted', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscriptionLimitReached}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    const button = screen.getByRole('button', { name: /brand limit reached/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Limit Reached');
    expect(button).toBeDisabled();
  });

  it('calls onCreateNew when button is clicked and slots are available', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscription}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    const button = screen.getByRole('button', { name: /create new brand/i });
    fireEvent.click(button);

    expect(mockOnCreateNew).toHaveBeenCalledTimes(1);
  });

  it('does not call onCreateNew when button is clicked and limit is reached', () => {
    const mockOnCreateNew = vi.fn();

    render(
      <RecoilRoot>
        <BrandHeader
          subscription={mockSubscriptionLimitReached}
          onCreateNew={mockOnCreateNew}
        />
      </RecoilRoot>
    );

    const button = screen.getByRole('button', { name: /brand limit reached/i });
    fireEvent.click(button);

    expect(mockOnCreateNew).not.toHaveBeenCalled();
  });
});
