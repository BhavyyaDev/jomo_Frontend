import React, { useState } from 'react';
import {
  Edit,
  Check,
  AlertCircle,
  ArrowLeft,
  Palette,
  Type,
  Package,
  MapPin,
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { SocialMediaPreview } from '../SocialMediaPreview';
import type { BrandFormData } from '../../../state/atoms';

interface Step12_PreviewProps {
  formData: BrandFormData;
  onNavigateToStep: (step: number) => void;
  onSubmit: () => Promise<void>;
  mode: 'create' | 'edit';
  isDirty?: boolean;
  onCancel?: () => void;
}

const Step12_Preview: React.FC<Step12_PreviewProps> = ({
  formData,
  onNavigateToStep,
  onSubmit,
  mode,
  isDirty = true,
  onCancel,
}) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Debug logging
  console.log('Step12_Preview render:', {
    mode,
    isDirty,
    isSubmitting,
    disabled: isSubmitting || (mode === 'edit' && !isDirty),
  });

  const handleCreateBrand = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmCreate = async () => {
    setShowConfirmDialog(false);
    setIsSubmitting(true);

    try {
      await onSubmit();
      // Parent component handles loading and success animations
    } catch (error) {
      setIsSubmitting(false);
      // Error handling is done in parent component
    }
  };

  const handleBackToBrands = () => {
    // Call the onCancel callback which will clear draft in edit mode
    console.log(
      '[Step12] handleBackToBrands called, onCancel exists:',
      !!onCancel
    );
    if (onCancel) {
      console.log('[Step12] Calling onCancel callback');
      onCancel();
    } else {
      console.warn('[Step12] onCancel callback not provided!');
    }
  };

  // const handleGeneratePoster = () => {
  //   window.location.href = '/templates';
  // };

  return (
    <div className='mx-auto max-w-5xl space-y-6 pb-28 sm:space-y-8 lg:pb-8'>
      {/* Navigation Buttons - Only show in edit mode */}
      {mode === 'edit' && (
        <div className='flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center'>
          <Button
            variant='outline'
            onClick={handleBackToBrands}
            icon={<ArrowLeft className='h-4 w-4' />}
            className='w-full sm:w-auto'
          >
            Back to Brands
          </Button>
          {/* <Button
            onClick={handleGeneratePoster}
            icon={<Zap className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            Generate Poster
          </Button> */}
        </div>
      )}

      {/* Brand Kit Preview Section */}
      <Card className='border-2 border-primary/20 shadow-lg'>
        <div className='space-y-6 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 p-4 sm:space-y-8 sm:p-6 md:p-8'>
          {/* Logo & Basic Info */}
          <div className='space-y-4'>
            <div className='flex flex-col items-start gap-4 sm:flex-row sm:gap-6'>
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt='Brand Logo'
                  className='h-20 w-20 flex-shrink-0 rounded-lg border-2 border-border object-cover sm:h-24 sm:w-24'
                />
              )}
              <div className='w-full min-w-0 flex-1 space-y-3'>
                <div>
                  <h2 className='mb-1 break-words text-xl font-bold text-foreground sm:text-2xl'>
                    {formData.businessName}
                  </h2>
                </div>
                <div className='flex items-start gap-2'>
                  <p className='flex-1 break-words text-base text-muted-foreground sm:text-lg'>
                    {formData.tagline}
                  </p>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => onNavigateToStep(3)}
                    icon={<Edit className='h-4 w-4' />}
                    className='flex-shrink-0'
                  >
                    <span className='sr-only'>Edit tagline</span>
                  </Button>
                </div>
                <div>
                  <p className='break-words text-sm text-muted-foreground'>
                    {formData.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className='border-t border-border pt-6'>
            <div className='mb-4 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Palette className='h-5 w-5 text-primary' />
                <h3 className='font-semibold text-foreground'>Color Palette</h3>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onNavigateToStep(8)}
                icon={<Edit className='h-4 w-4' />}
              >
                Edit
              </Button>
            </div>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
              {Object.entries(formData.colorPalette).map(([key, color]) => (
                <div key={key} className='space-y-2'>
                  <div
                    className='h-20 w-full rounded-lg border-2 border-border'
                    style={{ backgroundColor: color }}
                  />
                  <div>
                    <p className='text-xs font-medium capitalize text-foreground'>
                      {key}
                    </p>
                    <p className='text-xs text-muted-foreground'>{color}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className='border-t border-border pt-6'>
            <div className='mb-4 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Type className='h-5 w-5 text-primary' />
                <h3 className='font-semibold text-foreground'>Typography</h3>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onNavigateToStep(9)}
                icon={<Edit className='h-4 w-4' />}
              >
                Edit
              </Button>
            </div>

            {/* Typography Card - Similar to font selection */}
            <div className='rounded-lg border-2 border-primary bg-muted/30 p-4 sm:p-6'>
              <div className='space-y-4'>
                <div className='text-center sm:text-left'>
                  <p className='mb-2 text-xs text-muted-foreground sm:text-sm'>
                    Selected Font Pair
                  </p>
                  <h4
                    style={{ fontFamily: formData.typography.primary }}
                    className='mb-2 text-2xl font-bold text-foreground sm:text-3xl md:text-4xl'
                  >
                    {formData.businessName}
                  </h4>
                  <p
                    style={{ fontFamily: formData.typography.secondary }}
                    className='text-sm text-muted-foreground sm:text-base'
                  >
                    {formData.tagline}
                  </p>
                </div>

                <div className='grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-2 sm:text-sm'>
                  <div>
                    <p className='mb-1 text-muted-foreground'>
                      Heading: {formData.typography.primary}
                    </p>
                  </div>
                  <div>
                    <p className='mb-1 text-muted-foreground'>
                      Body: {formData.typography.secondary}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products & Services */}
          <div className='border-t border-border pt-6'>
            <div className='mb-4 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Package className='h-5 w-5 text-primary' />
                <h3 className='font-semibold text-foreground'>
                  Products & Services
                </h3>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onNavigateToStep(10)}
                icon={<Edit className='h-4 w-4' />}
              >
                Edit
              </Button>
            </div>
            <div className='flex flex-wrap gap-2'>
              {formData.products.map((product, i) => (
                <span
                  key={i}
                  className='rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary'
                >
                  {product}
                </span>
              ))}
            </div>
          </div>

          {/* Address (if included) */}
          {formData.includeAddress && formData.address && (
            <div className='border-t border-border pt-6'>
              <div className='mb-4 flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <MapPin className='h-5 w-5 text-primary' />
                  <h3 className='font-semibold text-foreground'>
                    Business Address
                  </h3>
                </div>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => onNavigateToStep(11)}
                  icon={<Edit className='h-4 w-4' />}
                >
                  Edit
                </Button>
              </div>
              <p className='text-sm text-muted-foreground'>
                {formData.address.street}, {formData.address.city},{' '}
                {formData.address.state} {formData.address.zipCode}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Sample Social Media Post Preview */}
      <SocialMediaPreview formData={formData} />

      {/* Action Buttons - Fixed at bottom on mobile with extra padding for mobile nav */}
      <div className='fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 p-4 pb-20 backdrop-blur-sm sm:pb-6 lg:relative lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none'>
        <div className='mx-auto flex max-w-4xl justify-center gap-3 sm:gap-4'>
          {mode === 'create' && (
            <Button
              variant='outline'
              size='lg'
              onClick={() => onNavigateToStep(0)}
              icon={<ArrowLeft className='h-4 w-4' />}
              className='max-w-[150px] flex-1 sm:flex-initial'
            >
              Start Over
            </Button>
          )}
          <Button
            size='lg'
            onClick={handleCreateBrand}
            disabled={isSubmitting || (mode === 'edit' && !isDirty)}
            icon={<Check className='h-4 w-4' />}
            className='min-w-[140px] flex-1 sm:flex-initial'
          >
            {mode === 'edit' ? 'Save Changes' : 'Create Brand'}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Modal
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        size='md'
        closeOnEscape={true}
        closeOnOverlayClick={true}
      >
        <div className='space-y-6'>
          <div className='flex items-start gap-4'>
            <div className='flex-shrink-0'>
              <AlertCircle className='h-6 w-6 text-primary' />
            </div>
            <div className='flex-1'>
              <h3 className='mb-2 text-lg font-semibold text-foreground'>
                Ready to{' '}
                {mode === 'edit' ? 'save your changes' : 'create your brand'}?
              </h3>
              <p className='text-sm text-muted-foreground'>
                Please review your information one last time before{' '}
                {mode === 'edit' ? 'saving' : 'creating'} your brand profile.
              </p>
            </div>
          </div>

          <div className='flex justify-end gap-3'>
            <Button
              variant='outline'
              onClick={() => setShowConfirmDialog(false)}
            >
              Review Again
            </Button>
            <Button
              onClick={handleConfirmCreate}
              icon={<Check className='h-4 w-4' />}
            >
              Confirm & {mode === 'edit' ? 'Save' : 'Create'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export { Step12_Preview };
