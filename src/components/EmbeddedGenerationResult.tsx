import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { generationService } from '../services/generationService';
import type { GenerationJob } from '../state/atoms';
import type { GenerationResult as GenerationResultType } from '../types/generation';

interface EmbeddedGenerationResultProps {
  job: GenerationJob;
  onComplete?: () => void;
  onRetry: () => void;
}

export const EmbeddedGenerationResult: React.FC<
  EmbeddedGenerationResultProps
> = ({ job, onComplete, onRetry }) => {
  const [result, setResult] = useState<GenerationResultType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [downloadQuality, setDownloadQuality] = useState<
    'original' | 'high' | 'medium' | 'low'
  >('original');

  useEffect(() => {
    loadResult();
  }, [job.id]);

  const loadResult = async () => {
    try {
      setLoading(true);
      setError(null);

      const resultData = await generationService.getGenerationResult(job.id);
      setResult(resultData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load result');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (
    quality: 'original' | 'high' | 'medium' | 'low' = 'original'
  ) => {
    try {
      await generationService.downloadGeneration(job.id, quality);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  const handleShare = async (platform: string) => {
    try {
      const shareData = await generationService.shareGeneration(
        job.id,
        platform
      );

      if (platform === 'instagram') {
        await navigator.clipboard.writeText(shareData.shareUrl);
        alert('Link copied to clipboard! You can paste it in Instagram.');
      } else {
        window.open(shareData.shareUrl, '_blank', 'width=600,height=400');
      }

      setShareModalOpen(false);
    } catch (err) {
      console.error('Share failed:', err);
      alert('Failed to share. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-16'>
        <div className='text-center'>
          <div className='border-accent-medium mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2'></div>
          <p className='text-muted-foreground'>Loading your poster...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <motion.div
        className='py-16 text-center'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className='mb-6'>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10'>
            <svg
              className='h-8 w-8 text-destructive'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z'
              />
            </svg>
          </div>
        </div>
        <h3 className='mb-3 text-xl font-semibold text-foreground'>
          Failed to Load Result
        </h3>
        <p className='mb-6 text-muted-foreground'>
          {error || 'Unable to load the generated poster'}
        </p>
        <div className='flex justify-center space-x-3'>
          <Button onClick={loadResult} variant='outline'>
            Try Again
          </Button>
          <Button onClick={onRetry} variant='primary'>
            Retry Generation
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className='space-y-8'>
      {/* Success Header */}
      <motion.div
        className='text-center'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className='mb-6'
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
            <svg
              className='h-8 w-8 text-green-600'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
          </div>
        </motion.div>

        <h2 className='mb-3 text-2xl font-bold text-foreground'>
          Poster Generated Successfully!
        </h2>
        <p className='mx-auto max-w-2xl text-muted-foreground'>
          Your personalized poster is ready for download and sharing. The design
          has been customized with your business branding.
        </p>
      </motion.div>

      {/* Generated Poster Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className='overflow-hidden'>
          <div className='p-8'>
            <div className='text-center'>
              <motion.div
                className='inline-block rounded-xl bg-white p-6 shadow-2xl'
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: 0.3,
                  type: 'spring',
                  stiffness: 200,
                  damping: 20,
                }}
                whileHover={{ scale: 1.02 }}
              >
                <img
                  src={result.imageUrl}
                  alt='Generated poster'
                  className='max-h-96 max-w-full rounded-lg shadow-lg'
                  style={{ maxWidth: '400px' }}
                />
              </motion.div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Poster Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <div className='p-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <svg
                className='text-accent-medium h-5 w-5'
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
              <h3 className='text-lg font-semibold text-foreground'>
                Poster Details
              </h3>
            </div>

            <div className='grid grid-cols-2 gap-6 text-sm md:grid-cols-4'>
              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Dimensions:
                </span>
                <span className='font-medium text-foreground'>
                  {result.metadata.dimensions.width} ×{' '}
                  {result.metadata.dimensions.height}px
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Format:
                </span>
                <span className='font-medium text-foreground'>
                  {result.metadata.format}
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  File Size:
                </span>
                <span className='font-medium text-foreground'>
                  {(result.metadata.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>

              <div>
                <span className='mb-1 block text-muted-foreground'>
                  Created:
                </span>
                <span className='font-medium text-foreground'>
                  {result.metadata.createdAt.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className='grid grid-cols-1 gap-6 md:grid-cols-3'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {/* Download Options */}
        <Card className='transition-shadow hover:shadow-lg'>
          <div className='p-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <svg
                className='text-accent-medium h-5 w-5'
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
              <h3 className='text-lg font-semibold text-foreground'>
                Download
              </h3>
            </div>

            <div className='space-y-3'>
              <select
                value={downloadQuality}
                onChange={e => setDownloadQuality(e.target.value as any)}
                className='focus:ring-accent-medium w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2'
              >
                <option value='original'>Original Quality</option>
                <option value='high'>High Quality</option>
                <option value='medium'>Medium Quality</option>
                <option value='low'>Low Quality</option>
              </select>

              <Button
                onClick={() => handleDownload(downloadQuality)}
                variant='primary'
                fullWidth
                className='flex items-center justify-center space-x-2'
              >
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
                  />
                </svg>
                <span>Download</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Share Options */}
        <Card className='transition-shadow hover:shadow-lg'>
          <div className='p-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <svg
                className='text-accent-medium h-5 w-5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
                />
              </svg>
              <h3 className='text-lg font-semibold text-foreground'>Share</h3>
            </div>

            <Button
              onClick={() => setShareModalOpen(true)}
              variant='outline'
              fullWidth
              className='flex items-center justify-center space-x-2'
            >
              <svg
                className='h-4 w-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
                />
              </svg>
              <span>Share Poster</span>
            </Button>
          </div>
        </Card>

        {/* Other Actions */}
        <Card className='transition-shadow hover:shadow-lg'>
          <div className='p-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <svg
                className='text-accent-medium h-5 w-5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4'
                />
              </svg>
              <h3 className='text-lg font-semibold text-foreground'>Actions</h3>
            </div>

            <div className='space-y-3'>
              <Button
                onClick={onRetry}
                variant='outline'
                fullWidth
                className='flex items-center justify-center space-x-2'
              >
                <svg
                  className='h-4 w-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M13 10V3L4 14h7v7l9-11h-7z'
                  />
                </svg>
                <span>Generate Another</span>
              </Button>

              {onComplete && (
                <Button
                  onClick={onComplete}
                  variant='ghost'
                  fullWidth
                  className='flex items-center justify-center space-x-2'
                >
                  <svg
                    className='h-4 w-4'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                  <span>Done</span>
                </Button>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Share Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title='Share Your Poster'
        size='md'
      >
        <div className='space-y-6'>
          <p className='text-muted-foreground'>
            Choose a platform to share your generated poster:
          </p>

          <div className='grid grid-cols-2 gap-4'>
            {[
              {
                name: 'Facebook',
                platform: 'facebook',
                color: 'bg-blue-600',
                icon: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
              },
              {
                name: 'Twitter',
                platform: 'twitter',
                color: 'bg-sky-500',
                icon: 'M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z',
              },
              {
                name: 'LinkedIn',
                platform: 'linkedin',
                color: 'bg-blue-700',
                icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
              },
              {
                name: 'WhatsApp',
                platform: 'whatsapp',
                color: 'bg-green-500',
                icon: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488',
              },
            ].map(social => (
              <motion.button
                key={social.platform}
                onClick={() => handleShare(social.platform)}
                className={`${social.color} flex items-center justify-center space-x-3 rounded-lg p-4 text-white transition-opacity hover:opacity-90`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <svg
                  className='h-5 w-5'
                  fill='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path d={social.icon} />
                </svg>
                <span className='font-medium'>{social.name}</span>
              </motion.button>
            ))}

            <motion.button
              onClick={() => handleShare('instagram')}
              className='col-span-2 flex items-center justify-center space-x-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white transition-opacity hover:opacity-90'
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <svg className='h-5 w-5' fill='currentColor' viewBox='0 0 24 24'>
                <path d='M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' />
              </svg>
              <span className='font-medium'>Instagram (Copy Link)</span>
            </motion.button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
