import React, { useState } from 'react';
import { 
  Edit, 
  Check, 
  AlertCircle, 
  ArrowLeft,
  Palette,
  Type,
  Package,
  MapPin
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
  console.log('Step12_Preview render:', { mode, isDirty, isSubmitting, disabled: isSubmitting || (mode === 'edit' && !isDirty) });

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
    console.log('[Step12] handleBackToBrands called, onCancel exists:', !!onCancel);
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
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-28 lg:pb-8">
      {/* Navigation Buttons - Only show in edit mode */}
      {mode === 'edit' && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={handleBackToBrands}
            icon={<ArrowLeft className="w-4 h-4" />}
            className="w-full sm:w-auto"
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
      <Card className="border-2 border-primary/20 shadow-lg">
        <div className="bg-gradient-to-br from-primary/5 via-transparent to-primary/5 p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">

          {/* Logo & Basic Info */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt="Brand Logo"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border-2 border-border flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0 w-full space-y-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1 break-words">
                    {formData.businessName}
                  </h2>
                </div>
                <div className="flex items-start gap-2">
                  <p className="flex-1 text-base sm:text-lg text-muted-foreground break-words">
                    {formData.tagline}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigateToStep(3)}
                    icon={<Edit className="w-4 h-4" />}
                    className="flex-shrink-0"
                  >
                    <span className="sr-only">Edit tagline</span>
                  </Button>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground break-words">
                    {formData.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className="border-t border-border pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Color Palette</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateToStep(8)}
                icon={<Edit className="w-4 h-4" />}
              >
                Edit
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(formData.colorPalette).map(([key, color]) => (
                <div key={key} className="space-y-2">
                  <div
                    className="w-full h-20 rounded-lg border-2 border-border"
                    style={{ backgroundColor: color }}
                  />
                  <div>
                    <p className="text-xs font-medium capitalize text-foreground">{key}</p>
                    <p className="text-xs text-muted-foreground">{color}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className="border-t border-border pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Type className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Typography</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateToStep(9)}
                icon={<Edit className="w-4 h-4" />}
              >
                Edit
              </Button>
            </div>
            
            {/* Typography Card - Similar to font selection */}
            <div className="bg-muted/30 border-2 border-primary rounded-lg p-4 sm:p-6">
              <div className="space-y-4">
                <div className="text-center sm:text-left">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2">Selected Font Pair</p>
                  <h4 
                    style={{ fontFamily: formData.typography.primary }} 
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2"
                  >
                    {formData.businessName}
                  </h4>
                  <p 
                    style={{ fontFamily: formData.typography.secondary }} 
                    className="text-sm sm:text-base text-muted-foreground"
                  >
                    {formData.tagline}
                  </p>
                </div>
                
                <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Heading: {formData.typography.primary}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Body: {formData.typography.secondary}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products & Services */}
          <div className="border-t border-border pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Products & Services</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateToStep(10)}
                icon={<Edit className="w-4 h-4" />}
              >
                Edit
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.products.map((product, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm border border-primary/20"
                >
                  {product}
                </span>
              ))}
            </div>
          </div>

          {/* Address (if included) */}
          {formData.includeAddress && formData.address && (
            <div className="border-t border-border pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Business Address</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigateToStep(11)}
                  icon={<Edit className="w-4 h-4" />}
                >
                  Edit
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {formData.address.street}, {formData.address.city}, {formData.address.state} {formData.address.zipCode}
              </p>
            </div>
          )}
        </div>
      </Card>
      
      {/* Sample Social Media Post Preview */}
      <SocialMediaPreview formData={formData} />
      
      {/* Action Buttons - Fixed at bottom on mobile with extra padding for mobile nav */}
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-20 sm:pb-6 bg-background/95 backdrop-blur-sm border-t border-border z-50 lg:relative lg:border-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:z-auto">
        <div className="flex justify-center gap-3 sm:gap-4 max-w-4xl mx-auto">
          {mode === 'create' && (
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigateToStep(0)}
              icon={<ArrowLeft className="w-4 h-4" />}
              className="flex-1 sm:flex-initial max-w-[150px]"
            >
              Start Over
            </Button>
          )}
          <Button
            size="lg"
            onClick={handleCreateBrand}
            disabled={isSubmitting || (mode === 'edit' && !isDirty)}
            icon={<Check className="w-4 h-4" />}
            className="flex-1 sm:flex-initial min-w-[140px]"
          >
            {mode === 'edit' ? 'Save Changes' : 'Create Brand'}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Modal
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        size="md"
        closeOnEscape={true}
        closeOnOverlayClick={true}
      >
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Ready to {mode === 'edit' ? 'save your changes' : 'create your brand'}?
              </h3>
              <p className="text-sm text-muted-foreground">
                Please review your information one last time before {mode === 'edit' ? 'saving' : 'creating'} your brand profile.
              </p>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              Review Again
            </Button>
            <Button
              onClick={handleConfirmCreate}
              icon={<Check className="w-4 h-4" />}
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
