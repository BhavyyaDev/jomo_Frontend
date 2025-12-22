import { describe, it, expect, beforeEach, vi } from 'vitest';
import { subscriptionService } from '../subscriptionService';
import {
  Subscription,
  SubscriptionPlan,
  CreditTransaction,
  BillingHistory,
  PaymentMethod,
  UsageAnalytics,
  RazorpayResponse,
} from '../../types';

// Mock fetch
global.fetch = vi.fn();
const mockFetch = fetch as any;

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock Razorpay
const mockRazorpay = {
  open: vi.fn(),
};
Object.defineProperty(window, 'Razorpay', { value: vi.fn(() => mockRazorpay) });

describe('SubscriptionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue('mock-token');
  });

  const mockSubscription: Subscription = {
    id: 'sub-1',
    userId: 'user-1',
    plan: 'pro',
    status: 'active',
    creditsPerMonth: 100,
    maxProfiles: 5,
    features: ['Advanced templates', 'Priority support'],
    currentPeriodStart: new Date('2024-01-01'),
    currentPeriodEnd: new Date('2024-02-01'),
    razorpaySubscriptionId: 'rzp_sub_123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockPlan: SubscriptionPlan = {
    id: 'plan-1',
    name: 'pro',
    displayName: 'Pro Plan',
    price: 999,
    currency: 'INR',
    interval: 'month',
    creditsPerMonth: 100,
    maxProfiles: 5,
    features: ['Advanced templates', 'Priority support'],
    description: 'Perfect for growing businesses',
    razorpayPlanId: 'rzp_plan_123',
  };

  describe('getCurrentSubscription', () => {
    it('should fetch current subscription successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSubscription,
      } as Response);

      const result = await subscriptionService.getCurrentSubscription();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/subscription',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
          }),
        })
      );
      expect(result).toEqual(mockSubscription);
    });

    it('should return null when subscription not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Not found' }),
      } as Response);

      const result = await subscriptionService.getCurrentSubscription();

      expect(result).toBeNull();
    });

    it('should throw error for other HTTP errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Server error' }),
      } as Response);

      await expect(
        subscriptionService.getCurrentSubscription()
      ).rejects.toThrow('Server error');
    });
  });

  describe('getAvailablePlans', () => {
    it('should fetch available plans successfully', async () => {
      const mockPlans = [mockPlan];
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPlans,
      } as Response);

      const result = await subscriptionService.getAvailablePlans();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/subscription/plans',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
          }),
        })
      );
      expect(result).toEqual(mockPlans);
    });
  });

  describe('createSubscription', () => {
    it('should create subscription successfully', async () => {
      const createData = { planId: 'plan-1' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSubscription,
      } as Response);

      const result = await subscriptionService.createSubscription(createData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/subscription',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(createData),
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer mock-token',
          }),
        })
      );
      expect(result).toEqual(mockSubscription);
    });
  });

  describe('updateSubscription', () => {
    it('should update subscription successfully', async () => {
      const updateData = { planId: 'plan-2' };
      const updatedSubscription = {
        ...mockSubscription,
        plan: 'enterprise' as const,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => updatedSubscription,
      } as Response);

      const result = await subscriptionService.updateSubscription(updateData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/subscription',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
      );
      expect(result).toEqual(updatedSubscription);
    });
  });

  describe('cancelSubscription', () => {
    it('should cancel subscription successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      } as Response);

      await subscriptionService.cancelSubscription();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/subscription/cancel',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  describe('getCreditBalance', () => {
    it('should fetch credit balance successfully', async () => {
      const mockBalance = { balance: 50 };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBalance,
      } as Response);

      const result = await subscriptionService.getCreditBalance();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/credits/balance',
        expect.any(Object)
      );
      expect(result).toBe(50);
    });
  });

  describe('getCreditTransactions', () => {
    it('should fetch credit transactions successfully', async () => {
      const mockTransactions: CreditTransaction[] = [
        {
          id: 'tx-1',
          userId: 'user-1',
          type: 'spent',
          amount: -10,
          description: 'Poster generation',
          createdAt: new Date('2024-01-01'),
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions,
      } as Response);

      const result = await subscriptionService.getCreditTransactions(10, 0);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/credits/transactions?limit=10&offset=0',
        expect.any(Object)
      );
      expect(result).toEqual(mockTransactions);
    });
  });

  describe('getUsageAnalytics', () => {
    it('should fetch usage analytics successfully', async () => {
      const mockAnalytics: UsageAnalytics = {
        period: 'current',
        creditsUsed: 30,
        creditsRemaining: 70,
        generationsCount: 15,
        averageCreditsPerGeneration: 2,
        topTemplateCategories: [
          { category: 'business', count: 10, creditsUsed: 20 },
        ],
        dailyUsage: [
          { date: '2024-01-01', creditsUsed: 5, generationsCount: 2 },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAnalytics,
      } as Response);

      const result = await subscriptionService.getUsageAnalytics('current');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/credits/analytics?period=current',
        expect.any(Object)
      );
      expect(result).toEqual(mockAnalytics);
    });
  });

  describe('getBillingHistory', () => {
    it('should fetch billing history successfully', async () => {
      const mockHistory: BillingHistory[] = [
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
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockHistory,
      } as Response);

      const result = await subscriptionService.getBillingHistory(20, 0);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/billing/history?limit=20&offset=0',
        expect.any(Object)
      );
      expect(result).toEqual(mockHistory);
    });
  });

  describe('downloadInvoice', () => {
    it('should download invoice successfully', async () => {
      const mockBlob = new Blob(['invoice content'], {
        type: 'application/pdf',
      });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => mockBlob,
      } as Response);

      const result = await subscriptionService.downloadInvoice('bill-1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/billing/invoice/bill-1',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
          }),
        })
      );
      expect(result).toEqual(mockBlob);
    });
  });

  describe('getPaymentMethods', () => {
    it('should fetch payment methods successfully', async () => {
      const mockMethods: PaymentMethod[] = [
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
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMethods,
      } as Response);

      const result = await subscriptionService.getPaymentMethods();

      expect(result).toEqual(mockMethods);
    });
  });

  describe('Razorpay Integration', () => {
    it('should create Razorpay order successfully', async () => {
      const mockOrder = {
        orderId: 'order_123',
        amount: 99900,
        currency: 'INR',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrder,
      } as Response);

      const result = await subscriptionService.createRazorpayOrder('plan-1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/payment/razorpay/order',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ planId: 'plan-1' }),
        })
      );
      expect(result).toEqual(mockOrder);
    });

    it('should verify Razorpay payment successfully', async () => {
      const mockResponse: RazorpayResponse = {
        razorpay_payment_id: 'pay_123',
        razorpay_subscription_id: 'sub_123',
        razorpay_signature: 'signature_123',
      };

      const mockVerification = {
        success: true,
        subscription: mockSubscription,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockVerification,
      } as Response);

      const result =
        await subscriptionService.verifyRazorpayPayment(mockResponse);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/payment/razorpay/verify',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(mockResponse),
        })
      );
      expect(result).toEqual(mockVerification);
    });

    it('should load Razorpay script successfully', async () => {
      // Mock document.createElement and appendChild
      const mockScript = {
        src: '',
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
      };

      vi.spyOn(document, 'createElement').mockReturnValue(mockScript as any);
      vi.spyOn(document.body, 'appendChild').mockImplementation(
        () => mockScript as any
      );

      const loadPromise = subscriptionService.loadRazorpayScript();

      // Simulate script load success
      if (mockScript.onload) {
        mockScript.onload();
      }

      const result = await loadPromise;

      expect(document.createElement).toHaveBeenCalledWith('script');
      expect(mockScript.src).toBe(
        'https://checkout.razorpay.com/v1/checkout.js'
      );
      expect(result).toBe(true);
    });

    it('should handle Razorpay script load failure', async () => {
      const mockScript = {
        src: '',
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
      };

      vi.spyOn(document, 'createElement').mockReturnValue(mockScript as any);
      vi.spyOn(document.body, 'appendChild').mockImplementation(
        () => mockScript as any
      );

      const loadPromise = subscriptionService.loadRazorpayScript();

      // Simulate script load failure
      if (mockScript.onerror) {
        mockScript.onerror();
      }

      const result = await loadPromise;

      expect(result).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(
        subscriptionService.getCurrentSubscription()
      ).rejects.toThrow('Network error');
    });

    it('should handle JSON parsing errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      } as Response);

      await expect(
        subscriptionService.getCurrentSubscription()
      ).rejects.toThrow('HTTP 404');
    });
  });
});
