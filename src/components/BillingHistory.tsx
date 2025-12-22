import React, { useState, useEffect } from 'react';
import type { BillingHistory as BillingHistoryType } from '../types';
import { subscriptionService } from '../services';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Spinner } from './ui/Spinner';

export const BillingHistory: React.FC = () => {
  const [billingHistory, setBillingHistory] = useState<BillingHistoryType[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(
    null
  );

  useEffect(() => {
    loadBillingHistory();
  }, []);

  const loadBillingHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const history = await subscriptionService.getBillingHistory();
      setBillingHistory(history);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load billing history'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (billingId: string) => {
    try {
      setDownloadingInvoice(billingId);
      const blob = await subscriptionService.downloadInvoice(billingId);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${billingId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to download invoice'
      );
    } finally {
      setDownloadingInvoice(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'refunded':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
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
        <Button onClick={loadBillingHistory}>Try Again</Button>
      </Card>
    );
  }

  if (billingHistory.length === 0) {
    return (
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
              d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
            />
          </svg>
          <h3 className='mb-2 text-lg font-medium text-gray-900 dark:text-white'>
            No billing history
          </h3>
          <p className='text-gray-600 dark:text-gray-400'>
            Your billing history will appear here once you make your first
            payment.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      {billingHistory.map(billing => (
        <Card key={billing.id} className='p-6'>
          <div className='flex items-center justify-between'>
            <div className='flex-1'>
              <div className='mb-2 flex items-center space-x-3'>
                <h3 className='font-medium text-gray-900 dark:text-white'>
                  {billing.description}
                </h3>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(billing.status)}`}
                >
                  {billing.status.charAt(0).toUpperCase() +
                    billing.status.slice(1)}
                </span>
              </div>

              <div className='flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400'>
                <div>
                  <span className='font-medium'>Amount: </span>₹{billing.amount}{' '}
                  {billing.currency}
                </div>
                <div>
                  <span className='font-medium'>Date: </span>
                  {new Date(billing.createdAt).toLocaleDateString()}
                </div>
                {billing.paidAt && (
                  <div>
                    <span className='font-medium'>Paid: </span>
                    {new Date(billing.paidAt).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                Payment ID: {billing.razorpayPaymentId}
              </div>
            </div>

            <div className='flex items-center space-x-2'>
              {billing.invoiceUrl && billing.status === 'paid' && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleDownloadInvoice(billing.id)}
                  loading={downloadingInvoice === billing.id}
                  disabled={downloadingInvoice === billing.id}
                >
                  {downloadingInvoice === billing.id ? (
                    <Spinner size='sm' />
                  ) : (
                    <>
                      <svg
                        className='mr-1 h-4 w-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                        />
                      </svg>
                      Invoice
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}

      {billingHistory.length >= 20 && (
        <div className='text-center'>
          <Button variant='outline' onClick={loadBillingHistory}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};
