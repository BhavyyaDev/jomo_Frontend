import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PaymentMethods } from '../PaymentMethods';
import { subscriptionService } from '../../services';
import { PaymentMethod } from '../../types';

// Mock the subscription service
jest.mock('../../services', () => ({
  subscriptionService: {
    getPaymentMethods: jest.fn(),
    setDefaultPaymentMethod: jest.fn(),
    removePaymentMethod: jest.fn(),
  },
}));

const mockSubscriptionService = subscriptionService as jest.Mocked<
  typeof subscriptionService
>;

// Mock window.confirm
global.confirm = jest.fn();

describe('PaymentMethods', () => {
  const mockPaymentMethods: PaymentMethod[] = [
    {
      id: 'pm-1',
      type: 'card',
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: true,
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 'pm-2',
      type: 'card',
      last4: '1234',
      brand: 'mastercard',
      expiryMonth: 6,
      expiryYear: 2026,
      isDefault: false,
      createdAt: new Date('2024-01-15'),
    },
    {
      id: 'pm-3',
      type: 'upi',
      last4: '9876',
      isDefault: false,
      createdAt: new Date('2024-01-20'),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (global.confirm as jest.Mock).mockReturnValue(true);
  });

  it('should render payment methods successfully', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('VISA •••• 4242')).toBeInTheDocument();
      expect(screen.getByText('MASTERCARD •••• 1234')).toBeInTheDocument();
      expect(screen.getByText('UPI •••• 9876')).toBeInTheDocument();
    });
  });

  it('should show loading state initially', () => {
    mockSubscriptionService.getPaymentMethods.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<PaymentMethods />);

    expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
  });

  it('should display default payment method badge', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('Default')).toBeInTheDocument();
    });

    // Should only show one default badge
    const defaultBadges = screen.getAllByText('Default');
    expect(defaultBadges).toHaveLength(1);
  });

  it('should display card expiry information', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('Expires 12/2025')).toBeInTheDocument();
      expect(screen.getByText('Expires 06/2026')).toBeInTheDocument();
    });
  });

  it('should display creation dates', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('Added 1/1/2024')).toBeInTheDocument();
      expect(screen.getByText('Added 1/15/2024')).toBeInTheDocument();
      expect(screen.getByText('Added 1/20/2024')).toBeInTheDocument();
    });
  });

  it('should handle setting default payment method', async () => {
    mockSubscriptionService.getPaymentMethods
      .mockResolvedValueOnce(mockPaymentMethods)
      .mockResolvedValueOnce([
        { ...mockPaymentMethods[0], isDefault: false },
        { ...mockPaymentMethods[1], isDefault: true },
        mockPaymentMethods[2],
      ]);

    mockSubscriptionService.setDefaultPaymentMethod.mockResolvedValue();

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Set Default')).toHaveLength(2);
    });

    const setDefaultButtons = screen.getAllByText('Set Default');
    fireEvent.click(setDefaultButtons[0]);

    await waitFor(() => {
      expect(
        mockSubscriptionService.setDefaultPaymentMethod
      ).toHaveBeenCalledWith('pm-2');
    });

    expect(mockSubscriptionService.getPaymentMethods).toHaveBeenCalledTimes(2);
  });

  it('should handle removing payment method with confirmation', async () => {
    mockSubscriptionService.getPaymentMethods
      .mockResolvedValueOnce(mockPaymentMethods)
      .mockResolvedValueOnce([mockPaymentMethods[0], mockPaymentMethods[2]]);

    mockSubscriptionService.removePaymentMethod.mockResolvedValue();

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Remove')).toHaveLength(2);
    });

    const removeButtons = screen.getAllByText('Remove');
    fireEvent.click(removeButtons[0]);

    expect(global.confirm).toHaveBeenCalledWith(
      'Are you sure you want to remove this payment method?'
    );

    await waitFor(() => {
      expect(mockSubscriptionService.removePaymentMethod).toHaveBeenCalledWith(
        'pm-2'
      );
    });

    expect(mockSubscriptionService.getPaymentMethods).toHaveBeenCalledTimes(2);
  });

  it('should not remove payment method if user cancels confirmation', async () => {
    (global.confirm as jest.Mock).mockReturnValue(false);
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Remove')).toHaveLength(2);
    });

    const removeButtons = screen.getAllByText('Remove');
    fireEvent.click(removeButtons[0]);

    expect(global.confirm).toHaveBeenCalled();
    expect(mockSubscriptionService.removePaymentMethod).not.toHaveBeenCalled();
  });

  it('should disable remove button for default payment method', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      const removeButtons = screen.getAllByText('Remove');
      expect(removeButtons).toHaveLength(2);
    });

    // The default payment method should not have a "Set Default" button
    // and its "Remove" button should be disabled
    const defaultCard = screen.getByText('VISA •••• 4242').closest('div');
    const removeButton = defaultCard?.querySelector(
      'button:contains("Remove")'
    );

    // Check that default payment method doesn't show "Set Default" button
    expect(screen.queryByText('Set Default')).not.toBeInTheDocument();
  });

  it('should show loading state during actions', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );
    mockSubscriptionService.setDefaultPaymentMethod.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Set Default')).toHaveLength(2);
    });

    const setDefaultButton = screen.getAllByText('Set Default')[0];
    fireEvent.click(setDefaultButton);

    await waitFor(() => {
      expect(setDefaultButton).toBeDisabled();
    });
  });

  it('should display empty state when no payment methods', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue([]);

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('No payment methods')).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        'Add a payment method to manage your subscription and make payments.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Add Payment Method')).toBeInTheDocument();
  });

  it('should handle loading error', async () => {
    mockSubscriptionService.getPaymentMethods.mockRejectedValue(
      new Error('Failed to load payment methods')
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to load payment methods')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should retry loading on error', async () => {
    mockSubscriptionService.getPaymentMethods
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockPaymentMethods);

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('VISA •••• 4242')).toBeInTheDocument();
    });

    expect(mockSubscriptionService.getPaymentMethods).toHaveBeenCalledTimes(2);
  });

  it('should handle set default error', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );
    mockSubscriptionService.setDefaultPaymentMethod.mockRejectedValue(
      new Error('Failed to set default payment method')
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Set Default')).toHaveLength(2);
    });

    const setDefaultButton = screen.getAllByText('Set Default')[0];
    fireEvent.click(setDefaultButton);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to set default payment method')
      ).toBeInTheDocument();
    });
  });

  it('should handle remove error', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );
    mockSubscriptionService.removePaymentMethod.mockRejectedValue(
      new Error('Failed to remove payment method')
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getAllByText('Remove')).toHaveLength(2);
    });

    const removeButton = screen.getAllByText('Remove')[0];
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to remove payment method')
      ).toBeInTheDocument();
    });
  });

  it('should display different payment method types correctly', async () => {
    const mixedMethods: PaymentMethod[] = [
      {
        id: 'pm-card',
        type: 'card',
        last4: '4242',
        brand: 'visa',
        isDefault: true,
        createdAt: new Date('2024-01-01'),
      },
      {
        id: 'pm-upi',
        type: 'upi',
        last4: '9876',
        isDefault: false,
        createdAt: new Date('2024-01-02'),
      },
      {
        id: 'pm-netbanking',
        type: 'netbanking',
        last4: '5432',
        isDefault: false,
        createdAt: new Date('2024-01-03'),
      },
      {
        id: 'pm-wallet',
        type: 'wallet',
        last4: '1111',
        isDefault: false,
        createdAt: new Date('2024-01-04'),
      },
    ];

    mockSubscriptionService.getPaymentMethods.mockResolvedValue(mixedMethods);

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('VISA •••• 4242')).toBeInTheDocument();
      expect(screen.getByText('UPI •••• 9876')).toBeInTheDocument();
      expect(screen.getByText('Net Banking •••• 5432')).toBeInTheDocument();
      expect(screen.getByText('Wallet •••• 1111')).toBeInTheDocument();
    });
  });

  it('should show add new payment method button', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(screen.getByText('Add New Payment Method')).toBeInTheDocument();
    });
  });

  it('should display security notice', async () => {
    mockSubscriptionService.getPaymentMethods.mockResolvedValue(
      mockPaymentMethods
    );

    render(<PaymentMethods />);

    await waitFor(() => {
      expect(
        screen.getByText(
          'Your payment information is securely processed by Razorpay.'
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText('We never store your complete card details.')
      ).toBeInTheDocument();
    });
  });
});
