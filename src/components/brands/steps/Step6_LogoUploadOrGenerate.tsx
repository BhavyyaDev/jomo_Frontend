import React, { useState } from 'react';
import {
  Wand2,
  Zap,
  Circle,
  Clock,
  Smile,
  Briefcase,
  Shapes,
} from 'lucide-react';
import { ImageUpload } from '../../ui/ImageUpload';
import { Card, CardContent } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { toast } from 'sonner';
import handleImageKitUpload from '../../../utils/imageKit';
import { brandService } from '../../../services/brandService';
import { useApiService } from '../../../services/apiService';
import type { ImageUploadResult } from '../../../types/profile';

interface Step6_LogoUploadOrGenerateProps {
  logoChoice: 'upload' | 'generate' | '';
  logo?: string;
  logoStyle?: string;
  businessName: string;
  niche: string;
  onLogoChange: (logo: string | undefined) => void;
  onLogoStyleChange: (style: string) => void;
}

const logoStyles = [
  { id: 'modern', label: 'Modern', icon: Zap },
  { id: 'minimal', label: 'Minimal', icon: Circle },
  { id: 'vintage', label: 'Vintage', icon: Clock },
  { id: 'playful', label: 'Playful', icon: Smile },
  { id: 'professional', label: 'Professional', icon: Briefcase },
  { id: 'abstract', label: 'Abstract', icon: Shapes },
];

const Step6_LogoUploadOrGenerate: React.FC<Step6_LogoUploadOrGenerateProps> = ({
  logoChoice,
  logo,
  logoStyle,
  businessName,
  niche,
  onLogoChange,
  onLogoStyleChange,
}) => {
  const { callApi } = useApiService();
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Upload mode handler
  const handleLogoUpload = async (result: ImageUploadResult | null) => {
    if (!result) {
      onLogoChange(undefined);
      return;
    }

    setIsUploading(true);
    try {
      // Use the existing ImageKit upload utility with callApi
      const logoUrl = await handleImageKitUpload(result.imageFile, callApi);

      if (logoUrl) {
        onLogoChange(logoUrl);
        toast.success('Logo uploaded successfully!');
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Logo upload error:', error);
      toast.error('Failed to upload logo. Please try again.');
      onLogoChange(undefined);
    } finally {
      setIsUploading(false);
    }
  };

  // Generate mode handler
  const handleGenerateLogo = async () => {
    if (!logoStyle) {
      toast.error('Please select a logo style first');
      return;
    }

    setIsGenerating(true);
    try {
      const logoUrl = await brandService.generateLogo(
        {
          businessName,
          style: logoStyle,
          niche,
          description: '', // Add required description field
        },
        callApi
      );

      onLogoChange(logoUrl);
      toast.success('Logo generated successfully!');
    } catch (error) {
      console.error('Logo generation failed:', error);
      toast.error('Failed to generate logo. Please try uploading instead.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Render upload mode
  if (logoChoice === 'upload') {
    return (
      <div className='mx-auto max-w-md'>
        <ImageUpload
          value={logo}
          onChange={handleLogoUpload}
          label='Upload Your Logo'
          helperText='Recommended: 300x300px, PNG or JPG, max 5MB'
          options={{
            maxSize: 5 * 1024 * 1024,
            maxWidth: 1000,
            maxHeight: 1000,
          }}
          disabled={isUploading}
        />
      </div>
    );
  }

  // Render generate mode
  if (logoChoice === 'generate') {
    return (
      <div className='mx-auto max-w-3xl'>
        <p className='mb-6 text-center text-muted-foreground'>
          Choose a style for your AI-generated logo
        </p>

        <div className='mb-6 grid grid-cols-2 gap-4 md:grid-cols-3'>
          {logoStyles.map(style => {
            const Icon = style.icon;
            return (
              <Card
                key={style.id}
                isSelected={logoStyle === style.id}
                className='cursor-pointer transition-all hover:shadow-lg'
                onClick={() => onLogoStyleChange(style.id)}
              >
                <CardContent className='pb-6 pt-6 text-center'>
                  <Icon className='mx-auto mb-2 h-10 w-10 text-primary' />
                  <p className='font-medium'>{style.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Show generated logo preview if available */}
        {logo && (
          <div className='mb-6'>
            <Card>
              <CardContent className='pt-6'>
                <p className='mb-3 text-center text-sm font-medium'>
                  Generated Logo
                </p>
                <div className='flex justify-center'>
                  <img
                    src={logo}
                    alt='Generated logo'
                    className='h-48 w-48 rounded-lg border border-border object-contain'
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Button
          onClick={handleGenerateLogo}
          loading={isGenerating}
          disabled={!logoStyle || isGenerating}
          fullWidth
          size='lg'
        >
          <Wand2 className='mr-2 h-5 w-5' />
          {logo ? 'Regenerate Logo' : 'Generate Logo'}
        </Button>

        {logo && (
          <p className='mt-3 text-center text-sm text-muted-foreground'>
            Not happy with the result? Try a different style or regenerate.
          </p>
        )}
      </div>
    );
  }

  // Fallback if no choice is made (shouldn't happen with proper navigation)
  return (
    <div className='text-center text-muted-foreground'>
      <p>Please select a logo option first</p>
    </div>
  );
};

export { Step6_LogoUploadOrGenerate };
