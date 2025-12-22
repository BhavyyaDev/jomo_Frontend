/**
 * TemplateGallerySection - Template preview grid
 *
 * Displays a preview of available templates with category badges,
 * hover effects, lazy loading, and modal integration for optimal performance.
 *
 * @component
 * @example
 * ```tsx
 * <TemplateGallerySection
 *   heading="Explore Our Template Collection"
 *   templates={templatePreviews}
 *   onViewAll={() => navigate('/templates')}
 * />
 * ```
 *
 * Dependencies:
 * - lucide-react (icons)
 * - Tailwind CSS (styling)
 *
 * Reusability: Can be extracted and used in any React project
 */

import React, { useState, useCallback, lazy, Suspense } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import type { TemplateGallerySectionProps, TemplatePreview } from './types';
import { TEMPLATE_GALLERY_HEADING, TEMPLATE_PREVIEWS } from './constants';
import { useStaggeredAnimation } from './hooks/useScrollAnimation';

// Lazy load the modal component for better performance
const TemplateDetailModal = lazy(() =>
  Promise.resolve({ default: TemplateDetailModalComponent })
);

const TemplateGallerySection: React.FC<TemplateGallerySectionProps> = ({
  heading = TEMPLATE_GALLERY_HEADING,
  templates = TEMPLATE_PREVIEWS,
  onViewAll,
}) => {
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplatePreview | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Staggered animation for template cards
  const { ref: gridRef, getItemProps } = useStaggeredAnimation({
    itemCount: templates.length,
    staggerDelay: 100,
    threshold: 0.1,
    triggerOnce: true,
  });

  // Handle template click - opens modal
  const handleTemplateClick = useCallback((template: TemplatePreview) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
  }, []);

  // Handle modal close
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    // Delay clearing selected template to allow modal close animation
    setTimeout(() => setSelectedTemplate(null), 300);
  }, []);

  // Handle View All click - navigates to templates page
  const handleViewAllClick = useCallback(() => {
    if (onViewAll) {
      onViewAll();
    }
  }, [onViewAll]);

  return (
    <section className='bg-white py-12 dark:bg-black md:py-20'>
      <div className='container mx-auto max-w-7xl px-4 md:px-6 lg:px-8'>
        {/* Section Heading */}
        <div className='mb-12 text-center md:mb-16'>
          <h2
            id='templates-heading'
            className='mb-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl'
          >
            {heading}
          </h2>
          <p className='mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400 md:text-xl'>
            Browse our collection of professionally designed templates for every
            festival and celebration
          </p>
        </div>

        {/* Template Grid */}
        <div
          ref={gridRef}
          className='mb-12 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4'
        >
          {templates.slice(0, 12).map((template, index) => {
            const itemProps = getItemProps(index);

            return (
              <TemplateCard
                key={template.id}
                template={template}
                index={index}
                isHovered={hoveredIndex === index}
                onHover={() => setHoveredIndex(index)}
                onLeave={() => setHoveredIndex(null)}
                onClick={() => handleTemplateClick(template)}
                animationProps={itemProps}
              />
            );
          })}
        </div>

        {/* View All CTA Button */}
        {onViewAll && (
          <div className='text-center'>
            <button
              onClick={handleViewAllClick}
              className='group inline-flex items-center gap-3 rounded-lg bg-teal-600 px-8 py-4 font-semibold text-white transition-all duration-300 ease-out hover:scale-105 hover:bg-teal-500 hover:shadow-xl hover:shadow-teal-500/30 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:focus:ring-offset-black'
              aria-label='View all templates'
            >
              <Sparkles className='h-5 w-5' />
              <span>View All Templates</span>
              <ArrowRight className='h-5 w-5 transition-transform duration-300 group-hover:translate-x-1' />
            </button>
          </div>
        )}
      </div>

      {/* Template Detail Modal - Lazy loaded */}
      {isModalOpen && selectedTemplate && (
        <Suspense fallback={null}>
          <TemplateDetailModal
            template={selectedTemplate}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}
    </section>
  );
};

/**
 * TemplateCard - Individual template preview card with lazy loading
 */
