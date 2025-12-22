import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BillingHistory } from '../BillingHistory';
import { subscriptionService } from '../../services';
import { BillingHistory as BillingHistoryType } from '../../types';

// Mock the subscription service
jest.mock('../../services', () => ({
  subscriptionService: {
    getBillingHistory: jest.fn(),
    downloadInvoice: jest.fn(),
  },
}));

const mockSubscriptionService = subscriptionService as jest.Mocked<
  typeof subscriptionService
>;

// Mock URL.createObjectURL and revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock document.createElement and appendChild
const mockLink = {
  href: '',
  download: '',
  click: jest.fn(),
};
jest.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
jest
  .spyOn(document.body, 'appendChild')
  .mockImplementation(() => mockLink as any);
jest
  .spyOn(document.body, 'removeChild')
  .mockImplementation(() => mockLink as any);

describe('BillingHistory', () => {
  const mockBillingHistory: BillingHistoryType[] = [
    {
      id: 'bill-1',
      userId: 'user-1',
      subscriptionId: 'sub-1',
      razorpayPaymentId: 'pay_123',
      amount: 999,
      currency: 'INR',
      status: 'paid',
      description: 'Pro Plan - Monthly',
      invoiceUrl: 'https://example.com/invoice.pdf',
      createdAt: new Date('2024-01-01'),
      paidAt: new Date('2024-01-01'),
    },
    {
      id: 'bill-2',
      userId: 'user-1',
      subscriptionId: 'sub-1',
      razorpayPaymentId: 'pay_456',
      amount: 999,
      currency: 'INR',
      status: 'failed',
      description: 'Pro Plan - Monthly',
      createdAt: new Date('2024-01-15'),
    },
    {
      id: 'bill-3',
      userId: 'user-1',
      subscriptionId: 'sub-1',
      razorpayPaymentId: 'pay_789',
      amount: 999,
      currency: 'INR',
      status: 'pending',
      description: 'Pro Plan - Monthly',
      createdAt: new Date('2024-01-20'),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render billing history successfully', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Pro Plan - Monthly')).toBeInTheDocument();
    });

    expect(screen.getByText('₹999 INR')).toBeInTheDocument();
    expect(screen.getByText('pay_123')).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    mockSubscriptionService.getBillingHistory.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<BillingHistory />);

    expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
  });

  it('should display different payment statuses with correct colors', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Paid')).toBeInTheDocument();
      expect(screen.getByText('Failed')).toBeInTheDocument();
      expect(screen.getByText('Pending')).toBeInTheDocument();
    });

    // Check if status badges have correct styling
    const paidStatus = screen.getByText('Paid');
    const failedStatus = screen.getByText('Failed');
    const pendingStatus = screen.getByText('Pending');

    expect(paidStatus).toHaveClass('text-green-800');
    expect(failedStatus).toHaveClass('text-red-800');
    expect(pendingStatus).toHaveClass('text-yellow-800');
  });

  it('should show invoice download button for paid invoices', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Invoice')).toBeInTheDocument();
    });

    // Should only show invoice button for paid status
    const invoiceButtons = screen.getAllByText('Invoice');
    expect(invoiceButtons).toHaveLength(1);
  });

  it('should handle invoice download successfully', async () => {
    const mockBlob = new Blob(['invoice content'], { type: 'application/pdf' });
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );
    mockSubscriptionService.downloadInvoice.mockResolvedValue(mockBlob);

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Invoice')).toBeInTheDocument();
    });

    const invoiceButton = screen.getByText('Invoice');
    fireEvent.click(invoiceButton);

    await waitFor(() => {
      expect(mockSubscriptionService.downloadInvoice).toHaveBeenCalledWith(
        'bill-1'
      );
    });

    expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
    expect(mockLink.download).toBe('invoice-bill-1.pdf');
    expect(mockLink.click).toHaveBeenCalled();
    expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('mock-url');
  });

  it('should show loading state during invoice download', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );
    mockSubscriptionService.downloadInvoice.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Invoice')).toBeInTheDocument();
    });

    const invoiceButton = screen.getByText('Invoice');
    fireEvent.click(invoiceButton);

    // Should show loading state
    await waitFor(() => {
      expect(invoiceButton).toBeDisabled();
    });
  });

  it('should handle invoice download error', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );
    mockSubscriptionService.downloadInvoice.mockRejectedValue(
      new Error('Download failed')
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Invoice')).toBeInTheDocument();
    });

    const invoiceButton = screen.getByText('Invoice');
    fireEvent.click(invoiceButton);

    await waitFor(() => {
      expect(screen.getByText('Download failed')).toBeInTheDocument();
    });
  });

  it('should display empty state when no billing history', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue([]);

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('No billing history')).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        'Your billing history will appear here once you make your first payment.'
      )
    ).toBeInTheDocument();
  });

  it('should handle loading error', async () => {
    mockSubscriptionService.getBillingHistory.mockRejectedValue(
      new Error('Failed to load billing history')
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to load billing history')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should retry loading on error', async () => {
    mockSubscriptionService.getBillingHistory
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockBillingHistory);

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Pro Plan - Monthly')).toBeInTheDocument();
    });

    expect(mockSubscriptionService.getBillingHistory).toHaveBeenCalledTimes(2);
  });

  it('should format dates correctly', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('1/1/2024')).toBeInTheDocument();
    });
  });

  it('should show load more button when there are more records', async () => {
    const manyRecords = Array.from({ length: 20 }, (_, i) => ({
      ...mockBillingHistory[0],
      id: `bill-${i + 1}`,
    }));

    mockSubscriptionService.getBillingHistory.mockResolvedValue(manyRecords);

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Load More')).toBeInTheDocument();
    });
  });

  it('should display payment ID correctly', async () => {
    mockSubscriptionService.getBillingHistory.mockResolvedValue(
      mockBillingHistory
    );

    render(<BillingHistory />);

    await waitFor(() => {
      expect(screen.getByText('Payment ID: pay_123')).toBeInTheDocument();
    });
  });
});
