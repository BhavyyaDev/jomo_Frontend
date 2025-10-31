import React, { useState } from 'react';
import { 
  Edit, 
  Check, 
  AlertCircle, 
  Wand2, 
  CheckCircle, 
  ArrowLeft,
  Palette,
  Type,
  Package,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { ProductChiplet } from '../ProductChiplet';
import type { BrandFormData } from '../../../state/atoms';

interface Step12_PreviewProps {
  formData: BrandFormData;
  onNavigateToStep: (step: number) => void;
  onSubmit: () => Promise<void>;
  mode: 'create' | 'edit';
}

const Step12_Preview: React.FC<Step12_PreviewProps> = ({
  formData,
  onNavigateToStep,
  onSubmit,
  mode,
}) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showMagicLoading, setShowMagicLoading] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateBrand = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmCreate = async () => {
    setShowConfirmDialog(false);
    setShowMagicLoading(true);
    setIsSubmitting(true);

    try {
      await onSubmit();
      
      // Show success animation
      setShowMagicLoading(false);
      setShowSuccessAnimation(true);
      
      // The parent component will handle navigation after success
    } catch (error) {
      setShowMagicLoading(false);
      setIsSubmitting(false);
      // Error handling is done in parent component
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Component structure placeholder */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Preview Your Brand</h2>
        <p className="text-muted-foreground">
          Review your brand profile before {mode === 'edit' ? 'saving changes' : 'creating'}
        </p>
      </div>

      {/* Brand Kit Preview Section */}
      <Card>
        <div className="p-6 space-y-6">
          <div className="border-b border-border pb-4">
            <h3 className="text-xl font-semibold text-foreground">Your Brand Kit</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Review your brand profile before {mode === 'edit' ? 'saving' : 'creating'}
            </p>
          </div>

          {/* Logo & Basic Info */}
          <div className="space-y-4">
            <div className="flex items-start gap-6">
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt="Brand Logo"
                  className="w-24 h-24 rounded-lg object-cover border-2 border-border flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold text-foreground mb-1 break-words">
                  {formData.businessName}
                </h2>
                <p className="text-lg text-muted-foreground mb-2 break-words">
                  {formData.tagline}
                </p>
                <p className="text-sm text-muted-foreground break-words">
                  {formData.description}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateToStep(2)}
                icon={<Edit className="w-4 h-4" />}
                className="flex-shrink-0"
              >
                Edit
              </Button>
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
            <div className="grid grid-cols-3 gap-4">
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
            <div className="space-y-3">
              <div>
                <p 
                  style={{ fontFamily: formData.typography.primary }} 
                  className="text-xl font-bold text-foreground"
                >
                  {formData.typography.primary}
                </p>
                <p className="text-xs text-muted-foreground">Headings</p>
              </div>
              <div>
                <p 
                  style={{ fontFamily: formData.typography.secondary }} 
                  className="text-sm text-foreground"
                >
                  {formData.typography.secondary}
                </p>
                <p className="text-xs text-muted-foreground">Body Text</p>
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
      <Card>
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-1">Sample Social Media Post</h3>
            <p className="text-sm text-muted-foreground">
              See how your brand looks in action
            </p>
          </div>
          
          <div
            className="aspect-square rounded-lg p-8 flex flex-col justify-center items-center text-center relative overflow-hidden"
            style={{
              backgroundColor: formData.colorPalette.primary,
              color: '#ffffff'
            }}
          >
            {/* Decorative accent elements */}
            <div 
              className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-30"
              style={{ backgroundColor: formData.colorPalette.accent }}
            />
            <div 
              className="absolute bottom-0 left-0 w-32 h-32 rounded-full blur-3xl opacity-30"
              style={{ backgroundColor: formData.colorPalette.secondary }}
            />
            
            {/* Content */}
            <div className="relative z-10">
              {formData.logo && (
                <img
                  src={formData.logo}
                  alt="Logo"
                  className="w-20 h-20 mb-4 rounded-lg mx-auto object-cover"
                />
              )}
              <h2
                className="text-3xl font-bold mb-2"
                style={{ fontFamily: formData.typography.primary }}
              >
                {formData.businessName}
              </h2>
              <p
                className="text-lg opacity-90"
                style={{ fontFamily: formData.typography.secondary }}
              >
                {formData.tagline}
              </p>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={() => onNavigateToStep(0)}
          icon={<ArrowLeft className="w-4 h-4" />}
        >
          Start Over
        </Button>
        <Button
          size="lg"
          onClick={handleCreateBrand}
          disabled={isSubmitting}
          icon={<Check className="w-4 h-4" />}
        >
          {mode === 'edit' ? 'Save Changes' : 'Create Brand Profile'}
        </Button>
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
      
      {/* Magical Loading Experience */}
      <AnimatePresence>
        {showMagicLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="text-center">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-24 h-24 mx-auto mb-6"
              >
                <Wand2 className="w-full h-full text-primary" />
              </motion.div>
              
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Creating your brand magic...
              </h2>
              <p className="text-muted-foreground mb-6">Stay tuned!</p>
              
              <div className="flex justify-center gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.3, 1, 0.3],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                    className="w-3 h-3 bg-primary rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Success Animation */}
      <AnimatePresence>
        {showSuccessAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Brand {mode === 'edit' ? 'Updated' : 'Created'} Successfully!
              </h2>
              <p className="text-muted-foreground">Redirecting to your brand profile...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { Step12_Preview };