interface TemplateCardProps {
  template: TemplatePreview;
  index: number;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
  animationProps: {
    style: React.CSSProperties;
    className: string;
  };
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  isHovered,
  onHover,
  onLeave,
  onClick,
  animationProps,
}) => {
  return (
    <div
      {...animationProps}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
      className={`group relative cursor-pointer overflow-hidden bg-gray-100 shadow-lg transition-all duration-500 ease-out hover:shadow-2xl dark:bg-gray-900 ${isHovered ? 'z-10 scale-105' : 'scale-100'} ${animationProps.className} `}
      style={animationProps.style}
    >
      {/* Direct image from S3 with lazy loading */}
      <div className='relative aspect-square overflow-hidden'>
        <img
          src={template.thumbnail}
          alt={`${template.name} - ${template.category} festival poster template`}
          loading='lazy'
          className={`h-full w-full object-cover transition-transform duration-500 ease-out ${isHovered ? 'scale-110' : 'scale-100'} `}
        />

        {/* Category Badge */}
        <div className='absolute left-3 top-3 z-10'>
          <span className='inline-block rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-900 shadow-md backdrop-blur-sm dark:bg-black/90 dark:text-white'>
            {template.category}
          </span>
        </div>

        {/* Hover Overlay */}
        <div
          className={`absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'} `}
        >
          {/* Template Name */}
          <div className='absolute bottom-0 left-0 right-0 p-4'>
            <h3 className='line-clamp-2 text-sm font-semibold text-white md:text-base'>
              {template.name}
            </h3>
            <p className='mt-1 text-xs text-white/80'>Click to preview</p>
          </div>
        </div>

        {/* Sparkle icon on hover */}
        <div
          className={`absolute left-1/2 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-teal-500 shadow-lg shadow-teal-500/50 transition-all duration-300 ${isHovered ? 'scale-100 opacity-100' : 'scale-75 opacity-0'} `}
        >
          <Sparkles className='h-6 w-6 text-white' />
        </div>
      </div>
    </div>
  );
};

/**
 * TemplateDetailModal - Modal for displaying template details
 *
 * A lightweight modal component for the landing page that shows
 * template information without requiring authentication.
 */
interface TemplateDetailModalProps {
  template: TemplatePreview;
  isOpen: boolean;
  onClose: () => void;
}

const TemplateDetailModalComponent: React.FC<TemplateDetailModalProps> = ({
  template,
  isOpen,
  onClose,
}) => {
  // Close modal on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm'
      onClick={onClose}
      role='dialog'
      aria-modal='true'
      aria-labelledby='modal-title'
    >
      {/* Modal Content */}
      <div
        className='relative max-h-[90vh] w-full max-w-4xl transform overflow-y-auto bg-white shadow-2xl transition-all duration-300 animate-in fade-in zoom-in-95 dark:bg-gray-900'
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className='absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/20 backdrop-blur-sm transition-all duration-200 hover:bg-black/40 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-white/20 dark:hover:bg-white/40'
          aria-label='Close modal'
        >
          <X className='h-6 w-6 text-white' />
        </button>

        {/* Template Image */}
        <div className='relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800'>
          <img
            src={template.thumbnail}
            alt={`${template.name} - ${template.category} festival poster template preview`}
            loading='eager'
            className='h-full w-full object-cover'
          />

          {/* Gradient overlay */}
          <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />

          {/* Template info overlay */}
          <div className='absolute bottom-0 left-0 right-0 p-6 md:p-8'>
            <span className='mb-3 inline-block rounded-full bg-teal-500 px-3 py-1 text-sm font-semibold text-white'>
              {template.category}
            </span>
            <h2
              id='modal-title'
              className='text-2xl font-bold text-white md:text-3xl'
            >
              {template.name}
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <div className='p-6 md:p-8'>
          <div className='space-y-6'>
            {/* Description */}
            <div>
              <h3 className='mb-2 text-lg font-semibold text-gray-900 dark:text-white'>
                About This Template
              </h3>
              <p className='text-gray-600 dark:text-gray-400'>
                This professionally designed template is perfect for{' '}
                {template.category} celebrations. Create stunning posters in
                seconds with your brand automatically applied.
              </p>
            </div>

            {/* Features */}
            <div>
              <h3 className='mb-3 text-lg font-semibold text-gray-900 dark:text-white'>
                What's Included
              </h3>
              <ul className='space-y-2'>
                {[
                  'AI-powered brand integration',
                  'High-resolution output (1080x1080px)',
                  'Instant download',
                  'Social media optimized',
                ].map((feature, index) => (
                  <li
                    key={index}
                    className='flex items-center gap-3 text-gray-600 dark:text-gray-400'
                  >
                    <div className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-teal-500/20'>
                      <Sparkles className='h-3 w-3 text-teal-600 dark:text-teal-400' />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Buttons */}
            <div className='flex flex-col gap-3 pt-4 sm:flex-row'>
              <button
                onClick={onClose}
                className='flex-1 rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-teal-500 hover:shadow-lg hover:shadow-teal-500/30 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'
              >
                Sign Up to Use This Template
              </button>
              <button
                onClick={onClose}
                className='rounded-lg bg-gray-100 px-6 py-3 font-semibold text-gray-900 transition-all duration-300 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:focus:ring-offset-gray-900'
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateGallerySection;
