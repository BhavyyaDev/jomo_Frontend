import React, { useState, useEffect } from 'react';
import type { PaymentMethod } from '../types';
import { subscriptionService } from '../services';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Spinner } from './ui/Spinner';

export const PaymentMethods: React.FC = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      setLoading(true);
      setError(null);
      const methods = await subscriptionService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load payment methods'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (paymentMethodId: string) => {
    try {
      setActionLoading(paymentMethodId);
      await subscriptionService.setDefaultPaymentMethod(paymentMethodId);
      await loadPaymentMethods();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to set default payment method'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (paymentMethodId: string) => {
    if (
      !window.confirm('Are you sure you want to remove this payment method?')
    ) {
      return;
    }

    try {
      setActionLoading(paymentMethodId);
      await subscriptionService.removePaymentMethod(paymentMethodId);
      await loadPaymentMethods();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to remove payment method'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'card':
        return (
          <svg
            className='h-6 w-6'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
            />
          </svg>
        );
      case 'upi':
        return (
          <svg className='h-6 w-6' fill='currentColor' viewBox='0 0 24 24'>
            <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z' />
          </svg>
        );
      case 'netbanking':
        return (
          <svg
            className='h-6 w-6'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
            />
          </svg>
        );
      case 'wallet':
        return (
          <svg
            className='h-6 w-6'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'
            />
          </svg>
        );
      default:
        return (
          <svg
            className='h-6 w-6'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'
            />
          </svg>
        );
    }
  };

  const formatPaymentMethodDisplay = (method: PaymentMethod) => {
    switch (method.type) {
      case 'card':
        return `${method.brand?.toUpperCase()} •••• ${method.last4}`;
      case 'upi':
        return `UPI •••• ${method.last4}`;
      case 'netbanking':
        return `Net Banking •••• ${method.last4}`;
      case 'wallet':
        return `Wallet •••• ${method.last4}`;
      default:
        return `Payment Method •••• ${method.last4}`;
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-8'>
        <Spinner size='lg' />
      </div>
    );
  }

  if (error) {
    return (
      <Card className='p-6 text-center'>
        <p className='mb-4 text-red-600 dark:text-red-400'>{error}</p>
        <Button onClick={loadPaymentMethods}>Try Again</Button>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      {paymentMethods.length === 0 ? (
        <Card className='p-6 text-center'>
          <div className='py-8'>
            <svg
              className='mx-auto mb-4 h-12 w-12 text-gray-400'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
              />
            </svg>
            <h3 className='mb-2 text-lg font-medium text-gray-900 dark:text-white'>
              No payment methods
            </h3>
            <p className='mb-4 text-gray-600 dark:text-gray-400'>
              Add a payment method to manage your subscription and make
              payments.
            </p>
            <Button variant='primary'>Add Payment Method</Button>
          </div>
        </Card>
      ) : (
        <>
          {paymentMethods.map(method => (
            <Card key={method.id} className='p-4'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-3'>
                  <div className='text-gray-600 dark:text-gray-400'>
                    {getPaymentMethodIcon(method.type)}
                  </div>
                  <div>
                    <div className='flex items-center space-x-2'>
                      <span className='font-medium'>
                        {formatPaymentMethodDisplay(method)}
                      </span>
                      {method.isDefault && (
                        <span className='rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'>
                          Default
                        </span>
                      )}
                    </div>
                    {method.type === 'card' &&
                      method.expiryMonth &&
                      method.expiryYear && (
                        <div className='text-sm text-gray-600 dark:text-gray-400'>
                          Expires{' '}
                          {method.expiryMonth.toString().padStart(2, '0')}/
                          {method.expiryYear}
                        </div>
                      )}
                    <div className='text-xs text-gray-500 dark:text-gray-400'>
                      Added {new Date(method.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className='flex items-center space-x-2'>
                  {!method.isDefault && (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => handleSetDefault(method.id)}
                      loading={actionLoading === method.id}
                      disabled={actionLoading === method.id}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleRemove(method.id)}
                    loading={actionLoading === method.id}
                    disabled={actionLoading === method.id || method.isDefault}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          <div className='pt-4 text-center'>
            <Button variant='outline'>Add New Payment Method</Button>
          </div>
        </>
      )}

      <div className='pt-4 text-center text-sm text-gray-600 dark:text-gray-400'>
        <p>Your payment information is securely processed by Razorpay.</p>
        <p className='mt-1'>We never store your complete card details.</p>
      </div>
    </div>
  );
};
